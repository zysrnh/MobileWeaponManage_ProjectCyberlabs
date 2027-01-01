<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\WeaponHistory;
use App\Models\WeaponUnit;
use App\Services\FcmNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function __construct(private readonly FcmNotificationService $fcm)
    {
    }

    public function lookup(Request $request): JsonResponse
    {
        if (! $this->canScan($request->user())) {
            return response()->json([
                'success' => false,
                'error_code' => 'FORBIDDEN_ROLE',
                'message' => 'Hanya Petugas yang dapat melakukan pemindaian transaksi.',
            ], 403);
        }

        $code = trim((string) $request->query('code', ''));
        $mode = trim((string) $request->query('mode', 'checkout'));

        if ($code === '') {
            return response()->json([
                'success' => false,
                'error_code' => 'EMPTY_CODE',
                'message' => 'Kode QR unit tidak boleh kosong.',
            ], 422);
        }

        $unit = WeaponUnit::query()
            ->with(['weapon.category'])
            ->where('code', $code)
            ->first();

        if (! $unit) {
            return response()->json([
                'success' => false,
                'error_code' => 'UNIT_NOT_FOUND',
                'message' => "Kode unit {$code} tidak terdaftar di inventaris.",
            ], 404);
        }

        if ($mode === 'checkout' && $unit->status === WeaponUnit::STATUS_KELUAR) {
            return response()->json([
                'success' => false,
                'error_code' => 'UNIT_ALREADY_OUT',
                'message' => "Unit {$unit->code} sedang berstatus KELUAR dan tidak dapat di-checkout lagi.",
            ], 422);
        }

        if ($mode === 'checkin' && $unit->status === WeaponUnit::STATUS_TERSEDIA) {
            return response()->json([
                'success' => false,
                'error_code' => 'UNIT_ALREADY_AVAILABLE',
                'message' => "Unit {$unit->code} sudah berstatus TERSEDIA di gudang.",
            ], 422);
        }

        $lastBorrow = WeaponHistory::query()
            ->where('weapon_unit_id', $unit->id)
            ->whereIn('type', [WeaponHistory::TYPE_PINJAM, WeaponHistory::TYPE_KELUAR])
            ->orderByDesc('id')
            ->first();

        return response()->json([
            'success' => true,
            'unit' => [
                'id' => $unit->id,
                'code' => $unit->code,
                'status' => $unit->status,
                'weapon_id' => $unit->weapon_id,
                'weapon_name' => $unit->weapon?->name ?? '-',
                'category_name' => $unit->weapon?->category?->name ?? '-',
                'unit_label' => $unit->weapon?->unit ?? 'Pucuk',
                'image_url' => $unit->weapon?->image_path ? url($unit->weapon->image_path) : null,
                'last_borrower_name' => $lastBorrow?->borrower_name,
                'last_borrower_unit' => $lastBorrow?->borrower_unit,
            ],
        ]);
    }

    public function checkout(Request $request): JsonResponse
    {
        if (! $this->canScan($request->user())) {
            return response()->json([
                'success' => false,
                'error_code' => 'FORBIDDEN_ROLE',
                'message' => 'Hanya Petugas yang dapat mencatat barang keluar.',
            ], 403);
        }

        $validated = $request->validate([
            'unit_code' => ['required', 'string', 'max:100'],
            'borrower_name' => ['required', 'string', 'max:120'],
            'borrower_unit' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:255'],
            'idempotency_key' => ['nullable', 'string', 'max:64'],
        ]);

        if (! empty($validated['idempotency_key'])) {
            $existing = WeaponHistory::query()
                ->with('weapon:id,name')
                ->where('idempotency_key', $validated['idempotency_key'])
                ->first();

            if ($existing) {
                return response()->json([
                    'success' => true,
                    'deduplicated' => true,
                    'message' => 'Transaksi keluar sudah tercatat sebelumnya.',
                    'transaction' => [
                        'id' => $existing->id,
                        'type' => $existing->type,
                        'unit_code' => $existing->unit_code,
                        'weapon_name' => $existing->weapon?->name ?? '-',
                        'occurred_at' => $existing->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                    ],
                ]);
            }
        }

        $result = DB::transaction(function () use ($validated, $request) {
            $unit = WeaponUnit::query()
                ->with('weapon:id,name')
                ->where('code', trim($validated['unit_code']))
                ->lockForUpdate()
                ->first();

            if (! $unit) {
                return ['error' => [404, 'UNIT_NOT_FOUND', 'Kode unit tidak terdaftar di inventaris.']];
            }

            if ($unit->status === WeaponUnit::STATUS_KELUAR) {
                return ['error' => [422, 'UNIT_ALREADY_OUT', "Unit {$unit->code} sedang berstatus KELUAR."]];
            }

            $now = now();
            $unit->update([
                'status' => WeaponUnit::STATUS_KELUAR,
                'last_transaction_at' => $now,
            ]);

            $history = WeaponHistory::query()->create([
                'weapon_id' => $unit->weapon_id,
                'weapon_unit_id' => $unit->id,
                'unit_code' => $unit->code,
                'user_id' => $request->user()->id,
                'type' => WeaponHistory::TYPE_PINJAM,
                'borrower_name' => trim($validated['borrower_name']),
                'borrower_unit' => isset($validated['borrower_unit']) ? trim($validated['borrower_unit']) : null,
                'notes' => isset($validated['notes']) ? trim($validated['notes']) : 'Scan keluar via Mobile App',
                'idempotency_key' => $validated['idempotency_key'] ?? null,
                'occurred_at' => $now,
            ]);

            return ['history' => $history, 'weapon_name' => $unit->weapon?->name ?? '-'];
        });

        if (isset($result['error'])) {
            [$status, $code, $msg] = $result['error'];

            return response()->json([
                'success' => false,
                'error_code' => $code,
                'message' => $msg,
            ], $status);
        }

        /** @var WeaponHistory $history */
        $history = $result['history'];
        $weaponName = $result['weapon_name'];
        $this->fcm->sendTransactionAlert($history, $weaponName);

        return response()->json([
            'success' => true,
            'message' => 'Barang keluar berhasil dicatat.',
            'transaction' => [
                'id' => $history->id,
                'type' => $history->type,
                'unit_code' => $history->unit_code,
                'weapon_name' => $weaponName,
                'occurred_at' => $history->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
            ],
        ], 201);
    }

    public function checkin(Request $request): JsonResponse
    {
        if (! $this->canScan($request->user())) {
            return response()->json([
                'success' => false,
                'error_code' => 'FORBIDDEN_ROLE',
                'message' => 'Hanya Petugas yang dapat mencatat barang masuk.',
            ], 403);
        }

        $validated = $request->validate([
            'unit_code' => ['required', 'string', 'max:100'],
            'returner_name' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:255'],
            'idempotency_key' => ['nullable', 'string', 'max:64'],
        ]);

        if (! empty($validated['idempotency_key'])) {
            $existing = WeaponHistory::query()
                ->with('weapon:id,name')
                ->where('idempotency_key', $validated['idempotency_key'])
                ->first();

            if ($existing) {
                return response()->json([
                    'success' => true,
                    'deduplicated' => true,
                    'message' => 'Transaksi masuk sudah tercatat sebelumnya.',
                    'transaction' => [
                        'id' => $existing->id,
                        'type' => $existing->type,
                        'unit_code' => $existing->unit_code,
                        'weapon_name' => $existing->weapon?->name ?? '-',
                        'occurred_at' => $existing->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                    ],
                ]);
            }
        }

        $result = DB::transaction(function () use ($validated, $request) {
            $unit = WeaponUnit::query()
                ->with('weapon:id,name')
                ->where('code', trim($validated['unit_code']))
                ->lockForUpdate()
                ->first();

            if (! $unit) {
                return ['error' => [404, 'UNIT_NOT_FOUND', 'Kode unit tidak terdaftar di inventaris.']];
            }

            if ($unit->status === WeaponUnit::STATUS_TERSEDIA) {
                return ['error' => [422, 'UNIT_ALREADY_AVAILABLE', "Unit {$unit->code} sudah berstatus TERSEDIA di gudang."]];
            }

            $lastBorrow = WeaponHistory::query()
                ->where('weapon_unit_id', $unit->id)
                ->whereIn('type', [WeaponHistory::TYPE_PINJAM, WeaponHistory::TYPE_KELUAR])
                ->orderByDesc('id')
                ->first();

            $now = now();
            $unit->update([
                'status' => WeaponUnit::STATUS_TERSEDIA,
                'last_transaction_at' => $now,
            ]);

            $returnerName = isset($validated['returner_name']) && trim($validated['returner_name']) !== ''
                ? trim($validated['returner_name'])
                : $lastBorrow?->borrower_name;

            $history = WeaponHistory::query()->create([
                'weapon_id' => $unit->weapon_id,
                'weapon_unit_id' => $unit->id,
                'checkout_history_id' => $lastBorrow?->id,
                'unit_code' => $unit->code,
                'user_id' => $request->user()->id,
                'type' => WeaponHistory::TYPE_KEMBALI,
                'borrower_name' => $lastBorrow?->borrower_name,
                'borrower_unit' => $lastBorrow?->borrower_unit,
                'returner_name' => $returnerName,
                'notes' => isset($validated['notes']) ? trim($validated['notes']) : 'Scan kembali via Mobile App',
                'idempotency_key' => $validated['idempotency_key'] ?? null,
                'occurred_at' => $now,
            ]);

            return ['history' => $history, 'weapon_name' => $unit->weapon?->name ?? '-'];
        });

        if (isset($result['error'])) {
            [$status, $code, $msg] = $result['error'];

            return response()->json([
                'success' => false,
                'error_code' => $code,
                'message' => $msg,
            ], $status);
        }

        /** @var WeaponHistory $history */
        $history = $result['history'];
        $weaponName = $result['weapon_name'];
        $this->fcm->sendTransactionAlert($history, $weaponName);

        return response()->json([
            'success' => true,
            'message' => 'Barang masuk berhasil dicatat.',
            'transaction' => [
                'id' => $history->id,
                'type' => $history->type,
                'unit_code' => $history->unit_code,
                'weapon_name' => $weaponName,
                'occurred_at' => $history->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
            ],
        ], 201);
    }

    private function canScan(User $user): bool
    {
        return $user->role === User::ROLE_PETUGAS;
    }
}
