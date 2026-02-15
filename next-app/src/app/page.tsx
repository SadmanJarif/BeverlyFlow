'use client';

import React from 'react';
import Link from 'next/link';
import { allTools, categories, Tool } from '@/lib/tools';

export default function Home() {
  // Helper to get tools by category
  const getToolsByCategory = (slug: string) => {
    return allTools.filter(t => {
      // Map the category slug from tools.ts to the one used in static site if needed
      // Based on tools.ts content, categories are: 
      // 'text-tools', 'image-tools', 'generators', 'calculators', 'converters', 'dev-tools', 'energy-calculators'
      // In static site 'social-media-tools' and 'seo-tools' existed but are removed.
      return t.category === slug;
    }).slice(0, 6);
  };

  const renderToolCard = (tool: Tool) => (
    <Link href={`/tools/${tool.category}/${tool.slug}`} key={tool.slug} className="tool-card">
      <div className="tool-card-icon">
        {/* Check if icon is component or string/emoji */}
        {typeof tool.icon === 'string' ? tool.icon : <tool.icon size={24} />}
      </div>
      <h3>{tool.name}</h3>
      <p>{tool.description}</p>
      <div className="card-footer">
        <span className={`category-badge badge-${tool.category}`}>
          {categories.find(c => c.slug === tool.category)?.name || tool.category}
        </span>
        <span className="use-tool">Use Tool →</span>
      </div>
    </Link>
  );

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-grid-bg"></div>
        <div className="container hero-content">
          <h1>
            <span className="hero-title-white">FREE TOOLS FOR</span>
            <span className="rotating-text">
              <span>PROFESSIONALS</span>
              <span>EVERY SKILLSET</span>
              <span>EVERYDAY TASKS</span>
            </span>
          </h1>
          <p className="subtitle">
            Access over 100+ powerful tools designed to make your day-to-day work faster and easier.
            We promise to keep it free forever. We hope that you find it useful.
          </p>
          <div className="hero-badges">
            <div className="feature-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="#4ade80" strokeWidth="2" />
                <path d="M6 10L9 13L14 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>No credit cards required</span>
            </div>
            <div className="feature-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="#4ade80" strokeWidth="2" />
                <path d="M6 10L9 13L14 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>No usage limits</span>
            </div>
            <div className="feature-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="#4ade80" strokeWidth="2" />
                <path d="M6 10L9 13L14 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>No sign ups</span>
            </div>
          </div>

          <div className="hero-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </svg>
            <input type="text" id="heroSearch" placeholder="Search for a tool..." autoComplete="off" />
            <div className="search-results" id="heroSearchResults"></div>
          </div>
        </div>
      </section>

      {/* Ad Placement */}
      <div className="container">
        <div className="ad-placeholder">Advertisement Area</div>
      </div>

      {/* Generator Tools */}
      <section className="section" id="generators">
        <div className="container">
          <div className="header-inner" style={{ marginBottom: '40px', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '10px' }}>⚡ Generator Tools</h2>
              <p style={{ color: '#6b7280' }}>Generate legal pages, disclaimers, privacy policies, and other website content instantly.</p>
            </div>
            <Link href="/tools/generators" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('generators').map(renderToolCard)}
          </div>
        </div>
      </section>

      {/* Image Tools */}
      <section className="section section-alt" id="image-tools">
        <div className="container">
          <div className="header-inner" style={{ marginBottom: '40px', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '10px' }}>🖼️ Image Tools</h2>
              <p style={{ color: '#6b7280' }}>Compress, convert, resize and transform images quickly and for free.</p>
            </div>
            <Link href="/tools/image-tools" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('image-tools').map(renderToolCard)}
          </div>
        </div>
      </section>

      {/* Text Tools */}
      <section className="section" id="text-tools">
        <div className="container">
          <div className="header-inner" style={{ marginBottom: '40px', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '10px' }}>📝 Text Tools</h2>
              <p style={{ color: '#6b7280' }}>Count words, format text, encode/decode strings, and more.</p>
            </div>
            <Link href="/tools/text-tools" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('text-tools').map(renderToolCard)}
          </div>
        </div>
      </section>

      {/* Calculator Tools */}
      <section className="section section-alt" id="calculators">
        <div className="container">
          <div className="header-inner" style={{ marginBottom: '40px', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '10px' }}>🧮 Calculator Tools</h2>
              <p style={{ color: '#6b7280' }}>BMI, loans, tips, percentages, and every calculator you need.</p>
            </div>
            <Link href="/tools/calculators" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('calculators').map(renderToolCard)}
          </div>
        </div>
      </section>

      {/* Ad Placement */}
      <div className="container">
        <div className="ad-placeholder">Advertisement Area</div>
      </div>

      {/* Developer Tools */}
      <section className="section" id="dev-tools">
        <div className="container">
          <div className="header-inner" style={{ marginBottom: '40px', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '10px' }}>💻 Developer Tools</h2>
              <p style={{ color: '#6b7280' }}>UUID, passwords, colors, regex, JWT, and more for developers.</p>
            </div>
            <Link href="/tools/dev-tools" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('dev-tools').map(renderToolCard)}
          </div>
        </div>
      </section>

      {/* Converter Tools */}
      <section className="section section-alt" id="converters">
        <div className="container">
          <div className="header-inner" style={{ marginBottom: '40px', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '10px' }}>🔄 Converters</h2>
              <p style={{ color: '#6b7280' }}>Convert units, numbers, colors, and formats easily.</p>
            </div>
            <Link href="/tools/converters" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('converters').map(renderToolCard)}
          </div>
        </div>
      </section>

      {/* Why Beverly Tools Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Why Beverly Tools?</h2>
            <p>Everything you need to work smarter, all in one place.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
            <div className="tool-card" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>🆓</div>
              <h3>100% Free</h3>
              <p>Every tool is completely free to use. No hidden charges, no premium tiers, no credit card required. Ever.</p>
            </div>
            <div className="tool-card" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>🔒</div>
              <h3>No Signup Required</h3>
              <p>Start using any tool instantly. No account creation, no email verification, no personal information needed.</p>
            </div>
            <div className="tool-card" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>♾️</div>
              <h3>No Usage Limits</h3>
              <p>Use our tools as many times as you want. There are no daily limits, no quotas, and no restrictions.</p>
            </div>
            <div className="tool-card" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>⚡</div>
              <h3>Lightning Fast</h3>
              <p>All tools run directly in your browser. No file uploads to servers, no waiting. Instant results every time.</p>
            </div>
            <div className="tool-card" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>🛡️</div>
              <h3>Privacy First</h3>
              <p>Your data never leaves your browser. We don't store, track, or share any of the content you process.</p>
            </div>
            <div className="tool-card" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>🔄</div>
              <h3>Regular Updates</h3>
              <p>We continuously add new tools and improve existing ones based on user feedback and latest trends.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section" style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '20px', color: 'white' }}>Ready to Get Started?</h2>
          <p style={{ fontSize: '18px', maxWidth: '600px', margin: '0 auto 30px', opacity: '0.9' }}>
            Explore 100+ free tools designed to make your work easier and more productive.
          </p>
          <Link href="/#all-tools" className="btn btn-primary btn-lg" style={{ background: 'white', color: '#4f46e5' }}>Browse All Tools →</Link>
        </div>
      </section>
    </main>
  );
}
