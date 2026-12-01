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
        if (Schema::hasTable('questions')) {
            return;
        }

        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->enum('category_type', ['Daily', 'Symptom']);
            // Matches the live database: deleting an organ deletes its questions.
            $table->foreignId('organ_id')
                  ->nullable()
                  ->constrained('organs')
                  ->cascadeOnDelete();
            $table->text('question_text_en');
            $table->text('question_text_mm');

            $table->enum('question_type', ['single', 'multiple']);

            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
