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
    image?: string;
    longDescription?: string;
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
        subcategories: ['dev-tools', 'generators']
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
        image: "/images/tools/placeholder.svg",
        longDescription: "Convert your PNG images to high-quality JPG format instantly. PNG files are great for transparency but can be large in file size. JPG format significantly reduces file size while maintaining excellent visual quality, making it ideal for photographs and web use. Our tool ensures fast conversion without uploading your files to any server—everything happens directly in your browser for maximum privacy and speed. Perfect for reducing page load times and meeting Google's Core Web Vitals requirements.",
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
        description: "Convert PNG images to modern WebP format for better compression.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "jpg-to-webp",
        name: "JPG to WebP Converter",
        description: "Convert JPG images to WebP format for improved quality and smaller file sizes.",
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
        description: "Resize images to specific dimensions with aspect ratio control.",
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
        description: "Flip or mirror your images horizontally or vertically.",
        category: "image-tools",
        type: "converter",
        icon: ImageIcon
    },
    {
        slug: "image-watermark",
        name: "Image Watermark",
        description: "Add text watermarks to protect your images.",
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
        description: "Convert images to Base64 encoded strings.",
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
        category: "digital",
        type: "generator",
        icon: ImageIcon
    },
    {
        slug: "privacy-policy-generator",
        name: "Privacy Policy Generator",
        description: "Create a comprehensive privacy policy for your website.",
        image: "/images/tools/placeholder.svg",
        longDescription: "Generate a comprehensive, legally compliant Privacy Policy for your website or app. With privacy regulations like GDPR, CCPA, and CalOPPA becoming stricter, it's essential to inform your users about how you collect, use, and protect their data. Our free Privacy Policy Generator guides you through a simple questionnaire to customize the policy for your specific needs—covering data collection, cookies, third-party services (like Google Analytics and AdSense), and user rights. Protect your business and build trust with your users by having a transparent privacy policy today.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "terms-and-conditions-generator",
        name: "Terms and Conditions Generator",
        description: "Create comprehensive terms and conditions.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "disclaimer-generator",
        name: "Disclaimer Generator",
        description: "Generate a legal disclaimer for your website.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "cookie-policy-generator",
        name: "Cookie Policy Generator",
        description: "Generate a GDPR-compliant cookie policy.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "contact-page-generator",
        name: "Contact Us Page Generator",
        description: "Create a complete contact us page.",
        image: "/images/tools/placeholder.svg",
        longDescription: "Create a professional, responsive 'Contact Us' page for your website in seconds. Our free generator lets you customize every detail—from business information and social media links to color schemes and map integration. Whether you run a small business, a portfolio site, or a large enterprise, having a clear and accessible contact page is crucial for building trust with your audience. This tool outputs clean, semantic HTML and CSS code that you can copy and paste directly into your project. Features include real-time preview, mobile-friendly design, and ensuring your contact details are presented clearly.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "about-us-page-generator",
        name: "About Us Page Generator",
        description: "Build a professional about us page.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "dmca-policy-generator",
        name: "DMCA Policy Generator",
        description: "Create a DMCA policy page.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "affiliate-disclosure-generator",
        name: "Affiliate Disclosure Generator",
        description: "Generate an FTC-compliant affiliate disclosure.",
        category: "generators",
        type: "generator",
        icon: Type
    },
    {
        slug: "uuid-generator",
        name: "UUID Generator",
        description: "Generate random UUIDs (v4).",
        longDescription: "Generate random UUIDs (Universally Unique Identifiers) version 4 instantly. Essential for developers needing unique keys for databases, testing, or API development. Our tool generates cryptographically secure UUIDs directly in your browser, ensuring no data is ever sent to a server.",
        category: "dev-tools",
        type: "generator",
        icon: Type
    },
    {
        slug: "lorem-ipsum-generator",
        name: "Lorem Ipsum Generator",
        description: "Generate placeholder text for designs.",
        longDescription: "Generate Lorem Ipsum placeholder text for your design mockups and prototypes. Customize the number of paragraphs, words, or sentences to fit your layout perfectly. Copy the generated text with a single click.",
        category: "dev-tools",
        type: "generator",
        icon: Type
    },
    {
        slug: "json-formatter",
        name: "JSON Formatter",
        description: "Format and validate JSON data.",
        longDescription: "Format, validate, and beautify your JSON data. Paste minified or ugly JSON, and our tool will automatically indent and structure it for readability. It also checks for syntax errors, making it a must-have for debugging APIs and configuration files.",
        category: "dev-tools",
        type: "web",
        icon: Type
    }
];

export function getToolsByCategory(category: string) {
    return allTools.filter(tool => tool.category === category);
}

export function getTool(slug: string) {
    return allTools.find(tool => tool.slug === slug);
}
