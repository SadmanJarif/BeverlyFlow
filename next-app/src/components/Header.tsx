'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    return (
        <>
            <header className={`header ${isScrolled ? 'scrolled' : ''} ${isMenuOpen ? 'menu-open' : ''}`}>
                <div className="header-inner">
                    <Link href="/" className="header-logo">
                        <Image src="/Logo.png" alt="Beverly Tools" width={150} height={44} priority style={{ width: 'auto', height: '44px' }} />
                    </Link>

                    <nav className="header-nav">
                        <Link href="/">Home</Link>
                        <Link href="/#all-tools">All Tools</Link>
                        <Link href="/#image-tools">Image Tools</Link>
                        <Link href="/#generators">Generators</Link>
                        <Link href="/#converters">Converters</Link>
                        <Link href="/#dev-tools">Developers</Link>
                        <Link href="/pages/about">About</Link>
                        <Link href="/pages/contact">Contact</Link>
                    </nav>

                    <button className="hamburger" onClick={toggleMenu} aria-label="Toggle menu">
                        <Menu className="hamburger-icon" size={24} />
                        <X className="close-icon" size={24} />
                    </button>
                </div>

                <div className="mobile-nav">
                    <Link href="/" onClick={toggleMenu}>Home</Link>
                    <Link href="/#all-tools" onClick={toggleMenu}>All Tools</Link>
                    <Link href="/#image-tools" onClick={toggleMenu}>Image Tools</Link>
                    <Link href="/#generators" onClick={toggleMenu}>Generators</Link>
                    <Link href="/#converters" onClick={toggleMenu}>Converters</Link>
                    <Link href="/#dev-tools" onClick={toggleMenu}>Developers</Link>
                    <Link href="/pages/about" onClick={toggleMenu}>About</Link>
                    <Link href="/pages/contact" onClick={toggleMenu}>Contact</Link>
                </div>
            </header>

            <div
                className={`mobile-nav-overlay ${isMenuOpen ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
            />
        </>
    );
};

export default Header;
