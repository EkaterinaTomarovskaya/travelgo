<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTripRequest;
use App\Models\City;
use App\Models\FlightOffer;
use App\Models\Hotel;
use App\Models\HotelRoom;
use App\Models\Trip;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TripController extends Controller
{
    private function tripRelations(): array
    {
        return [
            'stops.country',
            'stops.city',
            'stops.hotel',
            'stops.hotelRoom.roomType',
            'flights',
        ];
    }

    /**
     * Список путешествий текущего пользователя.
     */
    public function index(Request $request): JsonResponse
    {
        $trips = Trip::query()
            ->where('user_id', $request->user()->id)
            ->with($this->tripRelations())
            ->latest()
            ->get();

        return response()->json([
            'data' => $trips,
        ]);
    }

    /**
     * Просмотр одного путешествия.
     */
    public function show(Request $request, Trip $trip): JsonResponse
    {
        if ($trip->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Нет доступа к этому путешествию.',
            ], 403);
        }

        $trip->load($this->tripRelations());

        return response()->json([
            'data' => $trip,
        ]);
    }

    /**
     * Отправка путешествия на рассмотрение администратору.
     */
    public function submit(Request $request, Trip $trip): JsonResponse
    {
        if ($request->user()->isAdmin()) {
            return response()->json([
                'message' => 'Администратор не может отправлять заявки.',
            ], 403);
        }

        if ($trip->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Нет доступа к этому путешествию.',
            ], 403);
        }

        if ($trip->status !== 'draft') {
            return response()->json([
                'message' => 'Отправить можно только черновик.',
            ], 422);
        }

        $trip->update([
            'status' => 'pending',
        ]);

        $trip->load($this->tripRelations());

        return response()->json([
            'message' => 'Заявка успешно отправлена на рассмотрение.',
            'data' => $trip,
        ]);
    }

    /**
     * Удаление черновика.
     */
    public function destroy(Request $request, Trip $trip): JsonResponse
    {
        if ($trip->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Нет доступа к этому путешествию.',
            ], 403);
        }

        if ($trip->status !== 'draft') {
            return response()->json([
                'message' => 'Удалить можно только черновик.',
            ], 422);
        }

        $trip->delete();

        return response()->json([
            'message' => 'Черновик успешно удалён.',
        ]);
    }

    /**
     * Создание нового путешествия.
     */
    public function store(StoreTripRequest $request): JsonResponse
    {
        if ($request->user()->isAdmin()) {
            return response()->json([
                'message' => 'Администратор не может создавать путешествия.',
            ], 403);
        }

        $validated = $request->validated();

        $flightOfferIds = $validated['flight_offer_ids'] ?? [];
        $originCity = $validated['origin_city'] ?? null;

        /*
         * Проверка выбранных авиабилетов.
         */
        $flightOffers = collect();

        if (count($flightOfferIds) > 0) {
            if (!$originCity) {
                return response()->json([
                    'message' => 'Укажите город вылета.',
                ], 422);
            }

            $flightOffers = FlightOffer::query()
                ->whereIn('id', $flightOfferIds)
                ->where('is_active', true)
                ->with('destinationCity')
                ->get();

            if ($flightOffers->count() !== count($flightOfferIds)) {
                return response()->json([
                    'message' => 'Некоторые выбранные авиабилеты недоступны.',
                ], 422);
            }

            $destinationCityId = (int) $validated['city_id'];

            foreach ($flightOffers as $flightOffer) {
                if (
                    $flightOffer->destination_city_id !== $destinationCityId
                    || $flightOffer->origin_city !== $originCity
                ) {
                    return response()->json([
                        'message' => 'Выбранный авиабилет не соответствует направлению путешествия.',
                    ], 422);
                }
            }

            $directions = $flightOffers->pluck('direction');

            if (
                $directions->count() !== $directions->unique()->count()
                || $directions->contains(null)
            ) {
                return response()->json([
                    'message' => 'Можно выбрать не более одного билета в каждом направлении.',
                ], 422);
            }
        }

        /*
         * Проверка города и страны.
         */
        $city = City::query()
            ->where('id', $validated['city_id'])
            ->where('country_id', $validated['country_id'])
            ->where('is_active', true)
            ->first();

        if (!$city) {
            return response()->json([
                'message' => 'Выбранный город не найден в указанной стране.',
            ], 422);
        }

        /*
         * Проверка отеля.
         */
        $hotel = Hotel::query()
            ->where('id', $validated['hotel_id'])
            ->where('city_id', $city->id)
            ->where('is_active', true)
            ->first();

        if (!$hotel) {
            return response()->json([
                'message' => 'Выбранный отель недоступен.',
            ], 422);
        }

        /*
         * Проверка категории номера.
         */
        $hotelRoom = HotelRoom::query()
            ->where('id', $validated['hotel_room_id'])
            ->where('hotel_id', $hotel->id)
            ->where('is_active', true)
            ->first();

        if (!$hotelRoom) {
            return response()->json([
                'message' => 'Выбранный номер недоступен.',
            ], 422);
        }

        /*
         * Проверка количества гостей.
         */
        $adultsCount = (int) $validated['adults_count'];

        if ($adultsCount > $hotelRoom->max_guests) {
            return response()->json([
                'message' => 'Выбранный номер не рассчитан на такое количество гостей.',
            ], 422);
        }

        /*
         * Расчёт дат и стоимости проживания.
         */
        $startDate = \Carbon\Carbon::parse($validated['start_date']);
        $endDate = \Carbon\Carbon::parse($validated['end_date']);

        $nightsCount = (int) $startDate->diffInDays($endDate);

        if ($nightsCount <= 0) {
            return response()->json([
                'message' => 'Дата выезда должна быть позже даты заезда.',
            ], 422);
        }

        $pricePerNight = (float) $hotelRoom->price_per_night_eur;
        $hotelTotalPrice = $pricePerNight * $nightsCount;

        /*
         * Стоимость авиабилетов.
         */
        $flightsTotalPrice = (float) $flightOffers->sum(
            fn (FlightOffer $flightOffer) => (float) $flightOffer->price_eur
        );

        $totalPrice = $hotelTotalPrice + $flightsTotalPrice;

        /*
         * Сохранение путешествия и связанных данных.
         */
        $trip = DB::transaction(function () use (
            $request,
            $validated,
            $city,
            $hotel,
            $hotelRoom,
            $startDate,
            $endDate,
            $nightsCount,
            $pricePerNight,
            $hotelTotalPrice,
            $totalPrice,
            $flightOffers
        ) {
            $trip = Trip::create([
                'user_id' => $request->user()->id,
                'status' => 'draft',
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'adults_count' => (int) $validated['adults_count'],
                'total_price_eur' => $totalPrice,
                'currency' => 'EUR',
            ]);

            $trip->stops()->create([
                'country_id' => $city->country_id,
                'city_id' => $city->id,
                'hotel_id' => $hotel->id,
                'hotel_room_id' => $hotelRoom->id,
                'position' => 1,
                'arrival_date' => $startDate->toDateString(),
                'departure_date' => $endDate->toDateString(),
                'nights_count' => $nightsCount,
                'price_per_night_eur' => $pricePerNight,
                'total_price_eur' => $hotelTotalPrice,
            ]);

            foreach ($flightOffers as $flightOffer) {
            $flightDate = $flightOffer->direction === 'outbound'
                ? $startDate->toDateString()
                : $endDate->toDateString();

            $departureAt = \Carbon\Carbon::parse(
                $flightDate . ' ' . $flightOffer->departure_time
            );

            $arrivalAt = $departureAt->copy()->addMinutes(
                $flightOffer->duration_minutes
            );

            $trip->flights()->create([
                'direction' => $flightOffer->direction,
                'origin_city' => $flightOffer->origin_city,
                'origin_airport' => $flightOffer->origin_airport,
                'destination_city' => $flightOffer->destinationCity->name,
                'destination_airport' => $flightOffer->destination_airport,
                'airline' => $flightOffer->airline,
                'flight_number' => $flightOffer->flight_number,
                'departure_at' => $departureAt,
                'arrival_at' => $arrivalAt,
                'price_eur' => $flightOffer->price_eur,
            ]);
        }
            return $trip;
        });

        $trip->load($this->tripRelations());

        return response()->json([
            'message' => 'Путешествие успешно сохранено.',
            'data' => $trip,
        ], 201);
    }
}
