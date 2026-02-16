import Link from 'next/link';
import { Tool } from '@/lib/tools';
import { ArrowRight } from 'lucide-react';

interface ToolCardProps {
    tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
    return (
        <Link
            href={`/tools/${tool.category}/${tool.slug}`}
            className="group relative flex flex-col p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden"
        >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-gradient-to-br from-${tool.category === 'generators' ? 'orange' : tool.category === 'calculators' ? 'blue' : 'indigo'}-50/50 to-transparent dark:from-indigo-900/10`} />

            <div className="relative z-10 flex items-start justify-between mb-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                    {typeof tool.icon === 'string' ? tool.icon : <tool.icon size={24} />}
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 -mr-2 -mt-2">
                    <div className="p-2 text-indigo-600 dark:text-indigo-400">
                        <ArrowRight size={20} />
                    </div>
                </div>
            </div>

            <h3 className="relative z-10 text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {tool.name}
            </h3>

            <p className="relative z-10 text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 flex-grow">
                {tool.description}
            </p>

            <div className="relative z-10 mt-auto pt-4 border-t border-gray-50 dark:border-zinc-800 flex items-center text-sm font-medium text-indigo-600 dark:text-indigo-400">
                <span className="group-hover:underline">Open Tool</span>
                <ArrowRight size={16} className="ml-1 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
            </div>
        </Link>
    );
}
