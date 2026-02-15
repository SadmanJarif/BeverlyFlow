const fs = require('fs');
const path = require('path');

const BASE = 'https://beverlytools.xyz';
const TOOLS_DIR = path.join(__dirname, 'tools');
const PAGES_DIR = path.join(__dirname, 'pages');

const urls = [];
const today = new Date().toISOString().split('T')[0];

/** Escape URL for XML so Google can fetch (no raw &, <, >, ", ') */
function escapeLoc(url) {
    return url
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function addUrl(loc, priority = '0.8', changefreq = 'weekly') {
    urls.push(`  <url>
    <loc>${escapeLoc(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
}

// 1. Homepage
addUrl(BASE + '/', '1.0', 'daily');

// 2. All Tools index
addUrl(BASE + '/tools/index.html', '0.95', 'weekly');

// 3. Static Pages
const staticPages = ['about', 'contact', 'privacy-policy', 'terms', 'cookie-policy', 'dmca', 'disclaimer', 'affiliate-disclosure', 'blog'];
staticPages.forEach(p => {
    // Check if file exists to be safe
    if (fs.existsSync(path.join(PAGES_DIR, p + '.html'))) {
        addUrl(BASE + '/pages/' + p + '.html', '0.9');
    }
});

// 4. Tool Categories
const categories = ['generators', 'image-tools', 'text-tools', 'calculators', 'dev-tools', 'converters', 'energy-calculators'];

categories.forEach(c => {
    const catDir = path.join(TOOLS_DIR, c);
    if (fs.existsSync(catDir)) {
        // Category Index
        addUrl(BASE + '/tools/' + c + '/index.html', '0.9');

        // Tools in Category
        try {
            const files = fs.readdirSync(catDir);
            files.filter(f => f.endsWith('.html') && f !== 'index.html').forEach(f => {
                addUrl(BASE + '/tools/' + c + '/' + f, '0.8');
            });
        } catch (err) {
            console.error(`Error reading directory ${catDir}:`, err);
        }
    }
});

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
urls.join('\n') + '\n' +
'</urlset>';

const outputPath = path.join(__dirname, 'sitemap.xml');
fs.writeFileSync(outputPath, xml, { encoding: 'utf8' });

console.log(`Sitemap generated at ${outputPath}`);
console.log(`Total URLs: ${urls.length}`);
