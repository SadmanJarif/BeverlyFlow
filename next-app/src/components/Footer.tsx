import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer" style={{ background: '#0f172a', color: 'white', padding: '60px 0 30px' }}>
            <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', marginBottom: '40px' }}>
                    <div className="footer-brand">
                        <div className="footer-logo" style={{ marginBottom: '20px' }}>
                            <Image src="/logo-light.png" alt="Beverly Tools" width={150} height={44} style={{ height: '44px', width: 'auto' }} />
                        </div>
                        <p style={{ color: '#94a3b8', lineHeight: '1.6', fontSize: '14px' }}>
                            Beverly Tools offers 100% free online tools for everyday tasks. No signup required, no usage limits. From text tools to calculators, image converters and more – everything you need in one place.
                        </p>
                    </div>

                    <div className="footer-col">
                        <h4 style={{ color: 'white', fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>Tools</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <Link href="/#generators" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Generators</Link>
                            <Link href="/#image-tools" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Image Tools</Link>
                            <Link href="/#text-tools" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Text Tools</Link>
                            <Link href="/#calculators" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Calculators</Link>
                            <Link href="/#dev-tools" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Developer Tools</Link>
                            <Link href="/#converters" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Converters</Link>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h4 style={{ color: 'white', fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>Company</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <Link href="/pages/about" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>About Us</Link>
                            <Link href="/pages/contact" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Contact Us</Link>
                            <Link href="/pages/blog" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Blog</Link>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h4 style={{ color: 'white', fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>Legal</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <Link href="/pages/privacy-policy" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Privacy Policy</Link>
                            <Link href="/pages/terms" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Terms & Conditions</Link>
                            <Link href="/pages/cookie-policy" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Cookie Policy</Link>
                            <Link href="/pages/dmca" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>DMCA Policy</Link>
                            <Link href="/pages/disclaimer" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Disclaimer</Link>
                            <Link href="/pages/affiliate-disclosure" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Affiliate Disclosure</Link>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom" style={{ borderTop: '1px solid #1e293b', paddingTop: '30px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
                    <span style={{ color: '#64748b', fontSize: '14px' }}>© {currentYear} Beverly Tools. All rights reserved.</span>
                    <div className="footer-bottom-links" style={{ display: 'flex', gap: '20px' }}>
                        <Link href="/pages/privacy-policy" style={{ color: '#64748b', fontSize: '14px', textDecoration: 'none' }}>Privacy</Link>
                        <Link href="/pages/terms" style={{ color: '#64748b', fontSize: '14px', textDecoration: 'none' }}>Terms</Link>
                        <Link href="/pages/cookie-policy" style={{ color: '#64748b', fontSize: '14px', textDecoration: 'none' }}>Cookies</Link>
                        <Link href="/pages/dmca" style={{ color: '#64748b', fontSize: '14px', textDecoration: 'none' }}>DMCA</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
