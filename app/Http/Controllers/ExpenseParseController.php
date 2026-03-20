<?php

namespace App\Http\Controllers;

use App\Http\Requests\ParseExpenseRequest;
use App\Services\ExpenseParsingService;
use Illuminate\Http\JsonResponse;

class ExpenseParseController extends Controller
{
    /**
     * Parse raw text into structured expense data.
     */
    public function __invoke(ParseExpenseRequest $request, ExpenseParsingService $service): JsonResponse
    {
        $result = $service->parse($request->validated('raw_text'));

        return response()->json($result);
    }
}
