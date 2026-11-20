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
        if (Schema::hasTable('question_options')) {
            return;
        }

        Schema::create('question_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')
                  ->nullable()
                  ->constrained('questions')
                  ->nullOnDelete(); 
            $table->text('option_text_en');
            $table->text('option_text_mm');
            $table->integer('score');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_options');
    }
};
