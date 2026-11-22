<?php

namespace App\Prompts;

/**
 * Prompt that translates an AI health report's texts into Burmese
 * (AiTranslationService). The reply must keep the same keys and list sizes.
 */
class BurmeseTranslationPrompt
{
    /**
     * @param  array<string, string|string[]>  $source  field => English text or list of texts
     */
    public static function build(array $source): string
    {
        $json = json_encode($source, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return "
            You translate short health-app texts from English into Burmese (Myanmar language, Unicode script).
            The readers are ordinary people, many of them older, with no medical training.

            RULES:
            - Use natural, simple, everyday Burmese. Keep a calm, supportive tone.
            - Keep the meaning exactly. Do not add advice, remove anything or merge items.
            - Keep numbers and units unchanged (write numbers with Arabic digits, as given).
            - Use the common Burmese word for medical terms. If there is no common Burmese word, keep the English term in brackets after the Burmese.
            - This is NOT a medical diagnosis. Do not make anything sound more certain or more alarming than the English.
            - Translate every value. Return the SAME keys, and the SAME number of items in every list, in the same order.
            - Return ONLY valid JSON. No markdown, no explanations, no text before or after the JSON.

            TEXT TO TRANSLATE:

            {$json}
        ";
    }
}
