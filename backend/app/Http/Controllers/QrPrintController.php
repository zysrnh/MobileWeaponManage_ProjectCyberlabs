<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Weapon;
use App\Models\WeaponUnit;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QrPrintController extends Controller
{
    public function index(Request $request): Response
    {
        $mode = $request->string('mode')->toString();
        if (!in_array($mode, ['weapon', 'category', 'all'], true)) {
            $mode = 'weapon';
        }

        $weaponId = $request->integer('weapon_id') ?: null;
        $categoryId = $request->integer('category_id') ?: null;

        $categories = Category::query()
            ->withCount('weapons')
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        $weapons = Weapon::query()
            ->with('category:id,name,slug')
            ->withCount('units')
            ->orderBy('id')
            ->get(['id', 'category_id', 'name', 'unit', 'code_prefix', 'image_path']);

        $unitsQuery = WeaponUnit::query()
            ->with(['weapon:id,category_id,name,code_prefix', 'weapon.category:id,name'])
            ->orderBy('weapon_id')
            ->orderBy('id');

        $units = collect();

        if ($mode === 'weapon' && $weaponId) {
            $units = $unitsQuery->where('weapon_id', $weaponId)->get();
        } elseif ($mode === 'category' && $categoryId) {
            $units = $unitsQuery
                ->whereHas('weapon', fn ($q) => $q->where('category_id', $categoryId))
                ->get();
        } elseif ($mode === 'all') {
            $units = $unitsQuery->get();
        }

        $formattedUnits = $units->map(fn (WeaponUnit $u) => [
            'id' => $u->id,
            'weapon_id' => $u->weapon_id,
            'code' => $u->code,
            'status' => $u->status,
            'weapon_name' => $u->weapon?->name ?? '-',
            'weapon_prefix' => $u->weapon?->code_prefix ?? '-',
            'category_name' => $u->weapon?->category?->name ?? '-',
        ])->values();

        return Inertia::render('QrPrint/Index', [
            'categories' => $categories,
            'weapons' => $weapons,
            'units' => $formattedUnits,
            'selection' => [
                'mode' => $mode,
                'weapon_id' => $weaponId,
                'category_id' => $categoryId,
            ],
        ]);
    }
}
