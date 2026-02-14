"use client";

import Link from "next/link";
import { categories, allTools } from "@/lib/tools";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const popularTools = allTools.filter(t => t.popular);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative px-6 pt-14 lg:px-8 bg-gradient-to-b from-blue-50 to-white dark:from-zinc-900 dark:to-zinc-950">
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl dark:text-white">
            100% Free Online Tools for Everyone
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
            Calculators, converters, and utilities designed to make your life easier. No signups, no paywalls, just free tools.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/tools/calculators" className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">
              Explore Tools
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Tools Section */}
      <section className="py-24 sm:py-32 bg-white dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl dark:text-white">Most Popular Tools</h2>
          </div>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-12 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            {popularTools.map((tool) => (
              <Link key={tool.slug} href={`/tools/${tool.category}/${tool.slug}`} className="flex flex-col items-start p-6 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-indigo-600 text-white mb-4">
                  <tool.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold leading-8 text-gray-900">{tool.name}</h3>
                <p className="mt-2 text-base leading-7 text-gray-600">{tool.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-24 sm:py-32 bg-gray-50 dark:bg-zinc-900">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl dark:text-white">Browse Categories</h2>
          </div>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-6 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => (
              <Link key={category.slug} href={`/tools/${category.slug}`} className="relative flex items-center gap-x-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5 hover:ring-indigo-600/20 transition-all">
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <category.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="text-sm font-semibold leading-6 text-gray-900">
                  <span className="absolute inset-0" />
                  {category.name}
                </div>
                <div className="flex-auto text-right">
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
