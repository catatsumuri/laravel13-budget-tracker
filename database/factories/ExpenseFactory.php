<?php

namespace Database\Factories;

use App\Models\Expense;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Expense>
 */
class ExpenseFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $categories = ['スーパー', '外食', '交通費', 'コンビニ', '日用品', '娯楽'];

        return [
            'user_id' => User::factory(),
            'date' => fake()->dateTimeBetween('-3 months', 'now'),
            'description' => fake()->randomElement([
                'イオン', 'セブンイレブン', 'ローソン', 'すき家', 'マクドナルド',
                'JR東日本', 'ドラッグストア', 'ユニクロ', 'スターバックス', 'Amazon',
            ]),
            'amount' => -fake()->randomElement([150, 300, 500, 800, 1200, 1500, 2000, 3000, 5000]),
            'category' => fake()->randomElement($categories),
        ];
    }
}
