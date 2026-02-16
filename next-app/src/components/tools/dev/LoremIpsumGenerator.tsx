'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Copy } from 'lucide-react';

const LOREM_TEXT = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`;

export const LoremIpsumGenerator = () => {
    const [count, setCount] = useState(3);
    const [type, setType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
    const [text, setText] = useState('');
    const [copied, setCopied] = useState(false);

    const generate = useCallback(() => {
        let generated = '';
        if (type === 'paragraphs') {
            generated = Array(count).fill(LOREM_TEXT).join('\n\n');
        } else if (type === 'sentences') {
            const sentences = LOREM_TEXT.split('. ');
            const repeated = [];
            for (let i = 0; i < count; i++) {
                repeated.push(sentences[i % sentences.length]);
            }
            generated = repeated.join('. ') + '.';
        } else {
            const words = LOREM_TEXT.split(' ');
            const repeated = [];
            for (let i = 0; i < count; i++) {
                repeated.push(words[i % words.length]);
            }
            generated = repeated.join(' ');
        }
        setText(generated);
        setCopied(false);
    }, [count, type]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    useEffect(() => {
        generate();
    }, [generate]);

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Generate Lorem Ipsum</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Number of {type}</Label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={count}
                                onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value))))}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Type</Label>
                            <select
                                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={type}
                                onChange={(e) => {
                                    const value = e.target.value as "paragraphs" | "sentences" | "words";
                                    setType(value);
                                }}
                            >
                                <option value="paragraphs">Paragraphs</option>
                                <option value="sentences">Sentences</option>
                                <option value="words">Words</option>
                            </select>
                        </div>
                    </div>

                    <div className="relative mt-4">
                        <textarea
                            readOnly
                            value={text}
                            className="w-full h-64 p-4 font-serif text-base leading-relaxed bg-gray-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
