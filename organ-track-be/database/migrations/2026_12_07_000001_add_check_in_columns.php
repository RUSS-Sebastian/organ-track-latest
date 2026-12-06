<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Check-in v3: question codes and settings, option numbers and warning
     * levels, and answers that are a number or "not sure" instead of an option.
     *
     * Every step checks first, so it also runs on the hand-built dev database.
     * New columns take the collation of their table, as on the live database.
     */
    public function up(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            if (! Schema::hasColumn('questions', 'code')) {
                $table->string('code', 32)->nullable()->unique('questions_code_unique');
            }
            if (! Schema::hasColumn('questions', 'config')) {
                $table->json('config')->nullable();
            }
        });

        // Adds 'number' to the allowed types; the existing values stay.
        Schema::table('questions', function (Blueprint $table) {
            $table->enum('question_type', ['single', 'multiple', 'number'])->change();
        });

        Schema::table('question_options', function (Blueprint $table) {
            if (! Schema::hasColumn('question_options', 'option_no')) {
                $table->unsignedTinyInteger('option_no')->nullable();
            }
            if (! Schema::hasColumn('question_options', 'warning_level')) {
                $table->string('warning_level', 20)->nullable();
            }
            if (! Schema::hasColumn('question_options', 'meaning')) {
                $table->text('meaning')->nullable();
            }
        });

        Schema::table('user_answers', function (Blueprint $table) {
            if (! Schema::hasColumn('user_answers', 'answer_value')) {
                $table->string('answer_value', 32)->nullable();
            }
            if (! Schema::hasColumn('user_answers', 'answer_status')) {
                $table->string('answer_status', 16)->default('answered');
            }
        });

        // The foreign key and its cascade stay; only NOT NULL is lifted.
        Schema::table('user_answers', function (Blueprint $table) {
            $table->unsignedBigInteger('option_id')->nullable()->change();
        });
    }

    /**
     * Drops the new columns. The enum value and NOT NULL are not restored,
     * because rows may already use them.
     */
    public function down(): void
    {
        Schema::table('user_answers', function (Blueprint $table) {
            $table->dropColumn(['answer_value', 'answer_status']);
        });
        Schema::table('question_options', function (Blueprint $table) {
            $table->dropColumn(['option_no', 'warning_level', 'meaning']);
        });
        Schema::table('questions', function (Blueprint $table) {
            $table->dropUnique('questions_code_unique');
            $table->dropColumn(['code', 'config']);
        });
    }
};
