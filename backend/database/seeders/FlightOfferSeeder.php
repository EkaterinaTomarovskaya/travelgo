<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\FlightOffer;
use Illuminate\Database\Seeder;

class FlightOfferSeeder extends Seeder
{
    public function run(): void
    {
        $departureCities = [
            [
                'name' => 'Москва',
                'airport' => 'Шереметьево',
                'base_price' => 100,
            ],
            [
                'name' => 'Санкт-Петербург',
                'airport' => 'Пулково',
                'base_price' => 115,
            ],
            [
                'name' => 'Екатеринбург',
                'airport' => 'Кольцово',
                'base_price' => 130,
            ],
            [
                'name' => 'Казань',
                'airport' => 'Казань',
                'base_price' => 120,
            ],
            [
                'name' => 'Новосибирск',
                'airport' => 'Толмачёво',
                'base_price' => 145,
            ],
        ];

        $airlines = [
            [
                'name' => 'Travel Air',
                'flight' => 'TA',
                'price' => 0,
                'time' => '08:30',
                'duration' => 240,
            ],
            [
                'name' => 'Sky Journey',
                'flight' => 'SJ',
                'price' => 35,
                'time' => '13:15',
                'duration' => 270,
            ],
            [
                'name' => 'Cloud Airlines',
                'flight' => 'CA',
                'price' => 60,
                'time' => '19:40',
                'duration' => 300,
            ],
        ];

        $cities = City::query()
            ->where('is_active', true)
            ->get();

        $created = 0;

        foreach ($cities as $cityIndex => $city) {
            foreach ($departureCities as $departure) {
                foreach ($airlines as $airlineIndex => $airline) {
                    foreach (['outbound', 'return'] as $direction) {
                        $price = $departure['base_price']
                            + ($cityIndex * 5)
                            + $airline['price'];

                        $flightNumber = $airline['flight']
                            . str_pad(
                                (string) (($city->id * 10) + $airlineIndex + 1),
                                4,
                                '0',
                                STR_PAD_LEFT
                            );

                        FlightOffer::query()->updateOrCreate(
                            [
                                'origin_city' => $departure['name'],
                                'destination_city_id' => $city->id,
                                'direction' => $direction,
                                'airline' => $airline['name'],
                                'flight_number' => $flightNumber,
                            ],
                            [
                                'origin_airport' => $departure['airport'],
                                'destination_airport' => $city->name . ' Airport',
                                'departure_time' => $airline['time'],
                                'duration_minutes' => $airline['duration'],
                                'price_eur' => $price,
                                'is_active' => true,
                            ]
                        );

                        $created++;
                    }
                }
            }
        }

        $this->command->info(
            "Обработано городов: {$cities->count()}"
        );

        $this->command->info(
            "Создано/обновлено предложений: {$created}"
        );
    }
}
