<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trip_flights', function (Blueprint $table) {
            $table->id();

            $table->foreignId('trip_id')
                ->constrained('trips')
                ->cascadeOnDelete();

            $table->string('direction', 16); // outbound / return

            $table->string('origin_city');
            $table->string('origin_airport')->nullable();

            $table->string('destination_city');
            $table->string('destination_airport')->nullable();

            $table->string('airline')->nullable();
            $table->string('flight_number')->nullable();

            $table->dateTime('departure_at');
            $table->dateTime('arrival_at');

            $table->decimal('price_eur', 10, 2);

            $table->timestamps();

            $table->unique(['trip_id', 'direction']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trip_flights');
    }
};