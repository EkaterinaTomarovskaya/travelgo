<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hotel_rooms', function (Blueprint $table) {
            $table->id();

            $table->foreignId('hotel_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('room_type_id')
                ->constrained()
                ->restrictOnDelete();

            $table->decimal('price_per_night_eur', 10, 2);
            $table->unsignedSmallInteger('max_guests');
            $table->unsignedSmallInteger('total_rooms')->default(1);
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->unique(['hotel_id', 'room_type_id']);
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hotel_rooms');
    }
};
