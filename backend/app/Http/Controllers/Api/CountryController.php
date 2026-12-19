<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Country;
use Illuminate\Http\JsonResponse;

class CountryController extends Controller
{
    public function index(): JsonResponse
    {
        $countries = Country::query()
            ->where('is_active', true)
            ->withCount([
                'cities' => fn ($query) => $query->where('is_active', true),
            ])
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $countries,
        ]);
    }

    public function show(Country $country): JsonResponse
    {
        abort_unless($country->is_active, 404);

        $country->loadCount([
            'cities' => fn ($query) => $query->where('is_active', true),
        ]);

        return response()->json([
            'data' => $country,
        ]);
    }

    public function cities(Country $country): JsonResponse
    {
        abort_unless($country->is_active, 404);

        $cities = $country->cities()
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $cities,
        ]);
    }
}
