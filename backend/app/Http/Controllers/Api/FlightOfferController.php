<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FlightOffer;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FlightOfferController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'destination_city_id' => ['required', 'integer', 'exists:cities,id'],
            'origin_city' => [
                'required',
                'string',
                Rule::in([
                    'Москва',
                    'Санкт-Петербург',
                    'Екатеринбург',
                    'Казань',
                    'Новосибирск',
                ]),
            ],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'direction' => ['required', Rule::in(['outbound', 'return'])],
        ]);

        $offers = FlightOffer::query()
            ->where('destination_city_id', $validated['destination_city_id'])
            ->where('origin_city', $validated['origin_city'])
            ->where('direction', $validated['direction'])
            ->where('is_active', true)
            ->with('destinationCity:id,name')
            ->orderBy('price_eur')
            ->get();

        $date = CarbonImmutable::createFromFormat(
            'Y-m-d',
            $validated['date']
        );

        $data = $offers->map(function (FlightOffer $offer) use ($date, $validated) {
            $departureAt = $date->setTimeFromTimeString($offer->departure_time);

            $arrivalAt = $departureAt->addMinutes(
                $offer->duration_minutes
            );

            $isReturn = $validated['direction'] === 'return';

            return [
                'id' => $offer->id,
                'direction' => $offer->direction,

                'origin_city' => $isReturn
                    ? $offer->destinationCity->name
                    : $offer->origin_city,

                'origin_airport' => $isReturn
                    ? $offer->destination_airport
                    : $offer->origin_airport,

                'destination_city' => $isReturn
                    ? $offer->origin_city
                    : $offer->destinationCity->name,

                'destination_airport' => $isReturn
                    ? $offer->origin_airport
                    : $offer->destination_airport,

                'airline' => $offer->airline,
                'flight_number' => $offer->flight_number,

                'departure_at' => $departureAt->toIso8601String(),
                'arrival_at' => $arrivalAt->toIso8601String(),

                'duration_minutes' => $offer->duration_minutes,
                'price_eur' => $offer->price_eur,
            ];
        });

        return response()->json([
            'data' => $data,
        ]);
    }
}
