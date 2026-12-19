<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TripStop extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_id',
        'country_id',
        'city_id',
        'hotel_id',
        'hotel_room_id',
        'position',
        'arrival_date',
        'departure_date',
        'nights_count',
        'price_per_night_eur',
        'total_price_eur',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'arrival_date' => 'date:Y-m-d',
            'departure_date' => 'date:Y-m-d',
            'nights_count' => 'integer',
            'price_per_night_eur' => 'decimal:2',
            'total_price_eur' => 'decimal:2',
        ];
    }

    public function trip(): BelongsTo
    {
        return $this->belongsTo(Trip::class);
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }

    public function hotelRoom(): BelongsTo
    {
        return $this->belongsTo(HotelRoom::class);
    }
}