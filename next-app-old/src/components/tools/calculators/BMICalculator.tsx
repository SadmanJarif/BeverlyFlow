"use client";

import { useState } from "react";
import { CalculatorLayout } from "@/components/tools/CalculatorLayout";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function BMICalculator() {
    const [unit, setUnit] = useState<"metric" | "imperial">("imperial");

    // Imperial
    const [feet, setFeet] = useState<string>("");
    const [inches, setInches] = useState<string>("");
    const [lbs, setLbs] = useState<string>("");

    // Metric
    const [cm, setCm] = useState<string>("");
    const [kg, setKg] = useState<string>("");

    const calculateBMI = () => {
        let bmi = 0;

        if (unit === "imperial") {
            const h = (parseFloat(feet) || 0) * 12 + (parseFloat(inches) || 0);
            const w = parseFloat(lbs) || 0;
            if (h > 0 && w > 0) {
                bmi = (w / (h * h)) * 703;
            }
        } else {
            const h = (parseFloat(cm) || 0) / 100; // to meters
            const w = parseFloat(kg) || 0;
            if (h > 0 && w > 0) {
                bmi = w / (h * h);
            }
        }
        return bmi > 0 ? parseFloat(bmi.toFixed(1)) : 0;
    };

    const getCategory = (bmi: number) => {
        if (bmi === 0) return { label: "-", color: "gray" };
        if (bmi < 18.5) return { label: "Underweight", color: "text-blue-500" };
        if (bmi < 25) return { label: "Normal Weight", color: "text-green-500" };
        if (bmi < 30) return { label: "Overweight", color: "text-yellow-500" };
        return { label: "Obese", color: "text-red-500" };
    };

    const bmi = calculateBMI();
    const category = getCategory(bmi);

    return (
        <CalculatorLayout
            title="BMI Calculator"
            description="Calculate your Body Mass Index (BMI) using standard or metric units."
            inputs={
                <div className="space-y-8">
                    {/* Unit Toggle */}
                    <div className="flex bg-gray-100 dark:bg-zinc-800 p-1 rounded-xl w-fit">
                        <button
                            onClick={() => setUnit("imperial")}
                            className={cn(
                                "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
                                unit === "imperial"
                                    ? "bg-white dark:bg-zinc-700 shadow text-indigo-600 dark:text-indigo-400"
                                    : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            US Units (lb, ft)
                        </button>
                        <button
                            onClick={() => setUnit("metric")}
                            className={cn(
                                "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
                                unit === "metric"
                                    ? "bg-white dark:bg-zinc-700 shadow text-indigo-600 dark:text-indigo-400"
                                    : "text-gray-500 hover:text-gray-700"
                            )}
                        >
                            Metric Units (kg, cm)
                        </button>
                    </div>

                    {unit === "imperial" ? (
                        <>
                            <div className="space-y-2">
                                <Label>Height</Label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Input
                                            placeholder="Feet"
                                            type="number"
                                            value={feet}
                                            onChange={(e) => setFeet(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            placeholder="Inches"
                                            type="number"
                                            value={inches}
                                            onChange={(e) => setInches(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="weight-lbs">Weight (lbs)</Label>
                                <Input
                                    id="weight-lbs"
                                    type="number"
                                    placeholder="e.g. 160"
                                    value={lbs}
                                    onChange={(e) => setLbs(e.target.value)}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="height-cm">Height (cm)</Label>
                                <Input
                                    id="height-cm"
                                    type="number"
                                    placeholder="e.g. 175"
                                    value={cm}
                                    onChange={(e) => setCm(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="weight-kg">Weight (kg)</Label>
                                <Input
                                    id="weight-kg"
                                    type="number"
                                    placeholder="e.g. 70"
                                    value={kg}
                                    onChange={(e) => setKg(e.target.value)}
                                />
                            </div>
                        </>
                    )}
                </div>
            }
            result={
                <>
                    <CardHeader>
                        <CardTitle className="text-xl text-indigo-600 dark:text-indigo-400">Your BMI Score</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center py-8">
                        <div className={cn("text-6xl font-black mb-4", category.color)}>
                            {bmi || "--"}
                        </div>
                        <div className={cn("text-xl font-bold uppercase tracking-wide", category.color)}>
                            {category.label}
                        </div>
                        <p className="text-sm text-gray-500 mt-6 pt-6 border-t border-gray-200 dark:border-zinc-700">
                            A healthy BMI range is usually between 18.5 and 24.9
                        </p>
                    </CardContent>
                </>
            }
        />
    );
}
