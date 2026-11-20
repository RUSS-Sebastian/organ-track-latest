<?php

namespace App\Prompts;

/**
 * Prompt for the daily habit report (GenerateDailyHealthReportJob).
 *
 * The AI must return {"organs": [...]} with 15 organs, each with a score
 * that moves at most ±2 from the previous score (also enforced by the job).
 */
class DailyHealthReportPrompt
{
    public static function build(string $formattedQA, array $prevScores, string $genderOrgan): string
    {
        $prevScoresJson = json_encode($prevScores, JSON_PRETTY_PRINT);

        return "
            You are a medical lifestyle analysis AI.

            Your task is to analyze a user's daily habit question–answer pairs and generate a daily health report for 15 organs;

            This is NOT a medical diagnosis.

            Return ONLY valid JSON.

            ---

            ORGANS

            1. Heart
            2. Brain
            3. Lungs
            4. Liver
            5. Kidney
            6. Stomach
            7. Muscles
            8. Intestine
            9. Gall Bladder
            10. Pancreas
            11. Skin
            12. Bladder
            13. Blood Vessels
            14. Bone
            15. {$genderOrgan}

            ---

            USER DAILY HABIT ANSWERS

            {$formattedQA}

            ---

            PREVIOUS ORGAN SCORES

            {$prevScoresJson}

            ---

            SCORING RULES

            Score change must be between -2 and +2.

            for example, if current score is 65 then next score can only be between 63 and 67 including both.

            Score range must remain between 0 and 100.

            ---

            FOR EACH ORGAN RETURN

            score
            summary (1 short sentence)

            positive_effects (as short and compact as possible)
            negative_effects (as short and compact as possible)
            identified_conditions (as short and compact as possible)
            recommendations (max 5)

            ---

            JSON FORMAT

            {
                \"organs\": [
                    {
                        \"name\": \"Heart\",
                        \"score\": 66,
                        \"summary\": \"...\",
                        \"positive_effects\": [...],
                        \"negative_effects\": [...],
                        \"identified_conditions\": [...],
                        \"recommendations\": [...]
                    } 
                ]
            }

            ---

            IMPORTANT

            Return exactly 15 organs.
            Return JSON only.
            Respond **ONLY** with valid JSON.
        ";
    }
}
