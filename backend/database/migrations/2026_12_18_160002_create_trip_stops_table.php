<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trip_stops', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained('trips')->cascadeOnDelete();
            $table->foreignId('country_id')->constrained('countries')->restrictOnDelete();
            $table->foreignId('city_id')->constrained('cities')->restrictOnDelete();
            $table->foreignId('hotel_id')->constrained('hotels')->restrictOnDelete();
            $table->foreignId('hotel_room_id')->constrained('hotel_rooms')->restrictOnDelete();
            $table->unsignedSmallInteger('position')->default(1);
            $table->date('arrival_date');
            $table->date('departure_date');
            $table->unsignedSmallInteger('nights_count');
            $table->decimal('price_per_night_eur', 10, 2);
            $table->decimal('total_price_eur', 10, 2);
            $table->timestamps();

            $table->index(['trip_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trip_stops');
    }
};