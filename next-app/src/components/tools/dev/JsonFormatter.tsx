'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';
import { Copy, FileJson, Minus } from 'lucide-react';

export const JsonFormatter = () => {
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const handleFormat = () => {
        try {
            const parsed = JSON.parse(input);
            setOutput(JSON.stringify(parsed, null, 2));
            setError(null);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Invalid JSON";
            setError(message);
            setOutput('');
        }
    };

    const handleMinify = () => {
        try {
            const parsed = JSON.parse(input);
            setOutput(JSON.stringify(parsed));
            setError(null);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Invalid JSON";
            setError(message);
            setOutput('');
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>JSON Formatter & Validator</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Label>Input JSON</Label>
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder='{"key": "value"}'
                        className="w-full h-48 p-4 font-mono text-sm bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <div className="flex gap-4">
                        <Button onClick={handleFormat}>
                            <FileJson className="mr-2 h-4 w-4" />
                            Format (Pretty Print)
                        </Button>
                        <Button onClick={handleMinify} variant="outline">
                            <Minus className="mr-2 h-4 w-4" />
                            Minify
                        </Button>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-md border border-red-200">
                            <strong>Error:</strong> {error}
                        </div>
                    )}

                    {output && !error && (
                        <div className="relative mt-4">
                            <Label>Output</Label>
                            <textarea
                                readOnly
                                value={output}
                                className="w-full h-96 p-4 font-mono text-sm bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <Button
                                className="absolute top-8 right-2"
                                variant="outline"
                                size="sm"
                                onClick={copyToClipboard}
                            >
                                <Copy className="mr-2 h-4 w-4" />
                                {copied ? 'Copied!' : 'Copy'}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
