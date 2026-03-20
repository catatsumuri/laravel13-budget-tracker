<?php

use App\Ai\Agents\ExpenseParser;
use App\Services\ExpenseParsingService;
use Illuminate\Validation\ValidationException;

test('parse returns structured expenses from agent', function () {
    ExpenseParser::fake([
        [
            'expenses' => [
                [
                    'date' => '2026-03-15',
                    'description' => 'イオン',
                    'amount' => -3500,
                    'category' => 'スーパー',
                ],
            ],
        ],
    ]);

    $service = new ExpenseParsingService;
    $result = $service->parse('3/15 イオン 3500円');

    expect($result['expenses'])->toHaveCount(1);
    expect($result['expenses'][0]['description'])->toBe('イオン');
    expect($result['expenses'][0]['amount'])->toBe(-3500);
    expect($result['cost'])->toHaveKeys(['prompt_tokens', 'completion_tokens', 'cost_usd', 'cost_jpy']);
});

test('parse throws validation exception for empty input', function () {
    $service = new ExpenseParsingService;
    $service->parse('');
})->throws(ValidationException::class);

test('parse throws validation exception for whitespace only input', function () {
    $service = new ExpenseParsingService;
    $service->parse('   ');
})->throws(ValidationException::class);

test('parse returns empty array when agent returns no expenses', function () {
    ExpenseParser::fake([
        ['expenses' => []],
    ]);

    $service = new ExpenseParsingService;
    $result = $service->parse('nothing here');

    expect($result['expenses'])->toBeEmpty();
});

test('parse throws validation exception when agent fails', function () {
    ExpenseParser::fake(function () {
        throw new RuntimeException('API error');
    });

    $service = new ExpenseParsingService;
    $service->parse('3/15 イオン 3500円');
})->throws(ValidationException::class);
