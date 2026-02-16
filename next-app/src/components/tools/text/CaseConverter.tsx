"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Copy } from "lucide-react";

export function CaseConverter() {
    const [text, setText] = useState("");
    const [lastAction, setLastAction] = useState("");

    const updateText = (newText: string, action: string) => {
        setText(newText);
        setLastAction(action);
        setTimeout(() => setLastAction(""), 2000);
    };

    const toUpperCase = () => updateText(text.toUpperCase(), "UPPER CASE");
    const toLowerCase = () => updateText(text.toLowerCase(), "lower case");
    const toSentenceCase = () => {
        const newText = text.toLowerCase().replace(/(^\s*\w|[\.\!\?]\s*\w)/g, c => c.toUpperCase());
        updateText(newText, "Sentence case");
    };
    const toTitleCase = () => {
        const newText = text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
        updateText(newText, "Title Case");
    };
    const toAlternatingCase = () => {
        let newText = "";
        for (let i = 0; i < text.length; i++) {
            newText += i % 2 === 0 ? text[i].toLowerCase() : text[i].toUpperCase();
        }
        updateText(newText, "aLtErNaTiNg cAsE");
    };
    const toInverseCase = () => {
        let newText = "";
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            newText += char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase();
        }
        updateText(newText, "iNVERSE cASE");
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(text);
        setLastAction("Copied to clipboard!");
        setTimeout(() => setLastAction(""), 2000);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
                <Button onClick={toUpperCase} variant="outline">UPPER CASE</Button>
                <Button onClick={toLowerCase} variant="outline">lower case</Button>
                <Button onClick={toSentenceCase} variant="outline">Sentence case</Button>
                <Button onClick={toTitleCase} variant="outline">Title Case</Button>
                <Button onClick={toAlternatingCase} variant="outline">aLtErNaTiNg cAsE</Button>
                <Button onClick={toInverseCase} variant="outline">iNVERSE cASE</Button>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Input / Output</CardTitle>
                    <div className="flex items-center gap-2">
                        {lastAction && <span className="text-sm text-green-600 animate-fade-in">{lastAction}</span>}
                        <Button size="sm" onClick={copyToClipboard}>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setText("")}>
                            Clear
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Type or paste your text here to convert..."
                        className="w-full h-96 p-4 text-base leading-relaxed bg-gray-50 dark:bg-zinc-900 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </CardContent>
            </Card>
        </div>
    );
}
