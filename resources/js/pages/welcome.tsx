import { Head, Link, usePage } from '@inertiajs/react';
import { BrainCircuit, ReceiptText, TrendingDown } from 'lucide-react';
import { useLang } from '@/hooks/useLang';
import { dashboard, login, register } from '@/routes';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;
    const { __ } = useLang();

    return (
        <>
            <Head title={__('Welcome')} />

            <div className="flex min-h-screen flex-col bg-white dark:bg-neutral-950">
                {/* Header */}
                <header className="flex h-16 items-center justify-between px-6 lg:px-12">
                    <div className="flex items-center gap-2">
                        <ReceiptText className="h-6 w-6 text-neutral-800 dark:text-neutral-100" />
                        <span className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                            {__('Budget Tracker')}
                        </span>
                    </div>

                    <nav className="flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                            >
                                {__('Dashboard')}
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-md px-4 py-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                                >
                                    {__('Log in')}
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                                    >
                                        {__('Create account')}
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>
                </header>

                {/* Hero */}
                <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center lg:px-12">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-1.5 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                        <BrainCircuit className="h-4 w-4" />
                        <span>{__('Laravel 13 AI SDK — Proof of Concept')}</span>
                    </div>

                    <h1 className="mx-auto max-w-3xl text-5xl font-bold tracking-tight text-neutral-900 lg:text-6xl dark:text-neutral-100">
                        {__('Track expenses with')}{' '}
                        <span className="text-neutral-400 dark:text-neutral-500">
                            {__('just words')}
                        </span>
                    </h1>

                    <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-neutral-500 dark:text-neutral-400">
                        {__('Type your expenses in natural language — AI will parse dates, amounts, and categories automatically. No forms, no friction.')}
                    </p>

                    <div className="mt-10 flex flex-wrap justify-center gap-4">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-lg bg-neutral-900 px-7 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                            >
                                {__('Go to Dashboard')}
                            </Link>
                        ) : (
                            <>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="rounded-lg bg-neutral-900 px-7 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                                    >
                                        {__('Get started for free')}
                                    </Link>
                                )}
                                <Link
                                    href={login()}
                                    className="rounded-lg border border-neutral-200 px-7 py-3 text-base font-medium text-neutral-700 transition-colors hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500"
                                >
                                    {__('Log in')}
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Input preview */}
                    <div className="mx-auto mt-16 w-full max-w-lg rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-left shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-neutral-400">
                            {__('Example input')}
                        </p>
                        <pre className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
{`3/12 成城石井 -1647 スーパー
3/12 鶴亀 -850 外食
3/13 地下鉄 -740 交通費
3/13 セブンイレブン -147 コンビニ`}
                        </pre>
                        <div className="mt-4 flex items-center gap-2 text-xs text-neutral-400">
                            <BrainCircuit className="h-3.5 w-3.5" />
                            <span>{__('AI parses into structured data instantly')}</span>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="mx-auto mt-20 grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-3">
                        {[
                            {
                                icon: BrainCircuit,
                                title: __('AI Parsing'),
                                description: __('Paste free-form text and let AI extract dates, amounts, and categories.'),
                            },
                            {
                                icon: ReceiptText,
                                title: __('Review & Edit'),
                                description: __('Preview parsed results and adjust before saving. Full control, zero hassle.'),
                            },
                            {
                                icon: TrendingDown,
                                title: __('Monthly Insights'),
                                description: __('See your monthly totals and category breakdowns at a glance.'),
                            },
                        ].map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-xl border border-neutral-200 bg-white p-6 text-left dark:border-neutral-800 dark:bg-neutral-900"
                            >
                                <feature.icon className="mb-4 h-6 w-6 text-neutral-500 dark:text-neutral-400" />
                                <h3 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                    {feature.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>

                {/* Footer */}
                <footer className="flex h-14 items-center justify-center border-t border-neutral-100 dark:border-neutral-900">
                    <p className="text-xs text-neutral-400 dark:text-neutral-600">
                        {__('Budget Tracker — powered by Laravel & AI')}
                    </p>
                </footer>
            </div>
        </>
    );
}
