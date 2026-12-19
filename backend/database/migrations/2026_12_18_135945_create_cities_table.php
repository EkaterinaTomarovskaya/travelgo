<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('cities', function (Blueprint $table) {
        $table->id();

        $table->foreignId('country_id')
            ->constrained()
            ->restrictOnDelete();

        $table->string('name');
        $table->string('slug');
        $table->text('description')->nullable();
        $table->string('image')->nullable();
        $table->boolean('is_active')->default(true);
        $table->timestamps();

        $table->unique(['country_id', 'slug']);
        $table->unique(['country_id', 'name']);
        $table->index('is_active');
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cities');
    }
};
