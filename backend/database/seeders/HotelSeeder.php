<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\Hotel;
use App\Models\RoomType;
use Illuminate\Database\Seeder;

class HotelSeeder extends Seeder
{
    public function run(): void
    {
        $roomTypes = [
            [
                'name' => 'Standard',
                'slug' => 'standard',
                'description' => 'Комфортный стандартный номер.',
            ],
            [
                'name' => 'Superior',
                'slug' => 'superior',
                'description' => 'Улучшенный номер с дополнительным комфортом.',
            ],
            [
                'name' => 'Suite',
                'slug' => 'suite',
                'description' => 'Просторный номер повышенной комфортности.',
            ],
        ];

        foreach ($roomTypes as $roomType) {
            RoomType::updateOrCreate(
                ['slug' => $roomType['slug']],
                $roomType
            );
        }

        $types = RoomType::all()->keyBy('slug');

        $hotelTemplates = [
            [
                'slug' => 'comfort-hotel',
                'suffix' => 'Comfort Hotel',
                'description' => 'Уютный отель с комфортными номерами и удобным расположением.',
                'rating' => 4.2,
                'price' => 65,
            ],
            [
                'slug' => 'boutique-hotel',
                'suffix' => 'Boutique Hotel',
                'description' => 'Стильный бутик-отель для тех, кто ценит атмосферу и индивидуальный подход.',
                'rating' => 4.6,
                'price' => 95,
            ],
            [
                'slug' => 'grand-hotel',
                'suffix' => 'Grand Hotel',
                'description' => 'Современный отель повышенного комфорта для незабываемого отдыха.',
                'rating' => 4.8,
                'price' => 130,
            ],
        ];

        // Фотографии отелей. Изображения распределяются по кругу.
        $hotelImages = [];

        for ($i = 1; $i <= 10; $i++) {
            $hotelImages[] = "/images/hotels/hotel-{$i}.avif";
        }

        $cities = City::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        $hotelCounter = 0;

        foreach ($cities as $cityIndex => $city) {
            foreach ($hotelTemplates as $template) {
                $image = $hotelImages[
                    $hotelCounter % count($hotelImages)
                ];

                $hotel = Hotel::updateOrCreate(
                    [
                        'city_id' => $city->id,
                        'slug' => $template['slug'],
                    ],
                    [
                        'name' => $city->name . ' ' . $template['suffix'],
                        'address' => 'Центр города',
                        'description' => $template['description'],
                        'rating' => $template['rating'],
                        'image' => $image,
                        'is_active' => true,
                    ]
                );

                $hotelCounter++;

                $basePrice = $template['price'] + ($cityIndex * 3);

                $roomData = [
                    'standard' => [
                        'price' => $basePrice,
                        'guests' => 2,
                        'rooms' => 15,
                    ],
                    'superior' => [
                        'price' => $basePrice + 35,
                        'guests' => 3,
                        'rooms' => 8,
                    ],
                    'suite' => [
                        'price' => $basePrice + 85,
                        'guests' => 4,
                        'rooms' => 4,
                    ],
                ];

                foreach ($roomData as $slug => $data) {
                    $hotel->rooms()->updateOrCreate(
                        [
                            'room_type_id' => $types[$slug]->id,
                        ],
                        [
                            'price_per_night_eur' => $data['price'],
                            'max_guests' => $data['guests'],
                            'total_rooms' => $data['rooms'],
                            'is_active' => true,
                        ]
                    );
                }
            }
        }

        // Удаляем старые тестовые отели предыдущего Seeder.
        Hotel::where('slug', 'travelgo-hotel')->delete();

        $this->command->info(
            "Обработано городов: {$cities->count()}"
        );

        $this->command->info(
            "Создано/обновлено отелей: " . ($cities->count() * 3)
        );

        $this->command->info(
            "Использовано фотографий: " . count($hotelImages)
        );
    }
}
