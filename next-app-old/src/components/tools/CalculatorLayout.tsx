import { ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

interface CalculatorLayoutProps {
    title: string;
    description: string;
    inputs: ReactNode;
    result: ReactNode;
}

export function CalculatorLayout({ title, description, inputs, result }: CalculatorLayoutProps) {
    return (
        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
            <div className="lg:col-span-2">
                <Card className="shadow-lg border-0 ring-1 ring-gray-900/5">
                    <CardHeader>
                        <CardTitle>{title}</CardTitle>
                        <p className="text-gray-500 dark:text-gray-400 mt-2 text-base">{description}</p>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        {inputs}
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1">
                <Card className="bg-indigo-50/50 dark:bg-zinc-900/50 border-indigo-100 dark:border-zinc-800 shadow-md sticky top-6">
                    {result}
                </Card>
            </div>
        </div>
    );
}
