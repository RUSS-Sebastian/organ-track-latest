<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class OrganSeeder extends Seeder
{
    /**
     * Seed the 16 organs with fixed IDs.
     *
     * IDs 1–16 are read from this table by GenerateDailyHealthReportJob
     * and hard-coded in organ-track-fe/src/data/organ.js, so they must not change.
     * Existing rows are left untouched.
     */
    public function run(): void
    {
        ReferenceData::insertMissing('organs');
    }
}
