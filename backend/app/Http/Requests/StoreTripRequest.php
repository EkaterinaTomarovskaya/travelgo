<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // Даты поездки
            'start_date' => [
                'required',
                'date_format:Y-m-d',
                'after_or_equal:today',
            ],

            'end_date' => [
                'required',
                'date_format:Y-m-d',
                'after:start_date',
            ],

            // Путешественники
            'adults_count' => [
                'required',
                'integer',
                'min:1',
                'max:10',
            ],

            // Направление и проживание
            'country_id' => [
                'required',
                'integer',
                'exists:countries,id',
            ],

            'city_id' => [
                'required',
                'integer',
                'exists:cities,id',
            ],

            'hotel_id' => [
                'required',
                'integer',
                'exists:hotels,id',
            ],

            'hotel_room_id' => [
                'required',
                'integer',
                'exists:hotel_rooms,id',
            ],

            // Город отправления для авиабилетов
            'origin_city' => [
                'nullable',
                'string',
                Rule::in([
                    'Москва',
                    'Санкт-Петербург',
                    'Екатеринбург',
                    'Казань',
                    'Новосибирск',
                ]),
            ],

            // ID выбранных предложений авиабилетов.
            // Билеты необязательны.
            'flight_offer_ids' => [
                'sometimes',
                'array',
                'max:2',
            ],

            'flight_offer_ids.*' => [
                'required',
                'integer',
                'distinct',
                'exists:flight_offers,id',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'start_date.after_or_equal' =>
                'Дата заезда не может быть в прошлом.',

            'end_date.after' =>
                'Дата выезда должна быть позже даты заезда.',

            'adults_count.min' =>
                'Количество взрослых должно быть не меньше 1.',

            'adults_count.max' =>
                'Количество взрослых должно быть не больше 10.',

            'flight_offer_ids.max' =>
                'Можно выбрать не более двух авиабилетов.',

            'flight_offer_ids.*.exists' =>
                'Выбранное предложение авиабилета не найдено.',

            'flight_offer_ids.*.distinct' =>
                'Нельзя выбрать один и тот же авиабилет дважды.',
        ];
    }
}
