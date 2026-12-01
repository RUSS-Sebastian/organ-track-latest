<?php

namespace Database\Seeders;

use Illuminate\Support\Facades\DB;

/**
 * Loads reference data exported from the development database.
 *
 * The JSON files in database/seeders/data/ were exported from the XAMPP
 * `organ_track` database on 2026-11-20 and keep the original IDs.
 */
class ReferenceData
{
    /**
     * Insert the rows from data/{table}.json that are not in the table yet.
     * Rows with an existing ID are skipped, never overwritten.
     */
    public static function insertMissing(string $table): void
    {
        $path = __DIR__ . "/data/{$table}.json";
        $rows = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);

        foreach (array_chunk($rows, 200) as $chunk) {
            DB::table($table)->insertOrIgnore($chunk);
        }
    }
}
