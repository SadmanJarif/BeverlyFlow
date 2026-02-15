import { allTools, getTool } from "@/lib/tools";
import { notFound } from "next/navigation";
import { ToolContent } from "@/components/ToolContent";
import { Metadata } from "next";
import Link from "next/link";

export async function generateStaticParams() {
    return allTools.map((tool) => ({
        category: tool.category,
        slug: tool.slug,
    }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const tool = getTool(slug);
    if (!tool) return {};

    return {
        title: `${tool.name} - Free Online Tool`,
        description: tool.description,
    };
}

import { ImageConverter } from "@/components/tools/ImageConverter";
import { RoofingCalculator } from "@/components/tools/calculators/RoofingCalculator";
import { BMICalculator } from "@/components/tools/calculators/BMICalculator";
import { ContactPageGenerator } from "@/components/tools/generators/ContactPageGenerator";
import { PrivacyPolicyGenerator } from "@/components/tools/generators/PrivacyPolicyGenerator";
import { UuidGenerator } from "@/components/tools/dev/UuidGenerator";
import { LoremIpsumGenerator } from "@/components/tools/dev/LoremIpsumGenerator";
import { JsonFormatter } from "@/components/tools/dev/JsonFormatter";

export default async function ToolPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
    const { category, slug } = await params;
    const tool = getTool(slug);

    if (!tool || tool.category !== category) {
        notFound();
    }

    // Helper to render the correct tool component
    const renderTool = () => {
        switch (tool.slug) {
            case 'png-to-jpg':
                return <ImageConverter from="png" to="jpg" />;
            case 'jpg-to-png':
                return <ImageConverter from="jpg" to="png" />;
            case 'png-to-webp':
                return <ImageConverter from="png" to="webp" />;
            case 'jpg-to-webp':
                return <ImageConverter from="jpg" to="webp" />;
            case 'webp-to-png':
                return <ImageConverter from="webp" to="png" />;
            case 'webp-to-jpg':
                return <ImageConverter from="webp" to="jpg" />;
            case 'roofing-calculator':
                return <RoofingCalculator />;
            case 'bmi-calculator':
                return <BMICalculator />;
            case 'contact-page-generator':
                return <ContactPageGenerator />;
            case 'privacy-policy-generator':
                return <PrivacyPolicyGenerator />;
            case 'uuid-generator':
                return <UuidGenerator />;
            case 'lorem-ipsum-generator':
                return <LoremIpsumGenerator />;
            case 'json-formatter':
                return <JsonFormatter />;
            // Add other tools here
            default:
                // Fallback for converters that might fit the pattern but aren't explicitly listed yet
                if (tool.type === 'converter' && tool.slug.includes('-to-')) {
                    // Temporary fallback or expanded logic could go here
                    return null;
                }
                return null;
        }
    };

    return (
        <div className="py-12 sm:py-24 bg-white dark:bg-zinc-950 min-h-screen">
            <div className="mx-auto max-w-4xl px-6 lg:px-8">
                <div className="breadcrumb">
                    <Link href="/">Home</Link>
                    <span>/</span>
                    <Link href="/#all-tools">Tools</Link>
                    <span>/</span>
                    <Link href={`/tools/${tool.category}`}>{tool.category.replace("-", " ")}</Link>
                    <span>/</span>
                    <span>{tool.name}</span>
                </div>
                <div className="text-center mb-12">
                    <div className="flex justify-center mb-6">
                        <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                            {tool.icon && <tool.icon className="h-10 w-10" />}
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl dark:text-white">{tool.name}</h1>
                    <p className="mt-4 text-lg leading-8 text-gray-600 dark:text-gray-300">
                        {tool.description}
                    </p>
                </div>

                <div className="mb-12">
                    <div className="mb-12">
                        {renderTool() || (
                            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg ring-1 ring-gray-900/5 p-8 text-center">
                                <p className="text-gray-500">Tool interface coming soon...</p>
                                <div className="mt-4 p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-dashed border-gray-300 dark:border-zinc-700">
                                    This {tool.type} is under development.
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <ToolContent tool={tool} />
            </div>
        </div>
    );
}
