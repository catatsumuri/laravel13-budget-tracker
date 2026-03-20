import { Head } from '@inertiajs/react';
import { useLang } from '@/hooks/useLang';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import type { Expense } from '@/types/expense';

type DashboardProps = {
    monthlyTotal: number;
    categoryBreakdown: Record<string, number>;
    recentExpenses: Expense[];
};

export default function Dashboard({ monthlyTotal, categoryBreakdown, recentExpenses }: DashboardProps) {
    const { __ } = useLang();
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Dashboard'),
            href: dashboard().url,
        },
    ];

    function formatAmount(amount: number): string {
        return new Intl.NumberFormat('ja-JP', {
            style: 'currency',
            currency: 'JPY',
        }).format(Math.abs(amount));
    }

    const categories = Object.entries(categoryBreakdown);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={__('Dashboard')} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                        <h3 className="text-muted-foreground text-sm font-medium">{__('This Month Total')}</h3>
                        <p className="mt-2 text-3xl font-bold text-red-600 dark:text-red-400">
                            {monthlyTotal !== 0 ? `-${formatAmount(monthlyTotal)}` : formatAmount(0)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                        <h3 className="text-muted-foreground text-sm font-medium">{__('Categories')}</h3>
                        <div className="mt-2 space-y-1">
                            {categories.length > 0 ? (
                                categories.map(([category, amount]) => (
                                    <div key={category} className="flex items-center justify-between text-sm">
                                        <span>{category}</span>
                                        <span className="text-red-600 dark:text-red-400">-{formatAmount(amount)}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground text-sm">{__('No data')}</p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                        <h3 className="text-muted-foreground text-sm font-medium">{__('Expense Count')}</h3>
                        <p className="mt-2 text-3xl font-bold">
                            {recentExpenses.length > 0 ? categories.reduce((sum, [, amount]) => sum + 1, 0) : 0}
                        </p>
                        <p className="text-muted-foreground text-xs">{__('categories this month')}</p>
                    </div>
                </div>

                <div className="flex-1 rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border">
                    <h3 className="text-muted-foreground mb-4 text-sm font-medium">{__('Recent Expenses')}</h3>
                    {recentExpenses.length > 0 ? (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="px-2 py-2 text-left font-medium">{__('Date')}</th>
                                    <th className="px-2 py-2 text-left font-medium">{__('Description')}</th>
                                    <th className="px-2 py-2 text-right font-medium">{__('Amount')}</th>
                                    <th className="px-2 py-2 text-left font-medium">{__('Category')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentExpenses.map((expense) => (
                                    <tr key={expense.id} className="border-b last:border-0">
                                        <td className="px-2 py-2">{expense.date.split('T')[0]}</td>
                                        <td className="px-2 py-2">{expense.description}</td>
                                        <td className="px-2 py-2 text-right text-red-600 dark:text-red-400">
                                            -{formatAmount(expense.amount)}
                                        </td>
                                        <td className="px-2 py-2">{expense.category}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-muted-foreground py-8 text-center text-sm">{__('No expenses yet.')}</p>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
