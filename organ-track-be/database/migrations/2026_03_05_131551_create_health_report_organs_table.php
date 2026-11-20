<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * The AI result for one organ within a daily health report.
     */
    public function up(): void
    {
        // Skip on the hand-built XAMPP database, where the table already exists.
        if (Schema::hasTable('health_report_organs')) {
            return;
        }

        Schema::create('health_report_organs', function (Blueprint $table) {
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_general_ci';

            $table->id();
            $table->unsignedBigInteger('health_report_id');
            $table->unsignedBigInteger('organ_id');
            $table->json('ai_response')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            // Constraint names match the live database.
            $table->foreign('health_report_id', 'fk_health_report')
                  ->references('id')->on('health_reports')
                  ->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreign('organ_id', 'fk_organ')
                  ->references('id')->on('organs')
                  ->cascadeOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('health_report_organs');
    }
};
