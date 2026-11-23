<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Daily questions only for women: wiping, scented products, pad/tampon. */
    private const WOMEN_ONLY = [208, 214, 216];

    /** Daily question only for men: hot tub, sauna, laptop on the lap. */
    private const MEN_ONLY = [235];

    /** The "I am Male" answers that the gender-specific questions replace. */
    private const I_AM_MALE_OPTIONS = [748, 749, 750];

    /**
     * Adds questions.gender (same values as organs.gender) and marks the
     * gender-specific daily questions. The data updates run even when the
     * column already exists, so they also repair an existing database.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('questions', 'gender')) {
            Schema::table('questions', function (Blueprint $table) {
                $table->enum('gender', ['common', 'male', 'female'])->default('common')->after('organ_id');
            });
        }

        DB::table('questions')->where('category_type', 'Daily')
            ->whereIn('id', self::WOMEN_ONLY)->update(['gender' => 'female']);
        DB::table('questions')->where('category_type', 'Daily')
            ->whereIn('id', self::MEN_ONLY)->update(['gender' => 'male']);

        // Switched off, not deleted: past answers point to these options.
        DB::table('question_options')->whereIn('id', self::I_AM_MALE_OPTIONS)->update(['is_active' => 0]);
    }

    public function down(): void
    {
        DB::table('question_options')->whereIn('id', self::I_AM_MALE_OPTIONS)->update(['is_active' => 1]);

        if (Schema::hasColumn('questions', 'gender')) {
            Schema::table('questions', function (Blueprint $table) {
                $table->dropColumn('gender');
            });
        }
    }
};
