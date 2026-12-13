<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $hasSource = Schema::hasColumn('user_open_signs', 'source');
        $hasCheckId = Schema::hasColumn('user_open_signs', 'symptom_check_id');

        if ($hasSource && $hasCheckId) {
            return;
        }

        Schema::table('user_open_signs', function (Blueprint $table) use ($hasSource, $hasCheckId) {
            if (! $hasSource) {
                $table->string('source', 24)->default('check_in')->after('sign_code');
            }
            if (! $hasCheckId) {
                $table->unsignedBigInteger('symptom_check_id')->nullable()->after('source');
            }
        });

        Schema::table('user_open_signs', function (Blueprint $table) use ($hasSource, $hasCheckId) {
            if (! $hasSource) {
                $table->index(['user_id', 'source'], 'user_open_signs_user_source_index');
            }
            if (! $hasCheckId) {
                $table->foreign('symptom_check_id', 'user_open_signs_symptom_check_id_foreign')
                    ->references('id')->on('symptom_checks')
                    ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        $hasSource = Schema::hasColumn('user_open_signs', 'source');
        $hasCheckId = Schema::hasColumn('user_open_signs', 'symptom_check_id');

        if (! $hasSource && ! $hasCheckId) {
            return;
        }

        Schema::table('user_open_signs', function (Blueprint $table) use ($hasSource, $hasCheckId) {
            if ($hasCheckId) {
                $table->dropForeign('user_open_signs_symptom_check_id_foreign');
                $table->dropColumn('symptom_check_id');
            }
            if ($hasSource) {
                $table->dropIndex('user_open_signs_user_source_index');
                $table->dropColumn('source');
            }
        });
    }
};
