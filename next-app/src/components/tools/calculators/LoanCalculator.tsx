"use client";

import { useState } from "react";
import { CalculatorLayout } from "@/components/tools/CalculatorLayout";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

export function LoanCalculator() {
    const [amount, setAmount] = useState<string>("10000");
    const [rate, setRate] = useState<string>("5.5");
    const [years, setYears] = useState<string>("5");

    const calculate = () => {
        const p = parseFloat(amount) || 0;
        const r = (parseFloat(rate) || 0) / 100 / 12;
        const n = (parseFloat(years) || 0) * 12;

        if (p === 0 || r === 0 || n === 0) return { monthlyPayment: "0.00", totalInterest: "0.00", totalPayment: "0.00" };

        // M = P [ i(1 + i)^n ] / [ (1 + i)^n – 1 ]
        const monthlyPayment = p * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalPayment = monthlyPayment * n;
        const totalInterest = totalPayment - p;

        return {
            monthlyPayment: monthlyPayment.toFixed(2),
            totalInterest: totalInterest.toFixed(2),
            totalPayment: totalPayment.toFixed(2)
        };
    };

    const result = calculate();

    return (
        <CalculatorLayout
            title="Loan Calculator"
            description="Calculate your monthly loan payments and total interest."
            inputs={
                <div className="grid gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="amount">Loan Amount ($)</Label>
                        <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="rate">Interest Rate (%)</Label>
                        <Input
                            id="rate"
                            type="number"
                            step="0.1"
                            value={rate}
                            onChange={(e) => setRate(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="years">Loan Term (Years)</Label>
                        <Input
                            id="years"
                            type="number"
                            value={years}
                            onChange={(e) => setYears(e.target.value)}
                        />
                    </div>
                </div>
            }
            result={
                <>
                    <CardHeader>
                        <CardTitle className="text-xl text-indigo-600 dark:text-indigo-400">Payment Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="bg-indigo-600 text-white p-6 rounded-xl text-center shadow-lg shadow-indigo-200 dark:shadow-none">
                            <div className="text-xs uppercase tracking-wider font-semibold opacity-80 mb-1">Monthly Payment</div>
                            <div className="text-4xl font-bold mb-1">${result.monthlyPayment}</div>
                        </div>

                        <div className="space-y-4 pt-4">
                            <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-zinc-800">
                                <span className="text-gray-600 dark:text-gray-400">Total Principal</span>
                                <span className="font-semibold">${parseFloat(amount).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-zinc-800">
                                <span className="text-gray-600 dark:text-gray-400">Total Interest</span>
                                <span className="font-semibold text-red-500">+ ${result.totalInterest}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="font-bold text-gray-800 dark:text-gray-200">Total Cost</span>
                                <span className="font-bold text-xl">${result.totalPayment}</span>
                            </div>
                        </div>
                    </CardContent>
                </>
            }
        />
    );
}
