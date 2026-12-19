<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FlightOffer extends Model
{
    protected $fillable = [
        'origin_city',
        'origin_airport',
        'destination_city_id',
        'destination_airport',
        'airline',
        'flight_number',
        'departure_time',
        'duration_minutes',
        'price_eur',
        'is_active',
        'direction',
    ];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'price_eur' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function destinationCity(): BelongsTo
    {
        return $this->belongsTo(City::class, 'destination_city_id');
    }
}