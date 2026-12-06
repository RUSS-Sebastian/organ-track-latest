<?php

namespace Tests\Feature;

use App\Prompts\DailyHealthReportPrompt;
use Tests\TestCase;

class DailyHealthReportPromptTest extends TestCase
{
    private function prompt(): string
    {
        return DailyHealthReportPrompt::build("Q1: x\nAnswer: y\n", ['Heart' => 60], 'Uterus');
    }

    public function test_prompt_forbids_extra_water_advice(): void
    {
        $this->assertStringContainsString('Never advise drinking more water or fluids', $this->prompt());
        $this->assertStringContainsString("follow your doctor's advice on how much to drink", $this->prompt());
    }

    public function test_prompt_treats_not_sure_as_missing(): void
    {
        $prompt = $this->prompt();

        $this->assertStringContainsString('"Not sure"', $prompt);
        $this->assertStringContainsString('missing information', $prompt);
        $this->assertStringContainsString('never say the person has no warning signs', strtolower($prompt));
    }
}
