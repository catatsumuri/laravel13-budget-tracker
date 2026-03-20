<?php

use App\Models\Expense;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $this->get(route('expenses.index'))->assertRedirect(route('login'));
});

test('authenticated users can view the expenses page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('expenses.index'))
        ->assertOk();
});

test('users can only see their own expenses', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    Expense::factory()->for($user)->create(['description' => 'My expense']);
    Expense::factory()->for($otherUser)->create(['description' => 'Other expense']);

    $response = $this->actingAs($user)
        ->get(route('expenses.index'));

    $response->assertOk();

    $expenses = $response->original->getData()['page']['props']['expenses']['data'];
    expect($expenses)->toHaveCount(1);
    expect($expenses[0]['description'])->toBe('My expense');
});

test('users can batch store expenses', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('expenses.store'), [
            'expenses' => [
                [
                    'date' => '2026-03-15',
                    'description' => 'イオン',
                    'amount' => -3500,
                    'category' => 'スーパー',
                ],
                [
                    'date' => '2026-03-16',
                    'description' => 'スタバ',
                    'amount' => -500,
                    'category' => '外食',
                ],
            ],
        ])
        ->assertRedirect(route('expenses.index'));

    expect($user->expenses)->toHaveCount(2);
    expect($user->expenses->first()->description)->toBe('イオン');
});

test('store validates required fields', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('expenses.store'), [
            'expenses' => [
                [
                    'date' => '',
                    'description' => '',
                    'amount' => '',
                    'category' => '',
                ],
            ],
        ])
        ->assertSessionHasErrors([
            'expenses.0.date',
            'expenses.0.description',
            'expenses.0.amount',
            'expenses.0.category',
        ]);
});

test('store validates expenses array is required', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('expenses.store'), [])
        ->assertSessionHasErrors('expenses');
});

test('users can delete their own expenses', function () {
    $user = User::factory()->create();
    $expense = Expense::factory()->for($user)->create();

    $this->actingAs($user)
        ->delete(route('expenses.destroy', $expense))
        ->assertRedirect(route('expenses.index'));

    expect(Expense::find($expense->id))->toBeNull();
});

test('users cannot delete other users expenses', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $expense = Expense::factory()->for($otherUser)->create();

    $this->actingAs($user)
        ->delete(route('expenses.destroy', $expense))
        ->assertForbidden();

    expect(Expense::find($expense->id))->not->toBeNull();
});
