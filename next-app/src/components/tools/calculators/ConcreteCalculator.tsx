"use client";

import { useState } from "react";
import { CalculatorLayout } from "@/components/tools/CalculatorLayout";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

export function ConcreteCalculator() {
    // Slabs / Footings
    const [length, setLength] = useState<string>("");
    const [width, setWidth] = useState<string>("");
    const [thickness, setThickness] = useState<string>("");

    // Columns (Round)
    const [diameter, setDiameter] = useState<string>("");
    const [height, setHeight] = useState<string>("");

    const [type, setType] = useState<"slab" | "column">("slab");
    const [quantity, setQuantity] = useState<number>(1);

    const calculate = () => {
        let volumeCubicFeet = 0;

        if (type === "slab") {
            const l = parseFloat(length) || 0;
            const w = parseFloat(width) || 0;
            const t = (parseFloat(thickness) || 0) / 12; // convert inches to feet
            volumeCubicFeet = l * w * t;
        } else {
            const d = (parseFloat(diameter) || 0) / 12; // diameter in feet
            const r = d / 2;
            const h = parseFloat(height) || 0;
            volumeCubicFeet = Math.PI * r * r * h;
        }

        const totalVolumeCubicFeet = volumeCubicFeet * quantity;
        const cubicYards = totalVolumeCubicFeet / 27;
        const bags60lb = totalVolumeCubicFeet / 0.45; // Approx 0.45 cu ft per 60lb bag
        const bags80lb = totalVolumeCubicFeet / 0.60; // Approx 0.60 cu ft per 80lb bag

        return {
            cubicYards: cubicYards.toFixed(2),
            cubicFeet: totalVolumeCubicFeet.toFixed(2),
            bags60: Math.ceil(bags60lb),
            bags80: Math.ceil(bags80lb)
        };
    };

    const result = calculate();

    return (
        <CalculatorLayout
            title="Concrete Calculator"
            description="Calculate the amount of concrete needed for slabs, footings, or columns."
            inputs={
                <div className="grid gap-6">
                    <div className="flex gap-4 p-1 bg-gray-100 dark:bg-zinc-800 rounded-lg w-fit">
                        <button
                            onClick={() => setType("slab")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${type === "slab" ? "bg-white dark:bg-zinc-700 shadow-sm" : "hover:bg-gray-200 dark:hover:bg-zinc-700/50"}`}
                        >
                            Square/Rectangular (Slabs)
                        </button>
                        <button
                            onClick={() => setType("column")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${type === "column" ? "bg-white dark:bg-zinc-700 shadow-sm" : "hover:bg-gray-200 dark:hover:bg-zinc-700/50"}`}
                        >
                            Round (Columns)
                        </button>
                    </div>

                    {type === "slab" ? (
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="length">Length (ft)</Label>
                                <Input
                                    id="length"
                                    type="number"
                                    placeholder="e.g. 10"
                                    value={length}
                                    onChange={(e) => setLength(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="width">Width (ft)</Label>
                                <Input
                                    id="width"
                                    type="number"
                                    placeholder="e.g. 10"
                                    value={width}
                                    onChange={(e) => setWidth(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="thickness">Thickness (inches)</Label>
                                <Input
                                    id="thickness"
                                    type="number"
                                    placeholder="e.g. 4"
                                    value={thickness}
                                    onChange={(e) => setThickness(e.target.value)}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="diameter">Diameter (inches)</Label>
                                <Input
                                    id="diameter"
                                    type="number"
                                    placeholder="e.g. 12"
                                    value={diameter}
                                    onChange={(e) => setDiameter(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="height">Height (feet)</Label>
                                <Input
                                    id="height"
                                    type="number"
                                    placeholder="e.g. 4"
                                    value={height}
                                    onChange={(e) => setHeight(e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="quantity">Quantity</Label>
                        <Input
                            id="quantity"
                            type="number"
                            min="1"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        />
                    </div>
                </div>
            }
            result={
                <>
                    <CardHeader>
                        <CardTitle className="text-xl text-indigo-600 dark:text-indigo-400">Estimated Concrete</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl">
                                <div className="text-2xl font-bold">{result.cubicYards}</div>
                                <div className="text-sm text-gray-500">Cubic Yards</div>
                            </div>
                            <div className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl">
                                <div className="text-2xl font-bold">{result.cubicFeet}</div>
                                <div className="text-sm text-gray-500">Cubic Feet</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">Premixed Bags Needed</div>
                            <div className="flex justify-between items-center p-3 border rounded-lg">
                                <span className="font-medium">60 lb Bags</span>
                                <span className="text-xl font-bold text-indigo-600">{result.bags60}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 border rounded-lg">
                                <span className="font-medium">80 lb Bags</span>
                                <span className="text-xl font-bold text-indigo-600">{result.bags80}</span>
                            </div>
                        </div>
                    </CardContent>
                </>
            }
        />
    );
}
