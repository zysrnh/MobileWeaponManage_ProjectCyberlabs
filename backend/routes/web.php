<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\QrPrintController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WeaponController;
use App\Models\Category;
use App\Models\Weapon;
use App\Models\WeaponHistory;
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
        $historyHariIni = WeaponHistory::query()->whereDate('occurred_at', today())->count();
        $historyCount = WeaponHistory::query()->count();
        $recentHistories = WeaponHistory::query()
            ->with('weapon:id,name')
            ->orderByDesc('occurred_at')
            ->orderByDesc('id')
            ->limit(4)
            ->get()
            ->map(fn (WeaponHistory $h) => [
                'id' => $h->id,
                'type' => $h->type,
                'unit_code' => $h->unit_code,
                'weapon_name' => $h->weapon?->name ?? '-',
                'borrower_name' => $h->borrower_name,
                'occurred_at' => $h->occurred_at->format('d/m/Y H:i'),
            ]);

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalUnit' => $totalUnit,
                'tersedia' => $tersedia,
                'sedangKeluar' => $sedangKeluar,
                'transaksiHariIni' => $historyHariIni,
                'jenisCount' => Weapon::query()->count(),
                'kategoriCount' => $categories->count(),
                'transaksiCount' => $historyCount,
            ],
            'topCategories' => $categories->take(5)->values(),
            'recentHistories' => $recentHistories,
        ]);
    })->name('dashboard');

    Route::get('/weapons', [WeaponController::class, 'index'])->name('weapons.index');
    Route::get('/stock', [WeaponController::class, 'stockPicker'])->name('stock.index');
    Route::get('/weapons/{weapon}', [WeaponController::class, 'show'])->name('weapons.show');
    Route::get('/weapons/{weapon}/stock', [WeaponController::class, 'stock'])->name('weapons.stock');
    Route::post('/weapons/{weapon}/units', [WeaponController::class, 'storeUnits'])->name('weapons.units.store');
    Route::delete('/weapons/{weapon}/units', [WeaponController::class, 'destroyUnits'])->name('weapons.units.destroy');
    Route::post('/weapons/{weapon}/units/{unit}/borrow', [WeaponController::class, 'borrowUnit'])->name('weapons.units.borrow');
    Route::post('/weapons/{weapon}/units/{unit}/return', [WeaponController::class, 'returnUnit'])->name('weapons.units.return');
    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('/qr-print', [QrPrintController::class, 'index'])->name('qr.print');
    Route::get('/history', [HistoryController::class, 'index'])->name('history.index');
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    Route::post('/logout', [AuthController::class, 'destroy'])->name('logout');
});
