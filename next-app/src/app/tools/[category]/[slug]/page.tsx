import { allTools, getTool } from "@/lib/tools";
import { notFound } from "next/navigation";
import { ToolContent } from "@/components/ToolContent";
import { Metadata } from "next";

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

export default async function ToolPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
    const { category, slug } = await params;
    const tool = getTool(slug);

    if (!tool || tool.category !== category) {
        notFound();
    }

    return (
        <div className="py-12 sm:py-24 bg-white dark:bg-zinc-950 min-h-screen">
            <div className="mx-auto max-w-4xl px-6 lg:px-8">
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
                    {tool.slug === 'png-to-jpg' && (
                        <ImageConverter from="png" to="jpg" />
                    )}
                    {tool.slug === 'jpg-to-png' && (
                        <ImageConverter from="jpg" to="png" />
                    )}
                    {tool.slug === 'png-to-webp' && (
                        <ImageConverter from="png" to="webp" />
                    )}
                    {tool.slug === 'jpg-to-webp' && (
                        <ImageConverter from="jpg" to="webp" />
                    )}
                    {tool.slug === 'webp-to-png' && (
                        <ImageConverter from="webp" to="png" />
                    )}
                    {tool.slug === 'webp-to-jpg' && (
                        <ImageConverter from="webp" to="jpg" />
                    )}
                    {/* Fallback for other tools (Phase 2 placeholder) */}
                    {!['png-to-jpg', 'jpg-to-png', 'png-to-webp', 'jpg-to-webp', 'webp-to-png', 'webp-to-jpg'].includes(tool.slug) && (
                        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg ring-1 ring-gray-900/5 p-8 text-center">
                            <p className="text-gray-500">Tool interface coming soon...</p>
                            <div className="mt-4 p-4 bg-gray-50 dark:bg-zinc-800 rounded-lg border border-dashed border-gray-300 dark:border-zinc-700">
                                This {tool.type} is under development.
                            </div>
                        </div>
                    )}
                </div>

                <ToolContent tool={tool} />
            </div>
        </div>
    );
}
