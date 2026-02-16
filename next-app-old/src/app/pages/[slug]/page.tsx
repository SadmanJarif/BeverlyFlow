import React from 'react';
import { notFound } from 'next/navigation';

type Params = Promise<{ slug: string }>;

const pageContent: Record<string, { title: string; content: React.ReactNode }> = {
    'about': {
        title: 'About Us',
        content: (
            <>
                <p>Welcome to Beverly Tools, your number one source for all things web tools. We&apos;re dedicated to providing you the very best of online utilities, with an emphasis on speed, privacy, and ease of use.</p>
                <p>Founded in 2024, Beverly Tools has come a long way from its beginnings. When we first started out, our passion for &quot;tools for everyone&quot; drove us to start our own business.</p>
                <p>We hope you enjoy our products as much as we enjoy offering them to you. If you have any questions or comments, please don&apos;t hesitate to contact us.</p>
            </>
        )
    },
    'contact': {
        title: 'Contact Us',
        content: (
            <>
                <p>If you have any questions, suggestions, or just want to say hi, feel free to reach out to us.</p>
                <div className="mt-6 p-6 bg-gray-50 rounded-lg">
                    <h3 className="text-lg font-semibold mb-2">Email Us</h3>
                    <p className="text-gray-600">contact@beverlytools.xyz</p>
                </div>
            </>
        )
    },
    'privacy-policy': {
        title: 'Privacy Policy',
        content: <p>Your privacy is important to us. It is Beverly Tools&apos; policy to respect your privacy regarding any information we may collect from you across our website, https://beverlytools.xyz, and other sites we own and operate.</p>
    },
    'terms': {
        title: 'Terms of Service',
        content: <p>By accessing the website at https://beverlytools.xyz, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws.</p>
    },
    'cookie-policy': {
        title: 'Cookie Policy',
        content: <p>We use cookies to help improve your experience of https://beverlytools.xyz. This cookie policy is part of Beverly Tools&apos; privacy policy, and covers the use of cookies between your device and our site.</p>
    },
    'dmca': {
        title: 'DMCA Policy',
        content: <p>We respect the intellectual property rights of others. It is our policy to respond to any claim that Content posted on the Service infringes the copyright or other intellectual property infringement of any person.</p>
    },
    'affiliate-disclosure': {
        title: 'Affiliate Disclosure',
        content: <p>Some of the links on this website are affiliate links, which means that we may earn a commission if you click on the link or make a purchase using the link. When you make a purchase, the price you pay will be the same whether you use the affiliate link or go directly to the vendor&apos;s website using a non-affiliate link.</p>
    },
    'disclaimer': {
        title: 'Disclaimer',
        content: <p>The information provided by Beverly Tools (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) on https://beverlytools.xyz (the &quot;Site&quot;) is for general informational purposes only. All information on the Site is provided in good faith, however we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the Site.</p>
    },
    'blog': {
        title: 'Blog',
        content: <p>Welcome to our blog! Check back soon for updates, tutorials, and news about our latest tools and features.</p>
    }
};

export async function generateMetadata(props: { params: Params }) {
    const params = await props.params;
    const page = pageContent[params.slug];

    if (!page) {
        return {
            title: 'Page Not Found - Beverly Tools',
            description: 'The page you are looking for does not exist.'
        };
    }

    return {
        title: `${page.title} - Beverly Tools`,
        description: `Read our ${page.title} to learn more about Beverly Tools.`
    };
}

export default async function Page(props: { params: Params }) {
    const params = await props.params;
    const page = pageContent[params.slug];

    if (!page) {
        notFound();
    }

    return (
        <div className="container py-12 md:py-20 max-w-4xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold mb-8 text-gray-900">{page.title}</h1>
            <div className="prose prose-lg max-w-none text-gray-600">
                {page.content}
            </div>
        </div>
    );
}
