<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TripFlight extends Model
{
    protected $fillable = [
        'trip_id',
        'direction',
        'origin_city',
        'origin_airport',
        'destination_city',
        'destination_airport',
        'airline',
        'flight_number',
        'departure_at',
        'arrival_at',
        'price_eur',
    ];

    protected function casts(): array
    {
        return [
            'departure_at' => 'datetime',
            'arrival_at' => 'datetime',
            'price_eur' => 'decimal:2',
        ];
    }

    public function trip(): BelongsTo
    {
        return $this->belongsTo(Trip::class);
    }
}