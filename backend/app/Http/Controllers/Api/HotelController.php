<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Country;
use App\Models\City;
use App\Models\Hotel;
use Illuminate\Http\JsonResponse;

class HotelController extends Controller
{
    public function index(Country $country, string $city): JsonResponse
    {
        if (!$country->is_active) {
            return response()->json([
                'message' => 'Страна не найдена.',
            ], 404);
        }

        $cityModel = City::query()
            ->where('country_id', $country->id)
            ->where('slug', $city)
            ->where('is_active', true)
            ->firstOrFail();

        $hotels = Hotel::query()
            ->where('city_id', $cityModel->id)
            ->where('is_active', true)
            ->with([
                'rooms' => fn ($query) => $query
                    ->where('is_active', true)
                    ->with('roomType'),
            ])
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $hotels,
        ]);
    }

    public function show(
        Country $country,
        string $city,
        string $hotel
    ): JsonResponse {
        if (!$country->is_active) {
            return response()->json([
                'message' => 'Страна не найдена.',
            ], 404);
        }

        $cityModel = City::query()
            ->where('country_id', $country->id)
            ->where('slug', $city)
            ->where('is_active', true)
            ->firstOrFail();

        $hotelModel = Hotel::query()
            ->where('city_id', $cityModel->id)
            ->where('slug', $hotel)
            ->where('is_active', true)
            ->with([
                'city.country',
                'rooms' => fn ($query) => $query
                    ->where('is_active', true)
                    ->with('roomType'),
            ])
            ->firstOrFail();

        return response()->json([
            'data' => $hotelModel,
        ]);
    }
}
