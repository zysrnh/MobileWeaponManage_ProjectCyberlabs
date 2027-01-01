<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Weapon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $categories = Category::query()
            ->withCount('weapons')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->orderBy('id')
            ->paginate(8)
            ->withQueryString()
            ->through(fn (Category $cat) => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'weapons_count' => $cat->weapons_count,
            ]);

        return Inertia::render('Categories/Index', [
            'categories' => $categories,
            'totalCategories' => Category::query()->count(),
            'totalWeapons' => Weapon::query()->count(),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }
}
