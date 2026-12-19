<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('flight_offers', function (Blueprint $table) {
            $table->id();

            $table->string('origin_city');
            $table->string('origin_airport');

            $table->foreignId('destination_city_id')
                ->constrained('cities')
                ->restrictOnDelete();

            $table->string('destination_airport');

            $table->string('airline');
            $table->string('flight_number', 20);

            // Время вылета по местному времени аэропорта
            $table->time('departure_time');
            $table->unsignedSmallInteger('duration_minutes');

            $table->decimal('price_eur', 10, 2);

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index(['origin_city', 'destination_city_id']);
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('flight_offers');
    }
};