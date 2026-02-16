'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

const conversionRates: Record<string, number> = {
    // Length (base: meter)
    m: 1,
    km: 1000,
    cm: 0.01,
    mm: 0.001,
    ft: 0.3048,
    in: 0.0254,
    mi: 1609.34,
    yd: 0.9144,

    // Weight (base: kg)
    kg: 1,
    g: 0.001,
    mg: 0.000001,
    lb: 0.453592,
    oz: 0.0283495,

    // Volume (base: liter)
    l: 1,
    ml: 0.001,
    gal: 3.78541,
    qt: 0.946353,
    pt: 0.473176,
    cup: 0.236588,
    fl_oz: 0.0295735
};

const unitTypes = {
    length: ['m', 'km', 'cm', 'mm', 'ft', 'in', 'mi', 'yd'],
    weight: ['kg', 'g', 'mg', 'lb', 'oz'],
    volume: ['l', 'ml', 'gal', 'qt', 'pt', 'cup', 'fl_oz']
};

export const UnitConverter = () => {
    const [category, setCategory] = useState<'length' | 'weight' | 'volume'>('length');
    const [fromUnit, setFromUnit] = useState('m');
    const [toUnit, setToUnit] = useState('ft');
    const [value, setValue] = useState<string>('1');

    const handleCategoryChange = (newCategory: 'length' | 'weight' | 'volume') => {
        setCategory(newCategory);
        setFromUnit(unitTypes[newCategory][0]);
        setToUnit(unitTypes[newCategory][1]);
    };

    const calculate = () => {
        const val = parseFloat(value);
        if (isNaN(val)) return '';

        const baseValue = val * conversionRates[fromUnit];
        const result = baseValue / conversionRates[toUnit];

        return result.toFixed(6).replace(/\.?0+$/, '');
    };

    return (
        <div className="grid gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Unit Converter</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex gap-2 bg-gray-100 dark:bg-zinc-800 p-1 rounded-lg w-fit">
                        {(Object.keys(unitTypes) as Array<'length' | 'weight' | 'volume'>).map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryChange(cat)}
                                className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${category === cat ? "bg-white dark:bg-zinc-700 shadow-sm" : "hover:bg-gray-200 dark:hover:bg-zinc-700/50"}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 items-end">
                        <div className="space-y-2">
                            <Label>From</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="number"
                                    value={value}
                                    onChange={(e) => setValue(e.target.value)}
                                    className="flex-1"
                                />
                                <select
                                    value={fromUnit}
                                    onChange={(e) => setFromUnit(e.target.value)}
                                    className="w-24 px-3 py-2 bg-white dark:bg-zinc-900 border rounded-md"
                                >
                                    {unitTypes[category].map(unit => (
                                        <option key={unit} value={unit}>{unit}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>To</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="text"
                                    value={calculate()}
                                    readOnly
                                    className="flex-1 bg-gray-50 dark:bg-zinc-800"
                                />
                                <select
                                    value={toUnit}
                                    onChange={(e) => setToUnit(e.target.value)}
                                    className="w-24 px-3 py-2 bg-white dark:bg-zinc-900 border rounded-md"
                                >
                                    {unitTypes[category].map(unit => (
                                        <option key={unit} value={unit}>{unit}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
