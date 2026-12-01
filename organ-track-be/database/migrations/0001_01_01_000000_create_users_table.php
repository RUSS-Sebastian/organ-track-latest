<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // The development database was created by hand in XAMPP. Skip if the
        // table already exists so `migrate` only records this migration there.
        if (Schema::hasTable('users')) {
            return;
        }

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->enum('gender', ['male', 'female']);
            $table->string('password');
            $table->rememberToken();
            $table->string('image')->nullable(); // image path only
            $table->timestamps();
            $table->enum('language_preference', ['Eng', 'Bur'])->default('Eng');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
