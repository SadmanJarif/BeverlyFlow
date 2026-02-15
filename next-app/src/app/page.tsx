'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { allTools, categories, Tool } from '@/lib/tools';

export default function Home() {
  const [query, setQuery] = useState("");

  const getToolsByCategory = (slug: string) => {
    return allTools.filter(t => t.category === slug).slice(0, 6);
  };

  const searchResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return allTools.filter((tool) => {
      const categoryName = categories.find((c) => c.slug === tool.category)?.name ?? "";
      return (
        tool.name.toLowerCase().includes(trimmed) ||
        tool.description.toLowerCase().includes(trimmed) ||
        categoryName.toLowerCase().includes(trimmed)
      );
    }).slice(0, 8);
  }, [query]);

  const renderToolCard = (tool: Tool) => (
    <Link href={`/tools/${tool.category}/${tool.slug}`} key={tool.slug} className="tool-card">
      <div className="tool-card-icon">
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
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search for a tool..."
              autoComplete="off"
            />
            <div className={`search-results ${searchResults.length ? "active" : ""}`}>
              {searchResults.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.category}/${tool.slug}`}
                  className="search-result-item"
                >
                  <span>{tool.name}</span>
                  <span className="tool-cat">
                    {categories.find((c) => c.slug === tool.category)?.name ?? tool.category}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="ad-placeholder">Advertisement Area</div>
      </div>

      <section className="section" id="all-tools">
        <div className="container">
          <div className="section-header">
            <h2>Browse by Category</h2>
            <p>Find the perfect tool faster with curated categories.</p>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <Link key={category.slug} href={`/tools/${category.slug}`} className="category-card">
                <div className="category-card-icon">
                  <category.icon size={22} />
                </div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="generators">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>⚡ Generator Tools</h2>
              <p>Generate legal pages, disclaimers, privacy policies, and other website content instantly.</p>
            </div>
            <div className="section-actions">
              <Link href="/tools/generators" className="btn btn-outline btn-sm">View All →</Link>
            </div>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('generators').map(renderToolCard)}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="image-tools">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>🖼️ Image Tools</h2>
              <p>Compress, convert, resize and transform images quickly and for free.</p>
            </div>
            <div className="section-actions">
              <Link href="/tools/image-tools" className="btn btn-outline btn-sm">View All →</Link>
            </div>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('image-tools').map(renderToolCard)}
          </div>
        </div>
      </section>

      <section className="section" id="text-tools">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>📝 Text Tools</h2>
              <p>Count words, format text, encode/decode strings, and more.</p>
            </div>
            <div className="section-actions">
              <Link href="/tools/text-tools" className="btn btn-outline btn-sm">View All →</Link>
            </div>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('text-tools').map(renderToolCard)}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="calculators">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>🧮 Calculator Tools</h2>
              <p>BMI, loans, tips, percentages, and every calculator you need.</p>
            </div>
            <div className="section-actions">
              <Link href="/tools/calculators" className="btn btn-outline btn-sm">View All →</Link>
            </div>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('calculators').map(renderToolCard)}
          </div>
        </div>
      </section>

      <div className="container">
        <div className="ad-placeholder">Advertisement Area</div>
      </div>

      <section className="section" id="dev-tools">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>💻 Developer Tools</h2>
              <p>UUID, passwords, colors, regex, JWT, and more for developers.</p>
            </div>
            <div className="section-actions">
              <Link href="/tools/dev-tools" className="btn btn-outline btn-sm">View All →</Link>
            </div>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('dev-tools').map(renderToolCard)}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="converters">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>🔄 Converters</h2>
              <p>Convert units, numbers, colors, and formats easily.</p>
            </div>
            <div className="section-actions">
              <Link href="/tools/converters" className="btn btn-outline btn-sm">View All →</Link>
            </div>
          </div>
          <div className="tools-grid">
            {getToolsByCategory('converters').map(renderToolCard)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Why Beverly Tools?</h2>
            <p>Everything you need to work smarter, all in one place.</p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">🆓</div>
              <h3>100% Free</h3>
              <p>Every tool is completely free to use. No hidden charges, no premium tiers, no credit card required. Ever.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>No Signup Required</h3>
              <p>Start using any tool instantly. No account creation, no email verification, no personal information needed.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">♾️</div>
              <h3>No Usage Limits</h3>
              <p>Use our tools as many times as you want. There are no daily limits, no quotas, and no restrictions.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Lightning Fast</h3>
              <p>All tools run directly in your browser. No file uploads to servers, no waiting. Instant results every time.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Privacy First</h3>
              <p>Your data never leaves your browser. We {"don't"} store, track, or share any of the content you process.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔄</div>
              <h3>Regular Updates</h3>
              <p>We continuously add new tools and improve existing ones based on user feedback and latest trends.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p>Explore 100+ free tools designed to make your work easier and more productive.</p>
          <Link href="/#all-tools" className="btn btn-primary btn-lg">Browse All Tools →</Link>
        </div>
      </section>
    </main>
  );
}
