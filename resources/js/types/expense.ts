export type Expense = {
    id: number;
    user_id: number;
    date: string;
    description: string;
    amount: number;
    category: string;
    created_at: string;
    updated_at: string;
};

export type ParsedExpense = {
    date: string;
    description: string;
    amount: number;
    category: string;
};
