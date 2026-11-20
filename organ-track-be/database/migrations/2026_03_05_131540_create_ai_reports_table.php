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
        if (Schema::hasTable('ai_reports')) {
            return;
        }

        Schema::create('ai_reports', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->dateTime('answered_date');
            $table->json('ai_response');
            $table->timestamps();
            $table->string('report_name')->nullable();

            // Constraint name matches the live database.
            $table->foreign('user_id', 'fk_ai_reports_user')
                  ->references('id')->on('users')
                  ->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ai_reports');
    }
};
