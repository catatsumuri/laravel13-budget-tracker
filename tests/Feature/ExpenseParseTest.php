<?php

use App\Models\User;
use App\Services\ExpenseParsingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;

uses(RefreshDatabase::class);

test('guests cannot parse expenses', function () {
    $this->postJson(route('expenses.parse'), ['raw_text' => 'test'])
        ->assertUnauthorized();
});

test('parse requires raw_text', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson(route('expenses.parse'), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('raw_text');
});

test('parse validates raw_text max length', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->postJson(route('expenses.parse'), ['raw_text' => str_repeat('a', 5001)])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('raw_text');
});

test('parse returns structured expenses from service', function () {
    $user = User::factory()->create();

    $expectedExpenses = [
        [
            'date' => '2026-03-15',
            'description' => 'イオン',
            'amount' => -3500,
            'category' => 'スーパー',
        ],
    ];

    $expectedCost = [
        'prompt_tokens' => 100,
        'completion_tokens' => 50,
        'cost_usd' => 0.00075,
        'cost_jpy' => 0.12,
    ];

    $this->mock(ExpenseParsingService::class)
        ->shouldReceive('parse')
        ->once()
        ->with('3/15 イオン 3500円')
        ->andReturn(['expenses' => $expectedExpenses, 'cost' => $expectedCost]);

    $this->actingAs($user)
        ->postJson(route('expenses.parse'), ['raw_text' => '3/15 イオン 3500円'])
        ->assertOk()
        ->assertJson(['expenses' => $expectedExpenses, 'cost' => $expectedCost]);
});

test('parse returns 422 when service throws validation exception', function () {
    $user = User::factory()->create();

    $this->mock(ExpenseParsingService::class)
        ->shouldReceive('parse')
        ->once()
        ->andThrow(ValidationException::withMessages([
            'raw_text' => ['Failed to parse expenses.'],
        ]));

    $this->actingAs($user)
        ->postJson(route('expenses.parse'), ['raw_text' => 'invalid input'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('raw_text');
});
