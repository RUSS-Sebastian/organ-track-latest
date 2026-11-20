<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Runs after ai_reports because of the ai_report_id foreign key.
     */
    public function up(): void
    {
        // Skip on the hand-built XAMPP database, where the table already exists.
        if (Schema::hasTable('user_answers')) {
            return;
        }

        Schema::create('user_answers', function (Blueprint $table) {
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_general_ci';

            $table->id();
            // Null for daily check-in answers; set for symptom-track answers.
            $table->unsignedBigInteger('ai_report_id')->nullable();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('question_id');
            $table->unsignedBigInteger('option_id');
            $table->dateTime('answered_date');
            $table->timestamps();

            // Index and constraint names match the live database.
            $table->index('ai_report_id', 'ai_report_id');
            $table->index('user_id', 'user_id');
            $table->index('question_id', 'question_id');
            $table->index('option_id', 'option_id');

            $table->foreign('ai_report_id', 'user_answers_ibfk_1')
                  ->references('id')->on('ai_reports')->cascadeOnDelete();
            $table->foreign('user_id', 'user_answers_ibfk_2')
                  ->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('question_id', 'user_answers_ibfk_3')
                  ->references('id')->on('questions')->cascadeOnDelete();
            $table->foreign('option_id', 'user_answers_ibfk_4')
                  ->references('id')->on('question_options')->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_answers');
    }
};
