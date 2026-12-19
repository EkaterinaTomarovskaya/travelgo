<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CityController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\HotelController;
use App\Http\Controllers\Api\TripController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\FlightOfferController;
use App\Http\Controllers\Api\AdminTripController;

Route::get('/flight-offers', [FlightOfferController::class, 'index']);

// Countries
Route::get('/countries', [CountryController::class, 'index']);
Route::get('/countries/{country:slug}', [CountryController::class, 'show']);
Route::get('/countries/{country:slug}/cities', [CountryController::class, 'cities']);

// Cities
Route::get('/cities', [CityController::class, 'index']);

Route::get(
    '/countries/{country:slug}/cities/{city}',
    [CityController::class, 'show']
);

// Hotels
Route::get(
    '/countries/{country:slug}/cities/{city}/hotels',
    [HotelController::class, 'index']
);

Route::get(
    '/countries/{country:slug}/cities/{city}/hotels/{hotel}',
    [HotelController::class, 'show']
);

// Authentication
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);

        Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/user', function (Request $request) {
            return $request->user();
        });

    // Trips
        Route::get('/trips', [TripController::class, 'index']);
        Route::get('/trips/{trip}', [TripController::class, 'show']);
        Route::post('/trips', [TripController::class, 'store']);
        Route::post('/trips/{trip}/submit', [TripController::class, 'submit']);
        Route::delete('/trips/{trip}', [TripController::class, 'destroy']);
    });

        // Admin
        Route::middleware('admin')->prefix('admin')->group(function () {
            Route::get('/trips', [AdminTripController::class, 'index']);
            Route::patch('/trips/{trip}/status', [
                AdminTripController::class,
                'updateStatus',
            ]);
        });