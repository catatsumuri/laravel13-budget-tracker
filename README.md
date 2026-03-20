# Laravel13 Budget Tracker

> **⚠️ This is a Proof of Concept (POC) for the [Laravel 13 AI SDK](https://github.com/laravel/ai).**
> It is not intended for production use. The primary purpose is to demonstrate how the Laravel AI SDK can be integrated into a real application to power natural language expense parsing.

## What This Demonstrates

- Using `laravel/ai` structured output agents (`HasStructuredOutput`) to parse free-form text into typed data
- Defining JSON schemas with `JsonSchema` for OpenAI structured output
- Tracking token usage and calculating API costs per request
- Integrating AI features into a Laravel 13 + Inertia.js + React stack

## Tech Stack

| Layer | Package |
|---|---|
| Backend | Laravel 13, PHP 8.5 |
| AI SDK | `laravel/ai` |
| Frontend | Inertia.js v2, React 19, Tailwind CSS v4 |
| Auth | Laravel Fortify |
| Routing | Laravel Wayfinder |
| Testing | Pest v4 |

## Getting Started

### 1. Clone and install dependencies

```bash
git clone <repo>
cd laravel13-budget-tracker
composer install
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
php artisan key:generate
```

### 3. Set your OpenAI API key

This is the only AI-related configuration required:

```env
OPENAI_API_KEY=sk-...
```

### 4. (Optional) Tune cost tracking

The app displays the estimated API cost per parse request. Defaults are set for `gpt-4o`. Adjust if you are using a different model:

```env
USD_JPY_RATE=160
AI_INPUT_COST_PER_MILLION=2.50
AI_OUTPUT_COST_PER_MILLION=10.00
```

### 5. Run migrations and start the server

```bash
vendor/bin/sail up -d
vendor/bin/sail artisan migrate
vendor/bin/sail npm run build
```

## How It Works

1. Enter expenses as free-form text — Japanese or English, any format
2. Click **Parse with AI** — the text is sent to `ExpenseParser`, a structured output agent powered by the Laravel AI SDK
3. The agent returns a typed array of expenses (date, description, amount, category)
4. Review and edit the parsed results in the preview dialog
5. Save to the database

### The AI Agent

```php
// app/Ai/Agents/ExpenseParser.php

#[Temperature(0.2)]
class ExpenseParser implements Agent, HasStructuredOutput
{
    use Promptable;

    public function schema(JsonSchema $schema): array
    {
        return [
            'expenses' => $schema->array()->items(
                $schema->object([...])->withoutAdditionalProperties()
            )->required(),
        ];
    }
}
```

The agent uses OpenAI's structured output feature to guarantee a valid JSON response matching the schema — no regex parsing, no prompt engineering tricks.

## Running Tests

```bash
vendor/bin/sail artisan test --compact
```

58 tests covering controllers, the parsing service, and agent faking via `ExpenseParser::fake()`.
