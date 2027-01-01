<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Weapon;
use App\Models\WeaponHistory;
use App\Models\WeaponUnit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $categories = Category::query()
            ->withCount('weapons')
            ->withCount([
                'weapons as total_units_count' => fn ($q) => $q->join('weapon_units', 'weapons.id', '=', 'weapon_units.weapon_id'),
            ])
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        $totalUnit = WeaponUnit::query()->count();
        $tersedia = WeaponUnit::query()->where('status', WeaponUnit::STATUS_TERSEDIA)->count();
        $sedangKeluar = WeaponUnit::query()->where('status', WeaponUnit::STATUS_KELUAR)->count();
        $transaksiHariIni = WeaponHistory::query()->whereDate('occurred_at', today())->count();
        $totalRiwayat = WeaponHistory::query()->count();

        $recentHistories = WeaponHistory::query()
            ->with([
                'weapon:id,name,image_path',
                'user:id,name',
                'checkoutHistory.user:id,name',
                'returnHistory.user:id,name',
            ])
            ->orderByDesc('occurred_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->map(fn (WeaponHistory $h) => $this->serializeHistory($h));

        return response()->json([
            'success' => true,
            'stats' => [
                'total_unit' => $totalUnit,
                'tersedia' => $tersedia,
                'sedang_keluar' => $sedangKeluar,
                'transaksi_hari_ini' => $transaksiHariIni,
                'jenis_count' => Weapon::query()->count(),
                'kategori_count' => $categories->count(),
                'riwayat_count' => $totalRiwayat,
            ],
            'top_categories' => $categories->take(6)->values(),
            'recent_histories' => $recentHistories,
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::query()
            ->withCount('weapons')
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function weapons(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $categoryId = $request->query('category_id');
        $perPage = min(max((int) $request->query('per_page', 20), 1), 50);

        $paginator = Weapon::query()
            ->with('category:id,name,slug')
            ->withCount([
                'units as total_units',
                'units as available_units' => fn ($q) => $q->where('status', WeaponUnit::STATUS_TERSEDIA),
                'units as out_units' => fn ($q) => $q->where('status', WeaponUnit::STATUS_KELUAR),
            ])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('code_prefix', 'like', "%{$search}%");
                });
            })
            ->when($categoryId, fn ($q) => $q->where('category_id', $categoryId))
            ->orderBy('id')
            ->paginate($perPage);

        $items = collect($paginator->items())->map(fn (Weapon $w) => [
            'id' => $w->id,
            'name' => $w->name,
            'unit' => $w->unit,
            'code_prefix' => $w->code_prefix,
            'image_url' => $w->image_path ? url($w->image_path) : null,
            'category' => $w->category ? [
                'id' => $w->category->id,
                'name' => $w->category->name,
            ] : null,
            'total_units' => (int) $w->total_units,
            'available_units' => (int) $w->available_units,
            'out_units' => (int) $w->out_units,
        ]);

        return response()->json([
            'success' => true,
            'data' => $items,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function showWeapon(Request $request, Weapon $weapon): JsonResponse
    {
        $weapon->load('category:id,name');
        $status = $request->query('status');
        $search = trim((string) $request->query('search', ''));
        $perPage = min(max((int) $request->query('per_page', 30), 1), 100);

        $unitsPaginator = $weapon->units()
            ->when(in_array($status, [WeaponUnit::STATUS_TERSEDIA, WeaponUnit::STATUS_KELUAR], true), fn ($q) => $q->where('status', $status))
            ->when($search !== '', fn ($q) => $q->where('code', 'like', "%{$search}%"))
            ->orderBy('id')
            ->paginate($perPage);

        $totalUnits = $weapon->units()->count();
        $availableUnits = $weapon->units()->where('status', WeaponUnit::STATUS_TERSEDIA)->count();
        $outUnits = $weapon->units()->where('status', WeaponUnit::STATUS_KELUAR)->count();

        return response()->json([
            'success' => true,
            'weapon' => [
                'id' => $weapon->id,
                'name' => $weapon->name,
                'unit' => $weapon->unit,
                'code_prefix' => $weapon->code_prefix,
                'image_url' => $weapon->image_path ? url($weapon->image_path) : null,
                'category' => $weapon->category?->name,
                'total_units' => $totalUnits,
                'available_units' => $availableUnits,
                'out_units' => $outUnits,
            ],
            'units' => collect($unitsPaginator->items())->map(fn (WeaponUnit $u) => [
                'id' => $u->id,
                'code' => $u->code,
                'status' => $u->status,
                'last_transaction_at' => $u->last_transaction_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
            ]),
            'meta' => [
                'current_page' => $unitsPaginator->currentPage(),
                'last_page' => $unitsPaginator->lastPage(),
                'total' => $unitsPaginator->total(),
            ],
        ]);
    }

    public function histories(Request $request): JsonResponse
    {
        $type = $request->query('type');
        $search = trim((string) $request->query('search', ''));
        $perPage = min(max((int) $request->query('per_page', 20), 1), 50);

        $paginator = WeaponHistory::query()
            ->with([
                'weapon:id,name,image_path',
                'user:id,name',
                'checkoutHistory.user:id,name',
                'returnHistory.user:id,name',
            ])
            ->when(in_array($type, [
                WeaponHistory::TYPE_MASUK,
                WeaponHistory::TYPE_KELUAR,
                WeaponHistory::TYPE_PINJAM,
                WeaponHistory::TYPE_KEMBALI,
            ], true), fn ($q) => $q->where('type', $type))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('unit_code', 'like', "%{$search}%")
                        ->orWhere('borrower_name', 'like', "%{$search}%")
                        ->orWhere('returner_name', 'like', "%{$search}%")
                        ->orWhereHas('weapon', fn ($wq) => $wq->where('name', 'like', "%{$search}%"));
                });
            })
            ->orderByDesc('occurred_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => collect($paginator->items())->map(fn (WeaponHistory $h) => $this->serializeHistory($h)),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function notificationsFeed(Request $request): JsonResponse
    {
        $afterId = (int) $request->query('after_id', 0);

        if ($afterId <= 0) {
            $latestId = (int) (WeaponHistory::query()->max('id') ?? 0);

            return response()->json([
                'success' => true,
                'latest_id' => $latestId,
                'alerts' => [],
            ]);
        }

        $alerts = WeaponHistory::query()
            ->with(['weapon:id,name', 'user:id,name'])
            ->where('id', '>', $afterId)
            ->whereIn('type', [
                WeaponHistory::TYPE_KELUAR,
                WeaponHistory::TYPE_PINJAM,
                WeaponHistory::TYPE_KEMBALI,
                WeaponHistory::TYPE_MASUK,
            ])
            ->orderBy('id')
            ->limit(15)
            ->get()
            ->map(function (WeaponHistory $h) {
                $isOut = in_array($h->type, [WeaponHistory::TYPE_KELUAR, WeaponHistory::TYPE_PINJAM], true);
                $directionLabel = $isOut ? 'Barang keluar' : 'Barang kembali';
                $weaponName = $h->weapon?->name ?? '-';
                $timeWib = $h->occurred_at->timezone('Asia/Jakarta')->format('H.i').' WIB';

                return [
                    'id' => $h->id,
                    'type' => $h->type,
                    'title' => "ArmorySync • {$directionLabel}",
                    'message' => "{$directionLabel} | {$weaponName} | {$h->unit_code} | {$timeWib}",
                    'unit_code' => $h->unit_code,
                    'weapon_name' => $weaponName,
                    'borrower_name' => $h->borrower_name,
                    'operator_name' => $h->user?->name ?? 'Sistem',
                    'occurred_at' => $h->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
                ];
            });

        $latestId = $alerts->isNotEmpty()
            ? (int) $alerts->max('id')
            : $afterId;

        return response()->json([
            'success' => true,
            'latest_id' => $latestId,
            'alerts' => $alerts->values(),
        ]);
    }

    private function serializeHistory(WeaponHistory $h): array
    {
        $isOut = in_array($h->type, [WeaponHistory::TYPE_KELUAR, WeaponHistory::TYPE_PINJAM], true);
        $isReturn = $h->type === WeaponHistory::TYPE_KEMBALI;

        $checkedOutBy = null;
        $checkedOutAt = null;
        $borrowerName = $h->borrower_name;
        $borrowerUnit = $h->borrower_unit;
        $returnedBy = null;
        $checkedInBy = null;
        $checkedInAt = null;

        if ($isOut) {
            $checkedOutBy = $h->user?->name ?? 'Sistem';
            $checkedOutAt = $h->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB';
            $returnedBy = $h->returnHistory?->returner_name ?? $h->returnHistory?->borrower_name;
            $checkedInBy = $h->returnHistory?->user?->name;
            $checkedInAt = $h->returnHistory?->occurred_at
                ? $h->returnHistory->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                : null;
        } elseif ($isReturn) {
            $checkedOutBy = $h->checkoutHistory?->user?->name;
            $checkedOutAt = $h->checkoutHistory?->occurred_at
                ? $h->checkoutHistory->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                : null;
            $borrowerName = $borrowerName ?? $h->checkoutHistory?->borrower_name;
            $borrowerUnit = $borrowerUnit ?? $h->checkoutHistory?->borrower_unit;
            $returnedBy = $h->returner_name ?? $borrowerName;
            $checkedInBy = $h->user?->name ?? 'Sistem';
            $checkedInAt = $h->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB';
        } else {
            $checkedInBy = $h->user?->name ?? 'Sistem';
            $checkedInAt = $h->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB';
        }

        return [
            'id' => $h->id,
            'type' => $h->type,
            'unit_code' => $h->unit_code,
            'weapon_id' => $h->weapon_id,
            'weapon_name' => $h->weapon?->name ?? '-',
            'weapon_image_url' => $h->weapon?->image_path ? url($h->weapon->image_path) : null,
            'borrower_name' => $borrowerName,
            'borrower_unit' => $borrowerUnit,
            'returner_name' => $returnedBy,
            'notes' => $h->notes,
            'operator_name' => $h->user?->name ?? 'Sistem',
            'occurred_at' => $h->occurred_at->timezone('Asia/Jakarta')->format('d/m/Y H:i'),
            'time_wib' => $h->occurred_at->timezone('Asia/Jakarta')->format('H.i').' WIB',
            'custody' => [
                'checked_out_by' => $checkedOutBy,
                'checked_out_at' => $checkedOutAt,
                'borrower_name' => $borrowerName,
                'borrower_unit' => $borrowerUnit,
                'returned_by' => $returnedBy,
                'checked_in_by' => $checkedInBy,
                'checked_in_at' => $checkedInAt,
            ],
        ];
    }
}
