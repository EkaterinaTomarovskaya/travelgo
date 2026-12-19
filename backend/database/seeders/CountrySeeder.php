<?php

namespace Database\Seeders;

use App\Models\Country;
use Illuminate\Database\Seeder;

class CountrySeeder extends Seeder
{
    public function run(): void
    {
        $countries = [
            [
                'name' => 'Турция',
                'slug' => 'turkey',
                'description' => 'Морские курорты, древние города и удивительное сочетание культур.',
                'image' => '/images/countries/turkey.avif',
                'cities' => [
                    ['name' => 'Стамбул', 'slug' => 'istanbul', 'image' => '/images/cities/Turkey/istanbul.avif'],
                    ['name' => 'Анталья', 'slug' => 'antalya', 'image' => '/images/cities/Turkey/antalya.avif'],
                    ['name' => 'Измир', 'slug' => 'izmir', 'image' => '/images/cities/Turkey/izmir.avif'],
                ],
            ],
            [
                'name' => 'Италия',
                'slug' => 'italy',
                'description' => 'Искусство, история, архитектура и знаменитая итальянская кухня.',
                'image' => '/images/countries/italy.avif',
                'cities' => [
                    ['name' => 'Рим', 'slug' => 'rome', 'image' => '/images/cities/Italy/rome.avif'],
                    ['name' => 'Милан', 'slug' => 'milan', 'image' => '/images/cities/Italy/milan.avif'],
                    ['name' => 'Флоренция', 'slug' => 'florence', 'image' => '/images/cities/Italy/florence.avif'],
                    ['name' => 'Венеция', 'slug' => 'venice', 'image' => '/images/cities/Italy/venice.avif'],
                ],
            ],
            [
                'name' => 'Испания',
                'slug' => 'spain',
                'description' => 'Солнечные пляжи, яркая культура и архитектурное наследие.',
                'image' => '/images/countries/spain.avif',
                'cities' => [
                    ['name' => 'Барселона', 'slug' => 'barcelona', 'image' => '/images/cities/Spain/barcelona.avif'],
                    ['name' => 'Мадрид', 'slug' => 'madrid', 'image' => '/images/cities/Spain/madrid.avif'],
                    ['name' => 'Валенсия', 'slug' => 'valencia', 'image' => '/images/cities/Spain/valencia.avif'],
                ],
            ],
            [
                'name' => 'Португалия',
                'slug' => 'portugal',
                'description' => 'Атлантическое побережье, исторические улицы и уютные города.',
                'image' => '/images/countries/portugal.avif',
                'cities' => [
                    ['name' => 'Лиссабон', 'slug' => 'lisbon', 'image' => '/images/cities/Portugal/lisbon.avif'],
                    ['name' => 'Порту', 'slug' => 'porto', 'image' => '/images/cities/Portugal/porto.avif'],
                    ['name' => 'Фару', 'slug' => 'faro', 'image' => '/images/cities/Portugal/faro.avif'],
                ],
            ],
            [
                'name' => 'Китай',
                'slug' => 'china',
                'description' => 'Древняя история, современные мегаполисы и разнообразные пейзажи.',
                'image' => '/images/countries/china.avif',
                'cities' => [
                    ['name' => 'Пекин', 'slug' => 'beijing', 'image' => '/images/cities/China/beijing.avif'],
                    ['name' => 'Шанхай', 'slug' => 'shanghai', 'image' => '/images/cities/China/shanghai.avif'],
                    ['name' => 'Чэнду', 'slug' => 'chengdu', 'image' => '/images/cities/China/chengdu.avif'],
                    ['name' => 'Сиань', 'slug' => 'xian', 'image' => "/images/cities/China/xi'an.avif"],
                ],
            ],
            [
                'name' => 'Австралия',
                'slug' => 'australia',
                'description' => 'Уникальная природа, океанские побережья и современные города.',
                'image' => '/images/countries/australia.avif',
                'cities' => [
                    ['name' => 'Сидней', 'slug' => 'sydney', 'image' => '/images/cities/Australia/sydney.avif'],
                    ['name' => 'Мельбурн', 'slug' => 'melbourne', 'image' => '/images/cities/Australia/melbourne.avif'],
                    ['name' => 'Брисбен', 'slug' => 'brisbane', 'image' => '/images/cities/Australia/brisbane.avif'],
                    ['name' => 'Перт', 'slug' => 'perth', 'image' => '/images/cities/Australia/perth.avif'],
                ],
            ],
            [
                'name' => 'Новая Зеландия',
                'slug' => 'new-zealand',
                'description' => 'Горы, озёра, национальные парки и впечатляющие природные маршруты.',
                'image' => '/images/countries/new-zealand.avif',
                'cities' => [
                    ['name' => 'Окленд', 'slug' => 'auckland', 'image' => '/images/cities/New Zealand/auckland.avif'],
                    ['name' => 'Веллингтон', 'slug' => 'wellington', 'image' => '/images/cities/New Zealand/wellington.avif'],
                    ['name' => 'Крайстчерч', 'slug' => 'christchurch', 'image' => '/images/cities/New Zealand/christchurch.avif'],
                    ['name' => 'Куинстаун', 'slug' => 'queenstown', 'image' => '/images/cities/New Zealand/queenstown.avif'],
                ],
            ],
            [
                'name' => 'Франция',
                'slug' => 'france',
                'description' => 'Искусство, архитектура, гастрономия и романтические города.',
                'image' => '/images/countries/france.avif',
                'cities' => [
                    ['name' => 'Париж', 'slug' => 'paris', 'image' => '/images/cities/France/paris.avif'],
                    ['name' => 'Ницца', 'slug' => 'nice', 'image' => '/images/cities/France/nice.avif'],
                    ['name' => 'Лион', 'slug' => 'lyon', 'image' => '/images/cities/France/lyon.avif'],
                ],
            ],
            [
                'name' => 'Греция',
                'slug' => 'greece',
                'description' => 'Острова, античная история и солнечное побережье.',
                'image' => '/images/countries/greece.avif',
                'cities' => [
                    ['name' => 'Афины', 'slug' => 'athens', 'image' => '/images/cities/Greece/athens.avif'],
                    ['name' => 'Салоники', 'slug' => 'thessaloniki', 'image' => '/images/cities/Greece/thessaloniki.avif'],
                    ['name' => 'Ираклион', 'slug' => 'heraklion', 'image' => '/images/cities/Greece/heraklion.avif'],
                ],
            ],
            [
                'name' => 'Германия',
                'slug' => 'germany',
                'description' => 'Исторические города, музеи и современная архитектура.',
                'image' => '/images/countries/germany.avif',
                'cities' => [
                    ['name' => 'Берлин', 'slug' => 'berlin', 'image' => '/images/cities/Germany/berlin.avif'],
                    ['name' => 'Мюнхен', 'slug' => 'munich', 'image' => '/images/cities/Germany/munich.avif'],
                    ['name' => 'Гамбург', 'slug' => 'hamburg', 'image' => '/images/cities/Germany/hamburg.avif'],
                ],
            ],
            [
                'name' => 'Нидерланды',
                'slug' => 'netherlands',
                'description' => 'Каналы, музеи, велосипеды и уютные европейские города.',
                'image' => '/images/countries/netherlands.avif',
                'cities' => [
                    ['name' => 'Амстердам', 'slug' => 'amsterdam', 'image' => '/images/cities/Netherlands/amsterdam.avif'],
                    ['name' => 'Роттердам', 'slug' => 'rotterdam', 'image' => '/images/cities/Netherlands/rotterdam.avif'],
                    ['name' => 'Утрехт', 'slug' => 'utrecht', 'image' => '/images/cities/Netherlands/utrecht.avif'],
                ],
            ],
            [
                'name' => 'Япония',
                'slug' => 'japan',
                'description' => 'Традиционная культура, технологии и удивительные пейзажи.',
                'image' => '/images/countries/japan.avif',
                'cities' => [
                    ['name' => 'Токио', 'slug' => 'tokyo', 'image' => '/images/cities/Japan/tokyo.avif'],
                    ['name' => 'Киото', 'slug' => 'kyoto', 'image' => '/images/cities/Japan/kyoto.avif'],
                    ['name' => 'Осака', 'slug' => 'osaka', 'image' => '/images/cities/Japan/osaka.avif'],
                ],
            ],
            [
                'name' => 'Таиланд',
                'slug' => 'thailand',
                'description' => 'Тропические острова, храмы и яркая уличная культура.',
                'image' => '/images/countries/thailand.avif',
                'cities' => [
                    ['name' => 'Бангкок', 'slug' => 'bangkok', 'image' => '/images/cities/Thailand/bangkok.avif'],
                    ['name' => 'Пхукет', 'slug' => 'phuket', 'image' => '/images/cities/Thailand/phuket.avif'],
                    ['name' => 'Чиангмай', 'slug' => 'chiang-mai', 'image' => '/images/cities/Thailand/chiang-mai.avif'],
                ],
            ],
            [
                'name' => 'ОАЭ',
                'slug' => 'uae',
                'description' => 'Современные мегаполисы, пустынные пейзажи и пляжный отдых.',
                'image' => '/images/countries/uae.avif',
                'cities' => [
                    ['name' => 'Дубай', 'slug' => 'dubai', 'image' => '/images/cities/UAE/dubai.avif'],
                    ['name' => 'Абу-Даби', 'slug' => 'abu-dhabi', 'image' => '/images/cities/UAE/abu-dhabi.avif'],
                    ['name' => 'Шарджа', 'slug' => 'sharjah', 'image' => '/images/cities/UAE/sharjah.avif'],
                ],
            ],
            [
                'name' => 'Швейцария',
                'slug' => 'switzerland',
                'description' => 'Альпийские горы, озёра и живописные города.',
                'image' => '/images/countries/switzerland.avif',
                'cities' => [
                    ['name' => 'Цюрих', 'slug' => 'zurich', 'image' => '/images/cities/Switzerland/zurich.avif'],
                    ['name' => 'Женева', 'slug' => 'geneva', 'image' => '/images/cities/Switzerland/geneva.avif'],
                    ['name' => 'Люцерн', 'slug' => 'lucerne', 'image' => '/images/cities/Switzerland/lucerne.avif'],
                ],
            ],
        ];

        foreach ($countries as $countryData) {
            $cities = $countryData['cities'];

            unset($countryData['cities']);

            $country = Country::updateOrCreate(
                ['slug' => $countryData['slug']],
                $countryData
            );

            foreach ($cities as $cityData) {
                $country->cities()->updateOrCreate(
                    ['slug' => $cityData['slug']],
                    $cityData
                );
            }
        }
    }
}
