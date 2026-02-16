"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Label } from "@/components/ui/Label";

export function WordCounter() {
    const [text, setText] = useState("");

    const stats = {
        words: text.trim() === "" ? 0 : text.trim().split(/\s+/).length,
        characters: text.length,
        charactersNoSpaces: text.replace(/\s/g, "").length,
        sentences: text.split(/[.!?]+/).filter(Boolean).length,
        paragraphs: text.split(/\n+/).filter(Boolean).length,
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card className="bg-indigo-50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/30">
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.words}</div>
                        <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Words</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold">{stats.characters}</div>
                        <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Chars</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold">{stats.sentences}</div>
                        <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Sentences</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold">{stats.paragraphs}</div>
                        <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">Paragraphs</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold">{stats.charactersNoSpaces}</div>
                        <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">No Spaces</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Input Text</CardTitle>
                </CardHeader>
                <CardContent>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Type or paste your text here..."
                        className="w-full h-96 p-4 text-base leading-relaxed bg-gray-50 dark:bg-zinc-900 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex justify-end mt-2">
                        <Button variant="outline" onClick={() => setText("")} size="sm">
                            Clear Text
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
