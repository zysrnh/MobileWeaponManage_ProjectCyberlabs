<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $categories = Category::query()
            ->withCount('weapons')
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Categories/Index', [
            'categories' => $categories,
            'totalWeapons' => $categories->sum('weapons_count'),
        ]);
    }
}
