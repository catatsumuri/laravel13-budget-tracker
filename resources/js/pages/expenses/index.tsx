import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ExpenseParseController from '@/actions/App/Http/Controllers/ExpenseParseController';
import { destroy } from '@/actions/App/Http/Controllers/ExpenseController';
import ExpensePreview from '@/components/expense-preview';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useLang } from '@/hooks/useLang';
import AppLayout from '@/layouts/app-layout';
import { index as expensesIndex } from '@/actions/App/Http/Controllers/ExpenseController';
import type { BreadcrumbItem } from '@/types';
import type { Expense, ParsedExpense } from '@/types/expense';

type PaginatedExpenses = {
    data: Expense[];
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};

export default function ExpensesIndex({ expenses }: { expenses: PaginatedExpenses }) {
    const { __ } = useLang();
    const [rawText, setRawText] = useState('');
    const [parsing, setParsing] = useState(false);
    const [parseError, setParseError] = useState('');
    const [parsedExpenses, setParsedExpenses] = useState<ParsedExpense[]>([]);
    const [parseCost, setParseCost] = useState<{ prompt_tokens: number; completion_tokens: number; cost_usd: number; cost_jpy: number } | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Expenses'),
            href: expensesIndex().url,
        },
    ];

    async function handleParse() {
        if (!rawText.trim()) {
            return;
        }

        setParsing(true);
        setParseError('');

        try {
            const response = await fetch(ExpenseParseController().url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': decodeURIComponent(
                        document.cookie
                            .split('; ')
                            .find((row) => row.startsWith('XSRF-TOKEN='))
                            ?.split('=')[1] ?? '',
                    ),
                },
                body: JSON.stringify({ raw_text: rawText }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                setParseError(errorData.errors?.raw_text?.[0] ?? __('Failed to parse expenses.'));
                return;
            }

            const data = await response.json();

            if (!data.expenses || data.expenses.length === 0) {
                setParseError(__('No expenses could be parsed from the input.'));
                return;
            }

            setParsedExpenses(data.expenses);
            setParseCost(data.cost ?? null);
            setPreviewOpen(true);
        } catch {
            setParseError(__('Failed to parse expenses. Please try again.'));
        } finally {
            setParsing(false);
        }
    }

    function handleDelete(expenseId: number) {
        router.delete(destroy(expenseId).url, {
            preserveScroll: true,
        });
    }

    function formatAmount(amount: number): string {
        return new Intl.NumberFormat('ja-JP', {
            style: 'currency',
            currency: 'JPY',
        }).format(Math.abs(amount));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={__('Expenses')} />

            <div className="mx-auto w-full max-w-4xl space-y-6 p-4">
                <Heading title={__('Expenses')} description={__('Enter expenses in free text and let AI parse them.')} />

                <div className="space-y-3">
                    <Textarea
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        placeholder={__(
                            'e.g.\n3/15 イオン 食料品 3500円\n3/16 スタバ コーヒー 500円\n3/17 JR 交通費 200円',
                        )}
                        rows={5}
                    />
                    {parseError && <InputError message={parseError} />}
                    <Button onClick={handleParse} disabled={parsing || !rawText.trim()}>
                        {parsing && <Spinner className="mr-2" />}
                        {parsing ? __('Parsing...') : __('Parse with AI')}
                    </Button>
                </div>

                <ExpensePreview
                    expenses={parsedExpenses}
                    cost={parseCost}
                    open={previewOpen}
                    onOpenChange={(open) => {
                        setPreviewOpen(open);
                        if (!open) {
                            setRawText('');
                        }
                    }}
                />

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-muted/50 border-b">
                                <th className="px-4 py-3 text-left font-medium">{__('Date')}</th>
                                <th className="px-4 py-3 text-left font-medium">{__('Description')}</th>
                                <th className="px-4 py-3 text-right font-medium">{__('Amount')}</th>
                                <th className="px-4 py-3 text-left font-medium">{__('Category')}</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.data.map((expense) => (
                                <tr key={expense.id} className="border-b last:border-0">
                                    <td className="px-4 py-3">{expense.date.split('T')[0]}</td>
                                    <td className="px-4 py-3">{expense.description}</td>
                                    <td className="px-4 py-3 text-right text-red-600 dark:text-red-400">
                                        -{formatAmount(expense.amount)}
                                    </td>
                                    <td className="px-4 py-3">{expense.category}</td>
                                    <td className="px-4 py-3">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => handleDelete(expense.id)}
                                        >
                                            {__('Delete')}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {expenses.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="text-muted-foreground px-4 py-8 text-center">
                                        {__('No expenses yet.')}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {expenses.last_page > 1 && (
                    <div className="flex justify-center gap-2">
                        {expenses.prev_page_url && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.visit(expenses.prev_page_url!)}
                            >
                                {__('Previous')}
                            </Button>
                        )}
                        <span className="text-muted-foreground flex items-center text-sm">
                            {expenses.current_page} / {expenses.last_page}
                        </span>
                        {expenses.next_page_url && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.visit(expenses.next_page_url!)}
                            >
                                {__('Next')}
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
