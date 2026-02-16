'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export const ColorConverter = () => {
    const [hex, setHex] = useState('#6366f1');
    const [rgb, setRgb] = useState('99, 102, 241');
    const [hsl, setHsl] = useState('239, 84%, 67%');

    // Helper to Convert HEX to RGB
    const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    };

    // Helper to Convert RGB to HSL
    const rgbToHsl = (r: number, g: number, b: number) => {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0; // achromatic
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    };

    // Helper to Convert RGB to HEX
    const rgbToHex = (r: number, g: number, b: number) => {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    };

    const handleHexChange = (val: string) => {
        setHex(val);
        if (/^#[0-9A-F]{6}$/i.test(val)) {
            const rgbVal = hexToRgb(val);
            if (rgbVal) {
                setRgb(`${rgbVal.r}, ${rgbVal.g}, ${rgbVal.b}`);
                const hslVal = rgbToHsl(rgbVal.r, rgbVal.g, rgbVal.b);
                setHsl(`${hslVal.h}, ${hslVal.s}%, ${hslVal.l}%`);
            }
        }
    };

    const handleRgbChange = (val: string) => {
        setRgb(val);
        const parts = val.split(',').map(p => parseInt(p.trim()));
        if (parts.length === 3 && parts.every(p => !isNaN(p) && p >= 0 && p <= 255)) {
            setHex(rgbToHex(parts[0], parts[1], parts[2]));
            const hslVal = rgbToHsl(parts[0], parts[1], parts[2]);
            setHsl(`${hslVal.h}, ${hslVal.s}%, ${hslVal.l}%`);
        }
    };

    return (
        <div className="grid gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Color Converter</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex justify-center mb-8">
                        <div
                            className="w-32 h-32 rounded-2xl shadow-lg border border-gray-200 dark:border-zinc-700"
                            style={{ backgroundColor: hex }}
                        />
                    </div>

                    <div className="grid gap-6">
                        <div className="space-y-2">
                            <Label>HEX</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="color"
                                    value={hex}
                                    onChange={(e) => handleHexChange(e.target.value)}
                                    className="w-12 p-1"
                                />
                                <Input
                                    value={hex}
                                    onChange={(e) => handleHexChange(e.target.value)}
                                    placeholder="#000000"
                                    className="uppercase"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>RGB</Label>
                            <Input
                                value={rgb}
                                onChange={(e) => handleRgbChange(e.target.value)}
                                placeholder="255, 255, 255"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>HSL</Label>
                            <Input
                                value={hsl}
                                readOnly
                                className="bg-gray-50 dark:bg-zinc-800"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
