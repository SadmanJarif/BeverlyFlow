import {
    Calculator,
    Cpu,
    Image as ImageIcon,
    Type,
    ArrowRightLeft,
    Globe,
    Share2,
    Leaf,
    Zap,
    Activity,
    Construction,
    Tractor,
    Beaker,
    Atom,
    BadgeDollarSign,
    Trophy
} from "lucide-react";

export interface Tool {
    slug: string;
    name: string;
    description: string;
    category: string;
    icon: any;
    type: 'calculator' | 'converter' | 'generator' | 'web';
    popular?: boolean;
}

export const categories = [
    {
        name: "Calculators",
        slug: "calculators",
        icon: Calculator,
        description: "Solve complex problems instantly with our range of mathematical, financial, and scientific calculators.",
        subcategories: ['construction', 'agriculture', 'finance', 'health', 'ecology', 'engineering']
    },
    {
        name: "Productivity",
        slug: "productivity",
        icon: Zap,
        description: "Boost your efficiency with tools designed to speed up your workflow.",
        subcategories: ['text-tools', 'image-tools', 'converters']
    },
    {
        name: "Digital",
        slug: "digital",
        icon: Globe,
        description: "Essential tools for web developers, SEO specialists, and content creators.",
        subcategories: ['seo-tools', 'dev-tools', 'social-media-tools', 'generators']
    },
    {
        name: "Educational",
        slug: "educational",
        icon: Atom,
        description: "Learning aids and calculators for students and teachers.",
        subcategories: ['physics', 'chemistry', 'study-tools']
    },
    {
        name: "Sports",
        slug: "sports",
        icon: Trophy,
        description: "Performance calculators and tracking tools for athletes and coaches.",
        subcategories: []
    }
];

export const allTools: Tool[] = [
    {
        slug: "roofing-calculator",
        name: "Roofing Calculator",
        description: "Calculate the area of a roof and estimated shingles needed.",
        category: "construction",
        type: "calculator",
        icon: Construction,
        popular: true
    },
    {
        slug: "concrete-calculator",
        name: "Concrete Calculator",
        description: "Determine the amount of concrete needed for slabs, footings, and columns.",
        category: "construction",
        type: "calculator",
        icon: Construction
    },
    {
        slug: "bmi-calculator",
        name: "BMI Calculator",
        description: "Calculate Body Mass Index to understand your healthy weight range.",
        category: "health",
        type: "calculator",
        icon: Activity,
        popular: true
    },
    {
        slug: "loan-calculator",
        name: "Loan Calculator",
        description: "Calculate monthly loan payments and total interest.",
        category: "finance",
        type: "calculator",
        icon: BadgeDollarSign,
        popular: true
    },
    {
        slug: "png-to-jpg",
        name: "PNG to JPG Converter",
        description: "Convert PNG images to JPG format instantly.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon,
        popular: true
    }
];

export function getToolsByCategory(category: string) {
    return allTools.filter(tool => tool.category === category);
}

export function getTool(slug: string) {
    return allTools.find(tool => tool.slug === slug);
}
