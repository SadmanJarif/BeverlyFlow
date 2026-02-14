const fs = require('fs');
const BASE = 'https://beverlyflow.com';
const urls = [BASE + '/'];
const pages = ['about', 'contact', 'privacy-policy', 'terms', 'cookie-policy', 'dmca', 'disclaimer', 'affiliate-disclosure', 'blog'];
pages.forEach(p => urls.push(BASE + '/pages/' + p + '.html'));
const cats = ['generators', 'image-tools', 'text-tools', 'calculators', 'seo-tools', 'dev-tools', 'social-media-tools', 'converters'];
cats.forEach(c => {
    urls.push(BASE + '/tools/' + c + '/');
    const dir = 'c:/Users/sadma/Desktop/BeverlyFlow/BeverlyFlow/tools/' + c;
    fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'index.html').forEach(f => urls.push(BASE + '/tools/' + c + '/' + f));
});
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => '  <url>\n    <loc>' + u + '</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>').join('\n') +
    '\n</urlset>';
fs.writeFileSync('c:/Users/sadma/Desktop/BeverlyFlow/BeverlyFlow/sitemap.xml', xml);
console.log('Sitemap generated with ' + urls.length + ' URLs');
