<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\TransactionController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/device-tokens', [AuthController::class, 'registerDeviceToken']);

    Route::get('/dashboard', [InventoryController::class, 'dashboard']);
    Route::get('/categories', [InventoryController::class, 'categories']);
    Route::get('/weapons', [InventoryController::class, 'weapons']);
    Route::get('/weapons/{weapon}', [InventoryController::class, 'showWeapon']);
    Route::get('/histories', [InventoryController::class, 'histories']);
    Route::get('/notifications/feed', [InventoryController::class, 'notificationsFeed']);

    Route::get('/units/lookup', [TransactionController::class, 'lookup']);
    Route::post('/transactions/checkout', [TransactionController::class, 'checkout']);
    Route::post('/transactions/checkin', [TransactionController::class, 'checkin']);
});
