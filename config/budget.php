<?php

return [

    /*
    |--------------------------------------------------------------------------
    | USD to JPY Exchange Rate
    |--------------------------------------------------------------------------
    |
    | The exchange rate used to convert AI API costs from USD to JPY.
    | Override via the USD_JPY_RATE environment variable.
    |
    */

    'usd_jpy_rate' => (float) env('USD_JPY_RATE', 160),

    /*
    |--------------------------------------------------------------------------
    | AI Model Pricing (per 1 million tokens)
    |--------------------------------------------------------------------------
    |
    | Input and output token costs in USD. Defaults are set for gpt-4o.
    | Override via environment variables when using a different model.
    |
    */

    'ai' => [
        'input_cost_per_million_tokens' => (float) env('AI_INPUT_COST_PER_MILLION', 2.50),
        'output_cost_per_million_tokens' => (float) env('AI_OUTPUT_COST_PER_MILLION', 10.00),
    ],

];
