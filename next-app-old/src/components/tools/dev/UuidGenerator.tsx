'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Copy, RefreshCw } from 'lucide-react';

type UuidVersion = "v1" | "v4";

const UUID_EPOCH = 12219292800000;

const bytesToUuid = (bytes: Uint8Array) => {
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
    return `${hex[0]}${hex[1]}${hex[2]}${hex[3]}-${hex[4]}${hex[5]}-${hex[6]}${hex[7]}-${hex[8]}${hex[9]}-${hex[10]}${hex[11]}${hex[12]}${hex[13]}${hex[14]}${hex[15]}`;
};

const generateV4 = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    return bytesToUuid(bytes);
};

const generateV1 = () => {
    const time = Date.now() + UUID_EPOCH;
    const timeLow = time % 0x100000000;
    const timeMid = Math.floor(time / 0x100000000) & 0xffff;
    const timeHi = (Math.floor(time / 0x100000000 / 0x10000) & 0x0fff) | 0x1000;

    const clockSeq = Math.floor(Math.random() * 0x3fff);
    const node = crypto.getRandomValues(new Uint8Array(6));

    const bytes = new Uint8Array(16);
    bytes[0] = (timeLow >>> 24) & 0xff;
    bytes[1] = (timeLow >>> 16) & 0xff;
    bytes[2] = (timeLow >>> 8) & 0xff;
    bytes[3] = timeLow & 0xff;
    bytes[4] = (timeMid >>> 8) & 0xff;
    bytes[5] = timeMid & 0xff;
    bytes[6] = (timeHi >>> 8) & 0xff;
    bytes[7] = timeHi & 0xff;
    bytes[8] = (clockSeq >>> 8) | 0x80;
    bytes[9] = clockSeq & 0xff;
    bytes.set(node, 10);
    return bytesToUuid(bytes);
};

export const UuidGenerator = () => {
    const [uuids, setUuids] = useState<string[]>([]);
    const [count, setCount] = useState(1);
    const [copied, setCopied] = useState(false);
    const [version, setVersion] = useState<UuidVersion>("v4");

    const generate = useCallback(() => {
        const generator = version === "v4" ? generateV4 : generateV1;
        const newUuids = Array.from({ length: Math.min(count, 100) }, () => generator());
        setUuids(newUuids);
        setCopied(false);
    }, [count, version]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(uuids.join('\n'));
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
                    <CardTitle>Generate UUIDs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-end gap-4">
                        <div className="w-32">
                            <Label>Quantity</Label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={count}
                                onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value))))}
                            />
                        </div>
                        <div className="w-40">
                            <Label>Version</Label>
                            <select
                                className="flex h-12 w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                value={version}
                                onChange={(e) => setVersion(e.target.value as UuidVersion)}
                            >
                                <option value="v4">Version 4</option>
                                <option value="v1">Version 1</option>
                            </select>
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
