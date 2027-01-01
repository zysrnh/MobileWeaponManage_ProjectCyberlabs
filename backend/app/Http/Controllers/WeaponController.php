<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Weapon;
use App\Models\WeaponUnit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class WeaponController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $categorySlug = trim((string) $request->query('category', ''));

        $query = Weapon::query()
            ->with('category:id,name,slug')
            ->withCount([
                'units',
                'units as available_units_count' => fn ($q) => $q->where('status', WeaponUnit::STATUS_TERSEDIA),
                'units as out_units_count' => fn ($q) => $q->where('status', WeaponUnit::STATUS_KELUAR),
            ])
            ->orderBy('category_id')
            ->orderBy('id');

        if ($categorySlug !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code_prefix', 'like', "%{$search}%");
            });
        }

        $weapons = $query
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Weapon $weapon) => [
                'id' => $weapon->id,
                'name' => $weapon->name,
                'unit' => $weapon->unit,
                'code_prefix' => $weapon->code_prefix,
                'image_path' => $weapon->image_path,
                'units_count' => $weapon->units_count,
                'available_units_count' => $weapon->available_units_count,
                'out_units_count' => $weapon->out_units_count,
                'category' => [
                    'id' => $weapon->category->id,
                    'name' => $weapon->category->name,
                    'slug' => $weapon->category->slug,
                ],
            ]);

        $categories = Category::query()
            ->withCount('weapons')
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Weapons/Index', [
            'weapons' => $weapons,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
            ],
        ]);
    }

    public function show(Request $request, Weapon $weapon): Response
    {
        $weapon->load('category:id,name,slug');

        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));

        $unitsQuery = $weapon->units()->orderBy('id');

        if (in_array($status, [WeaponUnit::STATUS_TERSEDIA, WeaponUnit::STATUS_KELUAR], true)) {
            $unitsQuery->where('status', $status);
        }

        if ($search !== '') {
            $unitsQuery->where('code', 'like', "%{$search}%");
        }

        $units = $unitsQuery
            ->paginate(12)
            ->withQueryString()
            ->through(fn (WeaponUnit $unit) => [
                'id' => $unit->id,
                'code' => $unit->code,
                'status' => $unit->status,
                'last_transaction_at' => $unit->last_transaction_at?->format('d M Y, H:i'),
            ]);

        $totalUnits = $weapon->units()->count();
        $availableUnits = $weapon->units()->where('status', WeaponUnit::STATUS_TERSEDIA)->count();
        $outUnits = $weapon->units()->where('status', WeaponUnit::STATUS_KELUAR)->count();

        return Inertia::render('Weapons/Show', [
            'weapon' => [
                'id' => $weapon->id,
                'name' => $weapon->name,
                'unit' => $weapon->unit,
                'code_prefix' => $weapon->code_prefix,
                'image_path' => $weapon->image_path,
                'category' => [
                    'id' => $weapon->category->id,
                    'name' => $weapon->category->name,
                    'slug' => $weapon->category->slug,
                ],
                'total_units' => $totalUnits,
                'available_units' => $availableUnits,
                'out_units' => $outUnits,
            ],
            'units' => $units,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function stock(Weapon $weapon): Response
    {
        $weapon->load('category:id,name,slug');

        $units = $weapon->units()
            ->orderBy('id')
            ->get(['id', 'code', 'status', 'last_transaction_at'])
            ->map(fn (WeaponUnit $unit) => [
                'id' => $unit->id,
                'code' => $unit->code,
                'status' => $unit->status,
                'last_transaction_at' => $unit->last_transaction_at?->format('d M Y, H:i'),
            ]);

        $existingCodes = WeaponUnit::query()->pluck('code')->all();

        return Inertia::render('Weapons/Stock', [
            'weapon' => [
                'id' => $weapon->id,
                'name' => $weapon->name,
                'unit' => $weapon->unit,
                'code_prefix' => $weapon->code_prefix,
                'image_path' => $weapon->image_path,
                'category' => [
                    'id' => $weapon->category->id,
                    'name' => $weapon->category->name,
                    'slug' => $weapon->category->slug,
                ],
            ],
            'units' => $units,
            'existingCodes' => $existingCodes,
        ]);
    }

    public function storeUnits(Request $request, Weapon $weapon): RedirectResponse
    {
        $validated = $request->validate([
            'target_count' => ['required', 'integer', 'min:1', 'max:2000'],
            'codes' => ['required', 'array', 'min:1'],
            'codes.*' => ['required', 'string', 'max:64'],
        ]);

        $normalized = collect($validated['codes'])
            ->map(fn (string $code) => preg_replace('/\s+/', ' ', trim($code)))
            ->filter(fn (?string $code) => $code !== null && $code !== '')
            ->values();

        if ($normalized->count() !== (int) $validated['target_count']) {
            return back()->withErrors([
                'codes' => "Jumlah kode valid ({$normalized->count()}) harus sama persis dengan jumlah tambahan ({$validated['target_count']}).",
            ]);
        }

        if ($normalized->unique()->count() !== $normalized->count()) {
            return back()->withErrors([
                'codes' => 'Terdapat kode ganda di dalam daftar input.',
            ]);
        }

        $duplicatesInDb = WeaponUnit::query()
            ->whereIn('code', $normalized->all())
            ->pluck('code')
            ->all();

        if ($duplicatesInDb !== []) {
            $sample = implode(', ', array_slice($duplicatesInDb, 0, 5));
            return back()->withErrors([
                'codes' => "Kode sudah terdaftar di inventaris: {$sample}.",
            ]);
        }

        DB::transaction(function () use ($weapon, $normalized) {
            $now = now();
            $rows = $normalized->map(fn (string $code) => [
                'weapon_id' => $weapon->id,
                'code' => $code,
                'status' => WeaponUnit::STATUS_TERSEDIA,
                'created_at' => $now,
                'updated_at' => $now,
            ])->all();

            WeaponUnit::query()->insert($rows);
        });

        return back()->with('success', "{$normalized->count()} unit berhasil ditambahkan.");
    }

    public function destroyUnits(Request $request, Weapon $weapon): RedirectResponse
    {
        $validated = $request->validate([
            'unit_ids' => ['required', 'array', 'min:1'],
            'unit_ids.*' => ['required', 'integer'],
        ]);

        $unitsToDelete = WeaponUnit::query()
            ->where('weapon_id', $weapon->id)
            ->whereIn('id', $validated['unit_ids'])
            ->get();

        if ($unitsToDelete->isEmpty()) {
            return back()->withErrors(['unit_ids' => 'Tidak ada unit yang dipilih.']);
        }

        $outUnits = $unitsToDelete->where('status', WeaponUnit::STATUS_KELUAR);
        if ($outUnits->isNotEmpty()) {
            return back()->withErrors([
                'unit_ids' => 'Unit yang sedang berstatus Keluar tidak dapat dihapus sebelum dikembalikan.',
            ]);
        }

        $deletedCount = DB::transaction(function () use ($weapon, $unitsToDelete) {
            return WeaponUnit::query()
                ->where('weapon_id', $weapon->id)
                ->whereIn('id', $unitsToDelete->pluck('id'))
                ->delete();
        });

        return back()->with('success', "{$deletedCount} unit berhasil dihapus dari stok.");
    }
}
