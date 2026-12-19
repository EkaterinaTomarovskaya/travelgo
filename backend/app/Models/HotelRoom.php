<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HotelRoom extends Model
{
    protected $fillable = [
        'hotel_id',
        'room_type_id',
        'price_per_night_eur',
        'max_guests',
        'total_rooms',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price_per_night_eur' => 'decimal:2',
            'max_guests' => 'integer',
            'total_rooms' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }

    public function roomType(): BelongsTo
    {
        return $this->belongsTo(RoomType::class);
    }
}
