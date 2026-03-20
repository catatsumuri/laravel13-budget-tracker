<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the dashboard with expense summaries.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $now = now();

        $monthlyExpenses = $user->expenses()
            ->whereYear('date', $now->year)
            ->whereMonth('date', $now->month)
            ->get();

        $totalThisMonth = $monthlyExpenses->sum('amount');

        $categoryBreakdown = $monthlyExpenses
            ->groupBy('category')
            ->map(fn ($items) => $items->sum('amount'))
            ->sortBy(fn ($amount) => $amount)
            ->toArray();

        $recentExpenses = $user->expenses()
            ->orderByDesc('date')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'monthlyTotal' => $totalThisMonth,
            'categoryBreakdown' => $categoryBreakdown,
            'recentExpenses' => $recentExpenses,
        ]);
    }
}
