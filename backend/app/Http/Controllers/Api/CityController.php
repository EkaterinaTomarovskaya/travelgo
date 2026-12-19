<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Country;
use Illuminate\Http\JsonResponse;

class CityController extends Controller
{
    public function index(): JsonResponse
    {
        $cities = City::query()
            ->where('is_active', true)
            ->with('country:id,name,slug')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $cities,
        ]);
    }

    public function show(Country $country, string $city): JsonResponse
    {
        abort_unless($country->is_active, 404);

        $cityData = $country->cities()
            ->where('slug', $city)
            ->where('is_active', true)
            ->firstOrFail();

        $cityData->setRelation('country', $country);

        return response()->json([
            'data' => $cityData,
        ]);
    }
}
