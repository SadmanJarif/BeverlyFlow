import Link from 'next/link';
import { Tool } from '@/lib/tools';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ToolCardProps {
    tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
    return (
        <div className="group relative flex flex-col h-full bg-white dark:bg-zinc-900 rounded-3xl border border-gray-200 dark:border-zinc-800 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            {/* Hover Gradient Overlay */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-${tool.category === 'generators' ? 'amber' : tool.category === 'calculators' ? 'blue' : 'indigo'}-500/5 via-transparent to-transparent`} />

            <div className="p-6 flex flex-col flex-grow relative z-10">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="p-3.5 bg-gray-50 dark:bg-zinc-800 rounded-2xl text-indigo-600 dark:text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                        {typeof tool.icon === 'string' ? tool.icon : <tool.icon size={26} />}
                    </div>
                    {tool.popular && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                            <Sparkles size={12} />
                            Popular
                        </span>
                    )}
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {tool.name}
                </h3>

                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6 flex-grow">
                    {tool.description}
                </p>

                {/* Footer / Action */}
                <div className="mt-auto pt-4 relative">
                    <Link href={`/tools/${tool.category}/${tool.slug}`} className="block w-full">
                        <Button
                            className="w-full justify-between bg-gray-50 hover:bg-indigo-600 text-gray-900 hover:text-white border border-gray-200 hover:border-indigo-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:hover:bg-indigo-600 dark:hover:border-indigo-600 transition-all duration-300 group/btn h-11"
                            variant="ghost"
                        >
                            <span className="font-semibold">Open Tool</span>
                            <ArrowRight size={18} className="transform group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
