import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { store } from '@/actions/App/Http/Controllers/ExpenseController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useLang } from '@/hooks/useLang';
import type { ParsedExpense } from '@/types/expense';

const CATEGORIES = ['スーパー', '外食', '交通費', 'コンビニ', '日用品', '娯楽', 'その他'];

type AiCost = {
    prompt_tokens: number;
    completion_tokens: number;
    cost_usd: number;
    cost_jpy: number;
};

export default function ExpensePreview({
    expenses: initialExpenses,
    cost,
    open,
    onOpenChange,
}: {
    expenses: ParsedExpense[];
    cost: AiCost | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { __ } = useLang();
    const [expenses, setExpenses] = useState<ParsedExpense[]>(initialExpenses);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setExpenses(initialExpenses);
    }, [initialExpenses]);

    function updateExpense(index: number, field: keyof ParsedExpense, value: string | number) {
        setExpenses((prev) =>
            prev.map((expense, i) => (i === index ? { ...expense, [field]: value } : expense)),
        );
    }

    function removeExpense(index: number) {
        setExpenses((prev) => prev.filter((_, i) => i !== index));
    }

    function handleSave() {
        if (expenses.length === 0) {
            return;
        }

        setSaving(true);
        router.post(
            store().url,
            { expenses },
            {
                onSuccess: () => {
                    onOpenChange(false);
                },
                onFinish: () => {
                    setSaving(false);
                },
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{__('Preview Expenses')}</DialogTitle>
                    <DialogDescription>{__('Review and edit parsed expenses before saving.')}</DialogDescription>
                </DialogHeader>

                <div className="max-h-[60vh] overflow-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="px-2 py-2 text-left">{__('Date')}</th>
                                <th className="px-2 py-2 text-left">{__('Description')}</th>
                                <th className="px-2 py-2 text-right">{__('Amount')}</th>
                                <th className="px-2 py-2 text-left">{__('Category')}</th>
                                <th className="px-2 py-2"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map((expense, index) => (
                                <tr key={index} className="border-b">
                                    <td className="px-2 py-1">
                                        <Input
                                            type="date"
                                            value={expense.date}
                                            onChange={(e) => updateExpense(index, 'date', e.target.value)}
                                            className="h-8 w-36"
                                        />
                                    </td>
                                    <td className="px-2 py-1">
                                        <Input
                                            value={expense.description}
                                            onChange={(e) => updateExpense(index, 'description', e.target.value)}
                                            className="h-8"
                                        />
                                    </td>
                                    <td className="px-2 py-1">
                                        <Input
                                            type="number"
                                            value={expense.amount}
                                            onChange={(e) => updateExpense(index, 'amount', parseInt(e.target.value) || 0)}
                                            className="h-8 w-24 text-right"
                                        />
                                    </td>
                                    <td className="px-2 py-1">
                                        <Select
                                            value={expense.category}
                                            onValueChange={(value) => updateExpense(index, 'category', value)}
                                        >
                                            <SelectTrigger className="h-8 w-28">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {CATEGORIES.map((cat) => (
                                                    <SelectItem key={cat} value={cat}>
                                                        {cat}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </td>
                                    <td className="px-2 py-1">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeExpense(index)}
                                            className="h-8 text-destructive hover:text-destructive"
                                        >
                                            {__('Delete')}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {expenses.length === 0 && (
                        <p className="text-muted-foreground py-8 text-center text-sm">
                            {__('No expenses to save.')}
                        </p>
                    )}
                </div>

                {cost && (
                    <p className="text-muted-foreground text-xs">
                        {__('AI Cost')}: ¥{cost.cost_jpy.toFixed(4)} (${cost.cost_usd.toFixed(6)} USD) —{' '}
                        {cost.prompt_tokens} {__('input tokens')} + {cost.completion_tokens} {__('output tokens')}
                    </p>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {__('Cancel')}
                    </Button>
                    <Button onClick={handleSave} disabled={saving || expenses.length === 0}>
                        {saving ? __('Saving...') : __('Save')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
