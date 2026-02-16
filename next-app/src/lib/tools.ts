import type { ComponentType } from "react";
import {
    Calculator,
    Image as ImageIcon,
    Type,
    RefreshCw,
    Code,
    Zap
} from "lucide-react";

export interface Tool {
    slug: string;
    name: string;
    description: string;
    category: string;
    icon: ComponentType<{ className?: string; size?: number }> | string;
    type: 'calculator' | 'converter' | 'generator' | 'web';
    popular?: boolean;
    image?: string;
    longDescription?: string;
}

export const categories = [
    {
        name: "Generator Tools",
        slug: "generators",
        icon: Zap,
        description: "Generate legal pages, disclaimers, and other website content.",
    },
    {
        name: "Image Tools",
        slug: "image-tools",
        icon: ImageIcon,
        description: "Compress, convert and transform images for free.",
    },
    {
        name: "Text Tools",
        slug: "text-tools",
        icon: Type,
        description: "Count, format, convert, and manipulate text.",
    },
    {
        name: "Calculators",
        slug: "calculators",
        icon: Calculator,
        description: "Calculate BMI, loans, tips, and much more.",
    },
    {
        name: "Developer Tools",
        slug: "dev-tools",
        icon: Code,
        description: "UUID, passwords, colors, regex, and more for developers.",
    },
    {
        name: "Converters",
        slug: "converters",
        icon: RefreshCw,
        description: "Convert units, numbers, and formats easily.",
    }
];

export const allTools: Tool[] = [
    {
        slug: "roofing-calculator",
        name: "Roofing Calculator",
        description: "Calculate the area of a roof and estimated shingles needed.",
        category: "calculators",
        type: "calculator",
        icon: Calculator,
        popular: true
    },
    {
        slug: "concrete-calculator",
        name: "Concrete Calculator",
        description: "Determine the amount of concrete needed for slabs, footings, and columns.",
        category: "calculators",
        type: "calculator",
        icon: Calculator
    },
    {
        slug: "bmi-calculator",
        name: "BMI Calculator",
        description: "Calculate Body Mass Index to understand your healthy weight range.",
        category: "calculators",
        type: "calculator",
        icon: Calculator,
        popular: true
    },
    {
        slug: "loan-calculator",
        name: "Loan Calculator",
        description: "Calculate monthly loan payments and total interest.",
        category: "calculators",
        type: "calculator",
        icon: Calculator,
        popular: true
    },

    {
        slug: "png-to-jpg",
        name: "PNG to JPG Converter",
        description: "Convert PNG images to JPG format instantly.",
        image: "/images/tools/placeholder.svg",
        longDescription: "Convert your PNG images to high-quality JPG format instantly.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon,
        popular: true
    },
    {
        slug: "jpg-to-png",
        name: "JPG to PNG Converter",
        description: "Convert JPG images to PNG format with transparency support.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon,
        popular: true
    },
    {
        slug: "png-to-webp",
        name: "PNG to WebP Converter",
        description: "Convert PNG images to modern WebP format.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "jpg-to-webp",
        name: "JPG to WebP Converter",
        description: "Convert JPG images to WebP format.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "webp-to-png",
        name: "WebP to PNG Converter",
        description: "Convert WebP images to PNG format.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "webp-to-jpg",
        name: "WebP to JPG Converter",
        description: "Convert WebP images to JPG format.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-compressor",
        name: "Image Compressor",
        description: "Compress your images while maintaining quality.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-resizer",
        name: "Image Resizer",
        description: "Resize images to specific dimensions.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-rotator",
        name: "Image Rotator",
        description: "Rotate your images to any angle.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-flipper",
        name: "Image Flipper",
        description: "Flip or mirror your images.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-watermark",
        name: "Image Watermark",
        description: "Add text watermarks to your images.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-cropper",
        name: "Image Cropper",
        description: "Crop images to remove unwanted portions.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "favicon-generator",
        name: "Favicon Generator",
        description: "Generate favicon files from your images.",
        category: "image-tools",
        type: "generator",
        icon: ImageIcon
    },
    {
        slug: "image-to-base64",
        name: "Image to Base64",
        description: "Convert images to Base64 strings.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-color-extractor",
        name: "Image Color Extractor",
        description: "Extract dominant colors from your images.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "qr-code-generator",
        name: "QR Code Generator",
        description: "Generate QR codes from text or URLs.",
        category: "generators",
        type: "generator",
        icon: ImageIcon
    },

    {
        slug: "privacy-policy-generator",
        name: "Privacy Policy Generator",
        description: "Create a comprehensive privacy policy.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "terms-and-conditions-generator",
        name: "Terms & Conditions Generator",
        description: "Create comprehensive terms and conditions.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "disclaimer-generator",
        name: "Disclaimer Generator",
        description: "Generate a legal disclaimer.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "cookie-policy-generator",
        name: "Cookie Policy Generator",
        description: "Generate a GDPR-compliant cookie policy.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "contact-page-generator",
        name: "Contact Us Page Generator",
        description: "Create a complete contact us page.",
        longDescription: "Create a professional Contact Us page.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "about-us-page-generator",
        name: "About Us Page Generator",
        description: "Build a professional about us page.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "dmca-policy-generator",
        name: "DMCA Policy Generator",
        description: "Create a DMCA policy page.",
        category: "generators",
        type: "generator",
        icon: Zap
    },
    {
        slug: "affiliate-disclosure-generator",
        name: "Affiliate Disclosure Generator",
        description: "Generate an affiliate disclosure.",
        category: "generators",
        type: "generator",
        icon: Zap
    },

    {
        slug: "uuid-generator",
        name: "UUID Generator",
        description: "Generate UUIDs with version selection.",
        longDescription: "Generate secure UUIDs with support for version 1 and version 4.",
        category: "dev-tools",
        type: "generator",
        icon: Code
    },
    {
        slug: "lorem-ipsum-generator",
        name: "Lorem Ipsum Generator",
        description: "Generate placeholder text.",
        longDescription: "Generate Lorem Ipsum placeholder text.",
        category: "text-tools",
        type: "generator",
        icon: Type
    },
    {
        slug: "json-formatter",
        name: "JSON Formatter",
        description: "Format and validate JSON data.",
        longDescription: "Format, validate, and beautify your JSON data.",
        category: "dev-tools",
        type: "web",
        icon: Code
    },

    {
        slug: "word-counter",
        name: "Word Counter",
        description: "Count words, characters, and lines.",
        category: "text-tools",
        type: "web",
        icon: Type
    },
    {
        slug: "case-converter",
        name: "Case Converter",
        description: "Convert text case (upper, lower, title, etc).",
        category: "text-tools",
        type: "web",
        icon: Type
    },
    {
        slug: "unit-converter",
        name: "Unit Converter",
        description: "Convert between different units of measurement.",
        category: "converters",
        type: "converter",
        icon: RefreshCw
    },
    {
        slug: "color-converter",
        name: "Color Converter",
        description: "Convert HEX, RGB, HSL color formats.",
        category: "converters",
        type: "converter",
        icon: RefreshCw
    }

];

export function getToolsByCategory(category: string) {
    return allTools.filter(tool => tool.category === category);
}

export function getTool(slug: string) {
    return allTools.find(tool => tool.slug === slug);
}
