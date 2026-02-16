import { Tool } from "@/lib/tools";
import NextImage from "next/image";

export function ToolContent({ tool }: { tool: Tool }) {
    switch (tool.type) {
        case 'calculator':
            return <CalculatorTemplate tool={tool} />;
        case 'converter':
            return <ConverterTemplate tool={tool} />;
        case 'generator':
            return <GeneratorTemplate tool={tool} />;
        default:
            return <DefaultTemplate tool={tool} />;
    }
}

function CalculatorTemplate({ tool }: { tool: Tool }) {
    return (
        <article className="prose prose-lg dark:prose-invert max-w-none mt-12">
            <h2>What is the {tool.name}?</h2>
            <p>
                The <strong>{tool.name}</strong> is a specialized utility designed to help you {tool.description.toLowerCase()} quickly and accurately.
                Whether for professional projects, academic studies, or personal use, obtaining precise calculations is crucial.
                Our tool eliminates the need for manual formulas and reduces the risk of human error.
            </p>

            <h2>How to Calculate</h2>
            <p>
                Using this calculator is simple:
            </p>
            <ol>
                <li>Input the required values into the fields above.</li>
                <li>Check your units (if applicable) to ensure accuracy.</li>
                <li>Click the &quot;Calculate&quot; button to see the results instantly.</li>
            </ol>
            <p>
                The tool uses standard industry formulas to process your input and provide reliable data for your needs.
            </p>

            <h2>Accuracy & Reliability</h2>
            <p>
                Our {tool.name} is built with precision in mind. We use verified algorithms to ensure that every result is mathematically correct.
                However, for critical engineering or financial decisions, we always recommend double-checking with a professional.
            </p>

            <h2>Frequently Asked Questions</h2>
            <FAQ tool={tool} />
        </article>
    );
}

function ConverterTemplate({ tool }: { tool: Tool }) {
    return (
        <article className="prose prose-lg dark:prose-invert max-w-none mt-12">
            {tool.image && (
                <div className="mb-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800">
                    <NextImage src={tool.image} alt={`${tool.name} Preview`} width={1200} height={640} className="w-full h-auto object-cover max-h-[400px]" />
                </div>
            )}
            <h2>Convert {tool.name.replace(' Converter', '').replace(' to ', ' to ')} Instantly</h2>
            {tool.longDescription ? (
                <p className="lead">{tool.longDescription}</p>
            ) : (
                <p>
                    Need to transform files or units? The <strong>{tool.name}</strong> makes it effortless.
                    Instead of installing heavy software or registering for complex services, you can perform your conversion right here in the browser.
                </p>
            )}

            <h2>How to Use This Converter</h2>
            <ol>
                <li>Upload your file or enter the value you wish to convert.</li>
                <li>Select your desired output format or unit.</li>
                <li>Click &quot;Convert&quot; and download or copy the result immediately.</li>
            </ol>

            <h2>Why Use Our Online Converter?</h2>
            <ul>
                <li><strong>Speed:</strong> Get results in seconds.</li>
                <li><strong>Privacy:</strong> Files are processed locally where possible.</li>
                <li><strong>Quality:</strong> High-fidelity conversions without watermarks.</li>
            </ul>

            <h2>Frequently Asked Questions</h2>
            <FAQ tool={tool} />
        </article>
    );
}

function GeneratorTemplate({ tool }: { tool: Tool }) {
    return (
        <article className="prose prose-lg dark:prose-invert max-w-none mt-12">
            {tool.image && (
                <div className="mb-8 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800">
                    <NextImage src={tool.image} alt={`${tool.name} Preview`} width={1200} height={640} className="w-full h-auto object-cover max-h-[400px]" />
                </div>
            )}
            <h2>Generate {tool.name.replace(' Generator', '')} Online</h2>
            {tool.longDescription ? (
                <p className="lead">{tool.longDescription}</p>
            ) : (
                <p>
                    Create {tool.description.toLowerCase()} with our free <strong>{tool.name}</strong>.
                    Whether you need random data, secure passwords, or structured code, this tool delivers custom results tailored to your specifications.
                </p>
            )}

            <h2>Customization Options</h2>
            <p>
                Our generator allows you to tweak various settings to get exactly what you need.
                Adjust output length, complexity, formatting, and more using the controls provided above.
            </p>

            <h2>How It Works</h2>
            <ol>
                <li>Configure your desired settings.</li>
                <li>Click &quot;Generate&quot; to create your output.</li>
                <li>Copy the result to your clipboard or download it.</li>
            </ol>

            <h2>Frequently Asked Questions</h2>
            <FAQ tool={tool} />
        </article>
    );
}

function DefaultTemplate({ tool }: { tool: Tool }) {
    return (
        <article className="prose prose-lg dark:prose-invert max-w-none mt-12">
            <h2>About {tool.name}</h2>
            <p>
                The {tool.name} is a powerful online utility that allows you to {tool.description.toLowerCase()}.
                It is designed for speed, ease of use, and privacy.
            </p>

            <h2>Features</h2>
            <ul>
                <li>Free to use</li>
                <li>No signup required</li>
                <li>Works on all devices</li>
            </ul>

            <h2>Frequently Asked Questions</h2>
            <FAQ tool={tool} />
        </article>
    );
}

function FAQ({ tool }: { tool: Tool }) {
    return (
        <div className="space-y-4">
            <details className="group">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                    <span>Is this {tool.name} free?</span>
                    <span className="transition group-open:rotate-180">
                        <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                    </span>
                </summary>
                <p className="text-gray-600 dark:text-gray-300 mt-3 group-open:animate-fadeIn">
                    Yes, it is 100% free with no usage limits.
                </p>
            </details>
            <details className="group">
                <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                    <span>Is my data private?</span>
                    <span className="transition group-open:rotate-180">
                        <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                    </span>
                </summary>
                <p className="text-gray-600 dark:text-gray-300 mt-3 group-open:animate-fadeIn">
                    Yes. We prioritize client-side processing to ensure your data stays on your device.
                </p>
            </details>
        </div>
    );
}
