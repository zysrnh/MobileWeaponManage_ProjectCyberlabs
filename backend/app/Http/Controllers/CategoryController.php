<?php

namespace App\Http\Controllers;

use App\Models\Category;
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
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Categories/Index', [
            'categories' => $categories,
            'totalCategories' => Category::query()->count(),
            'totalWeapons' => $categories->sum('weapons_count'),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }
}
