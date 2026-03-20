<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\Temperature;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;
use Stringable;

#[Temperature(0.2)]
class ExpenseParser implements Agent, HasStructuredOutput
{
    use Promptable;

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): Stringable|string
    {
        $currentYear = date('Y');

        return <<<PROMPT
        あなたは家計簿の入力補助アシスタントです。日本語や英語で書かれた自由形式のテキストから、支出データを構造化して抽出するのが役割です。

        ルール:
        - 支出の各項目を "expenses" 配列の個別要素として抽出してください。
        - "date" は YYYY-MM-DD 形式にしてください。年が省略されている場合は {$currentYear} を使用してください。
        - "description" は店舗名または支出の簡潔な説明です。
        - "amount" は負の整数にしてください（支出はマイナス値）。通貨記号やカンマは除去してください。
        - "category" は次のいずれかのみ使用してください: スーパー, 外食, 交通費, コンビニ, 日用品, 娯楽, その他
        - カテゴリが判断できない場合は「その他」を使用してください。
        - 解析できない行はスキップしてください。
        - 支出が一件も抽出できない場合でも、必ず空の配列を返してください。
        PROMPT;
    }

    /**
     * Get the agent's structured output schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'expenses' => $schema->array()->items(
                $schema->object([
                    'date' => $schema->string()->required()->description('Date in YYYY-MM-DD format'),
                    'description' => $schema->string()->required()->description('Store name or description'),
                    'amount' => $schema->integer()->required()->description('Amount as negative integer'),
                    'category' => $schema->string()->required()->description('Category name'),
                ])->withoutAdditionalProperties()
            )->required(),
        ];
    }
}
