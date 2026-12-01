<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * One score per user, organ and day; used for the organ charts.
     */
    public function up(): void
    {
        // Skip on the hand-built XAMPP database, where the table already exists.
        if (Schema::hasTable('organ_score_histories')) {
            return;
        }

        Schema::create('organ_score_histories', function (Blueprint $table) {
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_general_ci';

            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('organ_id');
            $table->date('report_date');
            $table->integer('score');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            // Index and constraint names match the live database.
            $table->unique(['user_id', 'organ_id', 'report_date'], 'unique_user_organ_date');
            $table->foreign('organ_id', 'fk_osh_organ')
                  ->references('id')->on('organs')
                  ->cascadeOnUpdate();
            $table->foreign('user_id', 'fk_osh_user')
                  ->references('id')->on('users')
                  ->cascadeOnDelete()->cascadeOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organ_score_histories');
    }
};
