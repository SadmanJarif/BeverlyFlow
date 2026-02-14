"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
    {
        name: "Calculators",
        href: "/tools/calculators",
        children: [
            { name: "Construction", href: "/tools/construction" },
            { name: "Agriculture", href: "/tools/agriculture" },
            { name: "Finance", href: "/tools/finance" },
            { name: "Health", href: "/tools/health" },
            { name: "Ecology", href: "/tools/ecology" },
            { name: "Engineering", href: "/tools/engineering" },
        ],
    },
    {
        name: "Productivity",
        href: "/tools/productivity",
        children: [
            { name: "Text Tools", href: "/tools/text-tools" },
            { name: "Image Tools", href: "/tools/image-tools" },
            { name: "Converters", href: "/tools/converters" },
        ],
    },
    {
        name: "Digital",
        href: "/tools/digital",
        children: [
            { name: "SEO Tools", href: "/tools/seo-tools" },
            { name: "Dev Tools", href: "/tools/dev-tools" },
            { name: "Social Media", href: "/tools/social-media-tools" },
            { name: "Generators", href: "/tools/generators" },
        ],
    },
    {
        name: "Educational",
        href: "/tools/educational",
        children: [
            { name: "Physics", href: "/tools/physics" },
            { name: "Chemistry", href: "/tools/chemistry" },
            { name: "Study Tools", href: "/tools/study-tools" },
        ],
    },
    {
        name: "Sports",
        href: "/tools/sports",
        children: [
            { name: "Baseball", href: "/tools/sports/baseball" },
            { name: "Basketball", href: "/tools/sports/basketball" },
            { name: "Cricket", href: "/tools/sports/cricket" },
            { name: "Football", href: "/tools/sports/football" },
            { name: "Golf", href: "/tools/sports/golf" },
            { name: "Hockey", href: "/tools/sports/hockey" },
            { name: "Rugby", href: "/tools/sports/rugby" },
            { name: "Tennis", href: "/tools/sports/tennis" },
            { name: "Volleyball", href: "/tools/sports/volleyball" },
        ],
    },
];

export function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

    const toggleDropdown = (name: string) => {
        if (activeDropdown === name) {
            setActiveDropdown(null);
        } else {
            setActiveDropdown(name);
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex lg:flex-1">
                    <Link href="/" className="-m-1.5 p-1.5">
                        <span className="sr-only">Beverly Tools</span>
                        {/* Larger logo as requested */}
                        <Image
                            className="h-12 w-auto sm:h-14"
                            src="/logo-dark.png"
                            alt="Beverly Tools"
                            width={200}
                            height={60}
                            priority
                        />
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex lg:gap-x-8">
                    <Link href="/" className="text-sm font-semibold leading-6 text-foreground hover:text-primary/80">
                        Home
                    </Link>
                    <Link href="/blog" className="text-sm font-semibold leading-6 text-foreground hover:text-primary/80">
                        Blog
                    </Link>

                    {navigation.map((item) => (
                        <div key={item.name} className="relative group">
                            <button
                                className="flex items-center gap-x-1 text-sm font-semibold leading-6 text-foreground hover:text-primary/80 focus:outline-none"
                            >
                                {item.name}
                                <ChevronDown className="h-4 w-4 text-muted-foreground group-hover:text-foreground" aria-hidden="true" />
                            </button>

                            {/* Dropdown menu */}
                            <div className="absolute -left-8 top-full z-10 mt-3 w-56 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-900/5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                {item.children.map((child) => (
                                    <Link
                                        key={child.name}
                                        href={child.href}
                                        className="block rounded-lg px-4 py-2 text-sm font-semibold leading-6 text-gray-900 hover:bg-gray-50"
                                    >
                                        {child.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="hidden lg:flex lg:flex-1 lg:justify-end">
                    <Link href="/contact" className="text-sm font-semibold leading-6 text-foreground">
                        Contact <span aria-hidden="true">&rarr;</span>
                    </Link>
                </div>

                {/* Mobile menu button */}
                <div className="flex lg:hidden">
                    <button
                        type="button"
                        className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        <span className="sr-only">Open main menu</span>
                        {mobileMenuOpen ? (
                            <X className="h-6 w-6" aria-hidden="true" />
                        ) : (
                            <Menu className="h-6 w-6" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileMenuOpen && (
                <div className="lg:hidden" role="dialog" aria-modal="true">
                    <div className="fixed inset-0 z-50"></div>
                    <div className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="-m-1.5 p-1.5" onClick={() => setMobileMenuOpen(false)}>
                                <span className="sr-only">Beverly Tools</span>
                                <Image
                                    className="h-10 w-auto"
                                    src="/logo-dark.png"
                                    alt="Beverly Tools"
                                    width={150}
                                    height={40}
                                />
                            </Link>
                            <button
                                type="button"
                                className="-m-2.5 rounded-md p-2.5 text-gray-700"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <span className="sr-only">Close menu</span>
                                <X className="h-6 w-6" aria-hidden="true" />
                            </button>
                        </div>
                        <div className="mt-6 flow-root">
                            <div className="-my-6 divide-y divide-gray-500/10">
                                <div className="space-y-2 py-6">
                                    <Link
                                        href="/"
                                        className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Home
                                    </Link>
                                    {navigation.map((item) => (
                                        <div key={item.name} className="space-y-1">
                                            <button
                                                onClick={() => toggleDropdown(item.name)}
                                                className="flex w-full items-center justify-between rounded-lg py-2 pl-3 pr-3.5 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                            >
                                                {item.name}
                                                <ChevronDown
                                                    className={cn("h-5 w-5 flex-none transition-transform", activeDropdown === item.name ? "rotate-180" : "")}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            {activeDropdown === item.name && (
                                                <div className="mt-2 space-y-2 pl-6">
                                                    {item.children.map((child) => (
                                                        <Link
                                                            key={child.name}
                                                            href={child.href}
                                                            className="block rounded-lg py-2 pl-6 pr-3 text-sm font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                                            onClick={() => setMobileMenuOpen(false)}
                                                        >
                                                            {child.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    <Link
                                        href="/contact"
                                        className="-mx-3 block rounded-lg px-3 py-2 text-base font-semibold leading-7 text-gray-900 hover:bg-gray-50"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Contact
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
