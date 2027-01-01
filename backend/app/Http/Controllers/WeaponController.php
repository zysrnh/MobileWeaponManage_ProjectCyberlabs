<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Weapon;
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
}
