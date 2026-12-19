<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('flight_offers', function (Blueprint $table) {
            $table->string('direction', 16)
                ->default('outbound')
                ->after('destination_city_id');
        });
    }

    public function down(): void
    {
        Schema::table('flight_offers', function (Blueprint $table) {
            $table->dropColumn('direction');
        });
    }
};