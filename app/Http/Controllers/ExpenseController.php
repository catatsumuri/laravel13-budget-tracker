<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExpenseRequest;
use App\Models\Expense;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    /**
     * Display a listing of the expenses.
     */
    public function index(Request $request): Response
    {
        $expenses = $request->user()
            ->expenses()
            ->orderByDesc('date')
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('expenses/index', [
            'expenses' => $expenses,
        ]);
    }

    /**
     * Store a batch of expenses.
     */
    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $user = $request->user();

        foreach ($request->validated('expenses') as $expenseData) {
            $user->expenses()->create($expenseData);
        }

        return redirect()->route('expenses.index')
            ->with('success', __('Expenses saved successfully.'));
    }

    /**
     * Remove the specified expense.
     */
    public function destroy(Request $request, Expense $expense): RedirectResponse
    {
        if ($expense->user_id !== $request->user()->id) {
            abort(403);
        }

        $expense->delete();

        return redirect()->route('expenses.index')
            ->with('success', __('Expense deleted successfully.'));
    }
}
