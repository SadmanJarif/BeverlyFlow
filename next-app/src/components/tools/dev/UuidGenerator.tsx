'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Copy, RefreshCw } from 'lucide-react';

export const UuidGenerator = () => {
    const [uuids, setUuids] = useState<string[]>([]);
    const [count, setCount] = useState(1);
    const [copied, setCopied] = useState(false);

    const generate = () => {
        // Use crypto.randomUUID for secure generation
        const newUuids = Array.from({ length: Math.min(count, 100) }, () => crypto.randomUUID());
        setUuids(newUuids);
        setCopied(false);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(uuids.join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Generate one on mount
    React.useEffect(() => {
        generate();
    }, []);

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Generate UUIDs (v4)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="w-32">
                            <Label>Quantity</Label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={count}
                                onChange={(e) => setCount(Number(e.target.value))}
                            />
                        </div>
                        <div className="flex-1 flex items-end">
                            <Button onClick={generate} className="w-full">
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Generate New UUIDs
                            </Button>
                        </div>
                    </div>

                    <div className="relative mt-4">
                        <textarea
                            readOnly
                            value={uuids.join('\n')}
                            className="w-full h-64 p-4 font-mono text-sm bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <Button
                            className="absolute top-2 right-2"
                            variant="outline"
                            size="sm"
                            onClick={copyToClipboard}
                        >
                            <Copy className="mr-2 h-4 w-4" />
                            {copied ? 'Copied!' : 'Copy'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
