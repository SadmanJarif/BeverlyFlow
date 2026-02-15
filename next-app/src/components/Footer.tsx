import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="container footer-inner">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="footer-logo">
                            <Image src="/logo-light.png" alt="Beverly Tools" width={150} height={44} />
                        </div>
                        <p>
                            Beverly Tools offers 100% free online tools for everyday tasks. No signup required, no usage limits. From text tools to calculators, image converters and more – everything you need in one place.
                        </p>
                    </div>

                    <div className="footer-col">
                        <h4 className="footer-title">Tools</h4>
                        <div className="footer-links">
                            <Link href="/#generators">Generators</Link>
                            <Link href="/#image-tools">Image Tools</Link>
                            <Link href="/#text-tools">Text Tools</Link>
                            <Link href="/#calculators">Calculators</Link>
                            <Link href="/#dev-tools">Developer Tools</Link>
                            <Link href="/#converters">Converters</Link>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h4 className="footer-title">Company</h4>
                        <div className="footer-links">
                            <Link href="/pages/about">About Us</Link>
                            <Link href="/pages/contact">Contact Us</Link>
                            <Link href="/pages/blog">Blog</Link>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h4 className="footer-title">Legal</h4>
                        <div className="footer-links">
                            <Link href="/pages/privacy-policy">Privacy Policy</Link>
                            <Link href="/pages/terms">Terms & Conditions</Link>
                            <Link href="/pages/cookie-policy">Cookie Policy</Link>
                            <Link href="/pages/dmca">DMCA Policy</Link>
                            <Link href="/pages/disclaimer">Disclaimer</Link>
                            <Link href="/pages/affiliate-disclosure">Affiliate Disclosure</Link>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <span>© {currentYear} Beverly Tools. All rights reserved.</span>
                    <div className="footer-bottom-links">
                        <Link href="/pages/privacy-policy">Privacy</Link>
                        <Link href="/pages/terms">Terms</Link>
                        <Link href="/pages/cookie-policy">Cookies</Link>
                        <Link href="/pages/dmca">DMCA</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
