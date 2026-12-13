<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private function isMysqlFamily(): bool
    {
        return in_array(Schema::getConnection()->getDriverName(), ['mysql', 'mariadb'], true);
    }

    public function up(): void
    {
        if (Schema::hasTable('symptom_checks')) {
            return;
        }

        $mysql = $this->isMysqlFamily();

        Schema::create('symptom_checks', function (Blueprint $table) use ($mysql) {
            if ($mysql) {
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('status', 16)->default('active');
            $table->string('urgency_level', 24);
            $table->string('ai_status', 16)->default('pending');
            $table->boolean('sensitive')->default(false);
            $table->string('title_en', 160);
            $table->string('title_mm', 240);
            $table->json('primary_areas');
            $table->date('checked_date');
            $table->timestamp('checked_at');
            $table->json('answers_snapshot');
            $table->json('triage_result');
            $table->json('ai_guidance')->nullable();
            $table->json('open_sign_ids')->nullable();
            $table->timestamp('saw_doctor_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'checked_date'], 'symptom_checks_user_date_index');
            $table->index(['user_id', 'status'], 'symptom_checks_user_status_index');
            $table->foreign('user_id', 'symptom_checks_user_id_foreign')
                ->references('id')->on('users')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('symptom_checks');
    }
};
