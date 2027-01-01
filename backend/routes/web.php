<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\WeaponController;
use App\Models\Category;
use App\Models\Weapon;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'create'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->name('login.store');
});

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', function () {
        $categories = Category::query()
            ->withCount('weapons')
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalUnit' => 0,
                'tersedia' => 0,
                'sedangKeluar' => 0,
                'transaksiHariIni' => 0,
                'jenisCount' => Weapon::query()->count(),
                'kategoriCount' => $categories->count(),
                'transaksiCount' => 0,
            ],
            'topCategories' => $categories->take(5)->values(),
        ]);
    })->name('dashboard');

    Route::get('/weapons', [WeaponController::class, 'index'])->name('weapons.index');
    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');

    Route::post('/logout', [AuthController::class, 'destroy'])->name('logout');
});
