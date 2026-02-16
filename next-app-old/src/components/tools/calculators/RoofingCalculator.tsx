"use client";

import { useState } from "react";
import { CalculatorLayout } from "@/components/tools/CalculatorLayout";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

const PITCH_MULTIPLIERS = {
    "0": 1.0,      // Flat
    "2": 1.014,    // 2/12
    "4": 1.054,    // 4/12
    "6": 1.118,    // 6/12
    "8": 1.202,    // 8/12
    "10": 1.302,   // 10/12
    "12": 1.414    // 12/12
};

export function RoofingCalculator() {
    const [length, setLength] = useState<string>("");
    const [width, setWidth] = useState<string>("");
    const [pitch, setPitch] = useState<string>("6");
    const [overhang, setOverhang] = useState<string>("12"); // inches

    const calculate = () => {
        const l = parseFloat(length) || 0;
        const w = parseFloat(width) || 0;
        const oh = (parseFloat(overhang) || 0) / 12; // convert to feet
        const multiplier = PITCH_MULTIPLIERS[pitch as keyof typeof PITCH_MULTIPLIERS] || 1.0;

        // Add overhang to dimensions first?
        // Usually overhang is on all sides.
        const totalL = l + (2 * oh);
        const totalW = w + (2 * oh);

        const baseArea = totalL * totalW;
        const roofArea = baseArea * multiplier;

        // Waste factor (~10%)
        const withWaste = roofArea * 1.10;

        // Squares (100 sq ft)
        const squares = withWaste / 100;

        // Bundles (3 per square)
        const bundles = Math.ceil(squares * 3);

        return {
            roofArea: Math.round(roofArea),
            withWaste: Math.round(withWaste),
            squares: squares.toFixed(2),
            bundles: bundles
        };
    };

    const result = calculate();

    return (
        <CalculatorLayout
            title="Roofing Calculator"
            description="Estimate the materials needed for your roofing project based on dimensions and pitch."
            inputs={
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="length">House Length (ft)</Label>
                        <Input
                            id="length"
                            type="number"
                            placeholder="e.g. 40"
                            value={length}
                            onChange={(e) => setLength(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="width">House Width (ft)</Label>
                        <Input
                            id="width"
                            type="number"
                            placeholder="e.g. 30"
                            value={width}
                            onChange={(e) => setWidth(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="pitch">Roof Pitch</Label>
                        <select
                            id="pitch"
                            className="flex h-12 w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            value={pitch}
                            onChange={(e) => setPitch(e.target.value)}
                        >
                            <option value="0">Flat (0/12)</option>
                            <option value="2">Low Slope (2/12)</option>
                            <option value="4">Moderate Slope (4/12)</option>
                            <option value="6">Standard Slope (6/12)</option>
                            <option value="8">Steep Slope (8/12)</option>
                            <option value="10">Very Steep (10/12)</option>
                            <option value="12">45 Degrees (12/12)</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="overhang">Overhang (inches)</Label>
                        <Input
                            id="overhang"
                            type="number"
                            placeholder="e.g. 12"
                            value={overhang}
                            onChange={(e) => setOverhang(e.target.value)}
                        />
                    </div>
                </div>
            }
            result={
                <>
                    <CardHeader>
                        <CardTitle className="text-xl text-indigo-600 dark:text-indigo-400">Estimated Materials</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex justify-between items-center pb-4 border-b border-indigo-100 dark:border-zinc-700/50">
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Roof Area</span>
                            <span className="text-xl font-bold">{result.roofArea} sq ft</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-indigo-100 dark:border-zinc-700/50">
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Wait Waste (+10%)</span>
                            <span className="text-xl font-bold">{result.withWaste} sq ft</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-indigo-100 dark:border-zinc-700/50">
                            <span className="text-gray-600 dark:text-gray-400 font-medium">Total Squares</span>
                            <span className="text-xl font-bold">{result.squares}</span>
                        </div>

                        <div className="bg-indigo-600 text-white p-6 rounded-xl mt-4 text-center">
                            <div className="text-xs uppercase tracking-wider font-semibold opacity-80 mb-1">Recommended Purchase</div>
                            <div className="text-4xl font-bold mb-1">{result.bundles}</div>
                            <div className="text-sm opacity-90">Bundles of Shingles</div>
                        </div>
                    </CardContent>
                </>
            }
        />
    );
}
