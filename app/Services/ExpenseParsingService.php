<?php

namespace App\Services;

use App\Ai\Agents\ExpenseParser;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class ExpenseParsingService
{
    /**
     * Parse raw text into structured expense data, including AI cost information.
     *
     * @return array{expenses: array<int, array{date: string, description: string, amount: int, category: string}>, cost: array{prompt_tokens: int, completion_tokens: int, cost_usd: float, cost_jpy: float}}
     */
    public function parse(string $rawText): array
    {
        $rawText = trim($rawText);

        if ($rawText === '') {
            throw ValidationException::withMessages([
                'raw_text' => [__('Please enter expense data.')],
            ]);
        }

        try {
            $response = ExpenseParser::make()->prompt($rawText);

            $promptTokens = $response->usage->promptTokens;
            $completionTokens = $response->usage->completionTokens;
            $costUsd = ($promptTokens / 1_000_000 * config('budget.ai.input_cost_per_million_tokens'))
                + ($completionTokens / 1_000_000 * config('budget.ai.output_cost_per_million_tokens'));
            $costJpy = $costUsd * config('budget.usd_jpy_rate');

            $result = [
                'expenses' => $response['expenses'] ?? [],
                'cost' => [
                    'prompt_tokens' => $promptTokens,
                    'completion_tokens' => $completionTokens,
                    'cost_usd' => round($costUsd, 6),
                    'cost_jpy' => round($costJpy, 4),
                ],
            ];

            if (! app()->isProduction()) {
                Log::debug('Expense parsing result', $result);
            }

            return $result;
        } catch (\Throwable $e) {
            Log::error('Expense parsing failed', [
                'error' => $e->getMessage(),
                'exception' => get_class($e),
            ]);

            $message = app()->hasDebugModeEnabled()
                ? __('Failed to parse expenses. Please try again.').' ('.$e->getMessage().')'
                : __('Failed to parse expenses. Please try again.');

            throw ValidationException::withMessages([
                'raw_text' => [$message],
            ]);
        }
    }
}
