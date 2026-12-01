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
        // Skip on the hand-built XAMPP database, where the table already exists.
        if (Schema::hasTable('organs')) {
            return;
        }

        Schema::create('organs', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('gender', ['common', 'male', 'female']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organs');
    }
};
