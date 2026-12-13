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
        if (Schema::hasTable('user_emergency_contacts')) {
            return;
        }

        $mysql = $this->isMysqlFamily();

        Schema::create('user_emergency_contacts', function (Blueprint $table) use ($mysql) {
            if ($mysql) {
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('label', 80);
            $table->string('phone', 24);
            $table->string('category', 24)->default('charity');
            $table->string('note', 120)->nullable();
            $table->timestamps();

            $table->index(['user_id', 'id'], 'user_emergency_contacts_user_id_index');
            $table->foreign('user_id', 'user_emergency_contacts_user_id_foreign')
                ->references('id')->on('users')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_emergency_contacts');
    }
};
