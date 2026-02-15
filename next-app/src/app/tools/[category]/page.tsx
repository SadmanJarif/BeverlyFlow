import Link from "next/link";
import { categories, getToolsByCategory } from "@/lib/tools";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export async function generateStaticParams() {
    return categories.map((c) => ({
        category: c.slug,
    }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
    const { category: categoryParam } = await params;
    const category = categories.find(c => c.slug === categoryParam);
    if (!category) return {};

    return {
        title: `${category.name} - Free Online Tools`,
        description: category.description,
    };
}

export default async function CategoryPage({
    params,
    searchParams,
}: {
    params: Promise<{ category: string }>;
    searchParams?: Promise<{ sort?: string; type?: string }>;
}) {
    const { category: categoryParam } = await params;
    const category = categories.find(c => c.slug === categoryParam);

    if (!category) {
        notFound();
    }

    const tools = getToolsByCategory(categoryParam);
    const resolvedSearchParams = await searchParams;
    const sort = resolvedSearchParams?.sort ?? "name";
    const typeFilter = resolvedSearchParams?.type ?? "all";

    const filteredTools = tools.filter((tool) => {
        if (typeFilter === "all") return true;
        return tool.type === typeFilter;
    });

    const sortedTools = [...filteredTools].sort((a, b) => {
        if (sort === "popular") {
            const popularDiff = Number(Boolean(b.popular)) - Number(Boolean(a.popular));
            if (popularDiff !== 0) return popularDiff;
        }
        return a.name.localeCompare(b.name);
    });

    return (
        <div className="py-24 sm:py-32 bg-white dark:bg-zinc-950 min-h-screen">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="breadcrumb">
                    <Link href="/">Home</Link>
                    <span>/</span>
                    <Link href="/#all-tools">Tools</Link>
                    <span>/</span>
                    <span>{category.name}</span>
                </div>
                <div className="mx-auto max-w-2xl text-center">
                    <div className="flex justify-center mb-6">
                        <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                            {category.icon && <category.icon className="h-12 w-12" />}
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl dark:text-white">{category.name}</h1>
                    <p className="mt-2 text-lg leading-8 text-gray-600 dark:text-gray-300">
                        {category.description}
                    </p>
                </div>

                <div className="category-controls">
                    <div className="category-count">
                        Showing {sortedTools.length} tool{sortedTools.length === 1 ? "" : "s"}
                    </div>
                    <form className="category-filters" method="get">
                        <div className="filter-group">
                            <label htmlFor="type">Type</label>
                            <select id="type" name="type" defaultValue={typeFilter} className="filter-select">
                                <option value="all">All types</option>
                                <option value="calculator">Calculators</option>
                                <option value="converter">Converters</option>
                                <option value="generator">Generators</option>
                                <option value="web">Web Tools</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label htmlFor="sort">Sort by</label>
                            <select id="sort" name="sort" defaultValue={sort} className="filter-select">
                                <option value="name">Name</option>
                                <option value="popular">Popular</option>
                            </select>
                        </div>
                        <button type="submit" className="btn btn-outline btn-sm">Apply</button>
                    </form>
                </div>

                <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-12 sm:mt-12 lg:mx-0 lg:max-w-none lg:grid-cols-3">
                    {sortedTools.map((tool) => (
                        <Link key={tool.slug} href={`/tools/${category.slug}/${tool.slug}`} className="flex flex-col items-start p-6 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-100 dark:bg-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-800">
                            <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-indigo-600 text-white mb-4">
                                {tool.icon && <tool.icon className="h-5 w-5" />}
                            </div>
                            <h3 className="text-lg font-semibold leading-8 text-gray-900 dark:text-white">{tool.name}</h3>
                            <p className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-400 line-clamp-2">{tool.description}</p>
                        </Link>
                    ))}
                </div>

                {sortedTools.length === 0 && (
                    <div className="text-center mt-12 text-gray-500">
                        <p>No tools available in this category yet. Check back soon!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
