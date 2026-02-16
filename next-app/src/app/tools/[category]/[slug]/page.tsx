import { allTools, getTool } from "@/lib/tools";
import { notFound } from "next/navigation";
import { ToolContent } from "@/components/ToolContent";
import { Metadata } from "next";
import Link from "next/link";

// Tool Imports
import { ImageConverter } from "@/components/tools/ImageConverter";
import { RoofingCalculator } from "@/components/tools/calculators/RoofingCalculator";
import { BMICalculator } from "@/components/tools/calculators/BMICalculator";
import { ConcreteCalculator } from "@/components/tools/calculators/ConcreteCalculator";
import { LoanCalculator } from "@/components/tools/calculators/LoanCalculator";
import { ContactPageGenerator } from "@/components/tools/generators/ContactPageGenerator";
import { PrivacyPolicyGenerator } from "@/components/tools/generators/PrivacyPolicyGenerator";
import { TermsAndConditionsGenerator } from "@/components/tools/generators/TermsAndConditionsGenerator";
import { DisclaimerGenerator } from "@/components/tools/generators/DisclaimerGenerator";
import { CookiePolicyGenerator } from "@/components/tools/generators/CookiePolicyGenerator";
import { DmcaPolicyGenerator } from "@/components/tools/generators/DmcaPolicyGenerator";
import { AffiliateDisclosureGenerator } from "@/components/tools/generators/AffiliateDisclosureGenerator";
import { AboutUsPageGenerator } from "@/components/tools/generators/AboutUsPageGenerator";
import { QrCodeGenerator } from "@/components/tools/generators/QrCodeGenerator";
import { UuidGenerator } from "@/components/tools/dev/UuidGenerator";
import { LoremIpsumGenerator } from "@/components/tools/dev/LoremIpsumGenerator";
import { JsonFormatter } from "@/components/tools/dev/JsonFormatter";
import { WordCounter } from "@/components/tools/text/WordCounter";
import { CaseConverter } from "@/components/tools/text/CaseConverter";

import { UnitConverter } from "@/components/tools/converters/UnitConverter";
import { ColorConverter } from "@/components/tools/converters/ColorConverter";

export async function generateStaticParams() {
    return allTools.map((tool) => ({
        category: tool.category,
        slug: tool.slug,
    }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const tool = getTool(slug);

    if (!tool) {
        return {
            title: "Tool Not Found",
        };
    }

    return {
        title: `${tool.name} - BeverlyFlow Tools`,
        description: tool.description,
    };
}

export default async function ToolPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
    const { category, slug } = await params;
    const tool = getTool(slug);

    if (!tool || tool.category !== category) {
        notFound();
    }

    // Helper to render the correct tool component
    const renderTool = () => {
        switch (tool.slug) {
            // Image Tools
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

            // Calculators
            case 'roofing-calculator':
                return <RoofingCalculator />;
            case 'bmi-calculator':
                return <BMICalculator />;
            case 'concrete-calculator':
                return <ConcreteCalculator />;
            case 'loan-calculator':
                return <LoanCalculator />;

            // Generators
            case 'contact-page-generator':
                return <ContactPageGenerator />;
            case 'privacy-policy-generator':
                return <PrivacyPolicyGenerator />;
            case 'terms-and-conditions-generator':
                return <TermsAndConditionsGenerator />;
            case 'disclaimer-generator':
                return <DisclaimerGenerator />;
            case 'cookie-policy-generator':
                return <CookiePolicyGenerator />;
            case 'dmca-policy-generator':
                return <DmcaPolicyGenerator />;
            case 'affiliate-disclosure-generator':
                return <AffiliateDisclosureGenerator />;
            case 'about-us-page-generator':
                return <AboutUsPageGenerator />;
            case 'qr-code-generator':
                return <QrCodeGenerator />;

            // Dev Tools
            case 'uuid-generator':
                return <UuidGenerator />;
            case 'lorem-ipsum-generator':
                return <LoremIpsumGenerator />;
            case 'json-formatter':
                return <JsonFormatter />;

            // Text Tools
            case 'word-counter':
                return <WordCounter />;
            case 'case-converter':
                return <CaseConverter />;

            // Converters
            case 'unit-converter':
                return <UnitConverter />;
            case 'color-converter':
                return <ColorConverter />;

            // Fallbacks for tools not yet implemented or using generic components
            case 'image-compressor':
            case 'image-resizer':
            case 'image-rotator':
            case 'image-flipper':
            case 'image-watermark':
            case 'image-cropper':
            case 'image-to-base64':
            case 'image-color-extractor':
            case 'favicon-generator':
                //For now, resort to default tool content
                return <ToolContent tool={tool} />;

            default:
                return <ToolContent tool={tool} />;
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <Link
                        href={`/tools/${category}`}
                        className="text-sm text-gray-500 hover:text-indigo-600 mb-4 inline-block"
                    >
                        ← Back to {tool.category}
                    </Link>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                            <tool.icon className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                                {tool.name}
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400 mt-1">
                                {tool.description}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 rounded-3xl p-1 md:p-8 shadow-sm border border-gray-100 dark:border-zinc-800">
                    {renderTool()}
                </div>
            </div>
        </div>
    );
}
