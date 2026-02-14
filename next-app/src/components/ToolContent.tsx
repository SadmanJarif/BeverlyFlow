import { Tool } from "@/lib/tools";

export function ToolContent({ tool }: { tool: Tool }) {
    return (
        <article className="prose prose-lg dark:prose-invert max-w-none mt-12">
            <h2>What is the {tool.name}?</h2>
            <p>
                In today&apos;s digital landscape, having access to reliable, fast, and free online tools is essential for professionals, students, and everyday users alike.
                Whether you are a web developer, content creator, marketer, or simply someone who needs to get things done quickly, the right tool can save you hours of manual work.
                Our free <strong>{tool.name}</strong> is designed to handle {tool.description.toLowerCase()} with precision and speed, all within your browser.
                No downloads, no installations, no account creation — just visit the page and start using it immediately.
            </p>

            <h2>Why You Need a {tool.name}</h2>
            <p>
                The {tool.name} from Beverly Tools is a browser-based utility that allows you to {tool.description.toLowerCase()} instantly.
                Unlike desktop software that requires installation and often costs money, our tool runs entirely in your web browser.
                This means it works on any device — Windows, Mac, Linux, Chromebook, tablets, and even smartphones.
                Your data never leaves your device, ensuring complete privacy and security.
                The tool processes everything locally using JavaScript, so there is no server-side processing, no data storage, and no risk of your information being compromised.
            </p>

            <h2>How to Use {tool.name}</h2>
            <p>Using our free {tool.name.toLowerCase()} is simple and straightforward. Follow these steps to get started:</p>
            <ol>
                <li><strong>Navigate to the tool page</strong> — You are already here! Scroll up to find the {tool.name} interface.</li>
                <li><strong>Enter your input</strong> — Depending on the tool, this could be text, numbers, a file upload, or specific parameters. Follow the labels and placeholders for guidance.</li>
                <li><strong>Click the process button</strong> — The tool will instantly process your input and display the results.</li>
                <li><strong>Review the output</strong> — Check the results to make sure they meet your expectations.</li>
                <li><strong>Copy or download</strong> — Use the copy button to grab the results, or download them if applicable.</li>
            </ol>

            <h2>Key Benefits</h2>
            <ul>
                <li><strong>100% free forever</strong> — No hidden charges, no premium tiers, no trial periods. This tool is completely free to use, now and always.</li>
                <li><strong>No signup required</strong> — Start using the tool immediately without creating an account or providing your email address.</li>
                <li><strong>Privacy first</strong> — All processing happens directly in your browser. We never upload, store, or transmit your data to any server.</li>
                <li><strong>Lightning fast</strong> — Results are generated instantly because everything is processed locally on your device.</li>
                <li><strong>Cross-platform compatibility</strong> — Works on desktop computers, laptops, tablets, and smartphones. Any modern web browser will work.</li>
            </ul>

            <h2>Frequently Asked Questions</h2>
            <div className="space-y-4">
                <details className="group">
                    <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                        <span>Is {tool.name} really free?</span>
                        <span className="transition group-open:rotate-180">
                            <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                        </span>
                    </summary>
                    <p className="text-gray-600 dark:text-gray-300 mt-3 group-open:animate-fadeIn">
                        Yes! {tool.name} is completely free to use with no limits, no signup, and no credit card required.
                    </p>
                </details>
                <details className="group">
                    <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                        <span>Is my data safe?</span>
                        <span className="transition group-open:rotate-180">
                            <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                        </span>
                    </summary>
                    <p className="text-gray-600 dark:text-gray-300 mt-3 group-open:animate-fadeIn">
                        Absolutely. All processing happens directly in your browser using JavaScript. Your data never leaves your device.
                    </p>
                </details>
                <details className="group">
                    <summary className="flex justify-between items-center font-medium cursor-pointer list-none">
                        <span>Does it work on mobile?</span>
                        <span className="transition group-open:rotate-180">
                            <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                        </span>
                    </summary>
                    <p className="text-gray-600 dark:text-gray-300 mt-3 group-open:animate-fadeIn">
                        Yes, {tool.name} is fully responsive and works great on smartphones and tablets.
                    </p>
                </details>
            </div>
        </article>
    );
}
