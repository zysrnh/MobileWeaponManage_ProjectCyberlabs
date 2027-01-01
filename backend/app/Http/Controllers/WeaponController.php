<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Weapon;
use App\Models\WeaponUnit;
use Illuminate\Http\Request;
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
}
