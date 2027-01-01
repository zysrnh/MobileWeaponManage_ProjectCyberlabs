<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\QrPrintController;
use App\Http\Controllers\WeaponController;
use App\Models\Category;
use App\Models\Weapon;
use App\Models\WeaponUnit;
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

        $totalUnit = WeaponUnit::query()->count();
        $tersedia = WeaponUnit::query()->where('status', WeaponUnit::STATUS_TERSEDIA)->count();
        $sedangKeluar = WeaponUnit::query()->where('status', WeaponUnit::STATUS_KELUAR)->count();

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalUnit' => $totalUnit,
                'tersedia' => $tersedia,
                'sedangKeluar' => $sedangKeluar,
                'transaksiHariIni' => 0,
                'jenisCount' => Weapon::query()->count(),
                'kategoriCount' => $categories->count(),
                'transaksiCount' => 0,
            ],
            'topCategories' => $categories->take(5)->values(),
        ]);
    })->name('dashboard');

    Route::get('/weapons', [WeaponController::class, 'index'])->name('weapons.index');
    Route::get('/weapons/{weapon}', [WeaponController::class, 'show'])->name('weapons.show');
    Route::get('/weapons/{weapon}/stock', [WeaponController::class, 'stock'])->name('weapons.stock');
    Route::post('/weapons/{weapon}/units', [WeaponController::class, 'storeUnits'])->name('weapons.units.store');
    Route::delete('/weapons/{weapon}/units', [WeaponController::class, 'destroyUnits'])->name('weapons.units.destroy');
    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('/qr-print', [QrPrintController::class, 'index'])->name('qr.print');

    Route::post('/logout', [AuthController::class, 'destroy'])->name('logout');
});
