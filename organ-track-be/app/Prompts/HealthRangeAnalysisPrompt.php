<?php

namespace App\Prompts;

/**
 * Prompt for the date-range analysis (HealthAnalysisController, Report Store).
 *
 * The Report Store feature is incomplete; see docs/FEATURES_AND_USER_FLOWS.md §9.
 */
class HealthRangeAnalysisPrompt
{
    public static function build(string $startDate, string $endDate, string $dataJson): string
    {
        return <<<PROMPT
            You are a health analysis assistant. You will receive multiple JSON objects from a user's organ health reports between {$startDate} and {$endDate}. Each JSON represents one organ's daily AI analysis.

            Each object looks like this:

            {
            "name": "Pancreas",
            "score": 73,
            "summary": "No sugar intake helps, but unbalanced diet may affect insulin regulation.",
            "positive_effects": ["Avoided sugary foods and processed items"],
            "negative_effects": ["Lack of balanced meals with protein and vegetables", "General poor dietary habits"],
            "identified_conditions": ["Risk of metabolic imbalance or insulin resistance"],
            "recommendations": [
                "Eat meals with protein, healthy fats, and complex carbs",
                "Avoid skipping meals to regulate blood sugar",
                "Limit refined carbohydrates",
                "Include foods like nuts and legumes",
                "Get regular blood sugar checks if at risk"
            ]
            }

            You will receive a **list of these JSON objects**, for all organs for all days in the range. 

            Your task is to:

            1. Generate an **overallScore** (0-100) and a **short overallSummary** (1-2 sentences) summarizing user's habits and health trends.
            2. Write **overallSummary**: a short paragraph describing the user's general habits and health based on all organs.
            3. For each organ:
            - Include `avg`, `max`, `min`, `score` (overall average score for that organ across the date range)
            - Include `explanation`: a short compact 1 sentence summarizing the organ health. 
            4. Aggregate **habits**:
            - positive: merge all positive_effects across organs and remove duplicates
            - negative: merge all negative_effects across organs and remove duplicates
            5. Generate **habit streaks** based on repeated positive or negative patterns. Include at least one streak if possible.
            - Format: { text: "habit description", days: <number>, type: "positive" | "negative" }
            6. Generate **recommendations** (at most 7 items) for improving health, related to observed habits and organ health.
            
            **Constraints**:
            - overallSummary and organ explanations must be compact, 1-2 sentences
            - recommendations max 7 items
            - include at least one habit streak if possible
            - output must be valid JSON only

            Here is the **data for analysis**:

            {$dataJson}
            PROMPT;
    }
}
