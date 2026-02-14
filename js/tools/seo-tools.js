/* SEO Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');
    const btn = document.getElementById('processBtn');
    const inp = document.getElementById('toolInput');
    const out = document.getElementById('output');
    const oc = document.getElementById('outputContent');
    if (!btn || !inp) return;

    btn.addEventListener('click', () => {
        const text = inp.value;
        if (!text.trim()) { alert('Enter input.'); return; }
        let result = '';
        switch (slug) {
            case 'meta-tag-generator': {
                const lines = text.split('\n');
                const title = lines[0] || '', desc = lines[1] || '', keywords = lines[2] || '';
                result = `<pre>&lt;title&gt;${title}&lt;/title&gt;\n&lt;meta name="description" content="${desc}"&gt;\n&lt;meta name="keywords" content="${keywords}"&gt;\n&lt;meta name="robots" content="index, follow"&gt;\n&lt;meta property="og:title" content="${title}"&gt;\n&lt;meta property="og:description" content="${desc}"&gt;\n&lt;meta property="og:type" content="website"&gt;</pre>`;
                break;
            }
            case 'robots-txt-generator': {
                const sitemap = text.trim();
                result = `<pre>User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nSitemap: ${sitemap}/sitemap.xml</pre>`;
                break;
            }
            case 'sitemap-xml-generator': {
                const urls = text.split('\n').filter(u => u.trim());
                const entries = urls.map(u => `  &lt;url&gt;\n    &lt;loc&gt;${u.trim()}&lt;/loc&gt;\n    &lt;changefreq&gt;weekly&lt;/changefreq&gt;\n    &lt;priority&gt;0.8&lt;/priority&gt;\n  &lt;/url&gt;`).join('\n');
                result = `<pre>&lt;?xml version="1.0" encoding="UTF-8"?&gt;\n&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;\n${entries}\n&lt;/urlset&gt;</pre>`;
                break;
            }
            case 'open-graph-generator': {
                const lines = text.split('\n');
                const title = lines[0] || '', desc = lines[1] || '', url = lines[2] || '', img = lines[3] || '';
                result = `<pre>&lt;meta property="og:title" content="${title}"&gt;\n&lt;meta property="og:description" content="${desc}"&gt;\n&lt;meta property="og:url" content="${url}"&gt;\n&lt;meta property="og:image" content="${img}"&gt;\n&lt;meta property="og:type" content="website"&gt;\n&lt;meta name="twitter:card" content="summary_large_image"&gt;\n&lt;meta name="twitter:title" content="${title}"&gt;\n&lt;meta name="twitter:description" content="${desc}"&gt;</pre>`;
                break;
            }
            case 'keyword-density-checker': {
                const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 2);
                const total = words.length;
                const freq = {};
                words.forEach(w => freq[w] = (freq[w] || 0) + 1);
                const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 20);
                result = `<table style="width:100%;text-align:left"><tr><th>Keyword</th><th>Count</th><th>Density</th></tr>${sorted.map(([w, c]) => `<tr><td>${w}</td><td>${c}</td><td>${(c / total * 100).toFixed(2)}%</td></tr>`).join('')}</table>`;
                break;
            }
            case 'serp-snippet-preview': {
                const lines = text.split('\n');
                const title = lines[0] || 'Page Title', url = lines[1] || 'https://example.com', desc = lines[2] || 'Description';
                result = `<div style="font-family:Arial;max-width:600px;padding:16px"><div style="color:#1a0dab;font-size:20px;cursor:pointer">${title.slice(0, 60)}</div><div style="color:#006621;font-size:14px;margin:4px 0">${url}</div><div style="color:#545454;font-size:14px">${desc.slice(0, 160)}</div></div><p><strong>Title:</strong> ${title.length}/60 chars ${title.length > 60 ? '⚠️ Too long' : '✅'}</p><p><strong>Description:</strong> ${desc.length}/160 chars ${desc.length > 160 ? '⚠️ Too long' : '✅'}</p>`;
                break;
            }
            case 'word-counter-seo': {
                const words = text.trim().split(/\s+/).filter(w => w).length;
                const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
                const avgWords = sentences ? (words / sentences).toFixed(1) : 0;
                const readability = avgWords < 15 ? 'Easy' : avgWords < 25 ? 'Medium' : 'Hard';
                result = `<div class="stats-grid"><div class="stat-item"><h3>${words}</h3><p>Words</p></div><div class="stat-item"><h3>${sentences}</h3><p>Sentences</p></div><div class="stat-item"><h3>${avgWords}</h3><p>Words/Sentence</p></div><div class="stat-item"><h3>${readability}</h3><p>Readability</p></div><div class="stat-item"><h3>${Math.ceil(words / 200)} min</h3><p>Read Time</p></div></div>`;
                break;
            }
            case 'schema-markup-generator': {
                const lines = text.split('\n');
                const type = lines[0] || 'Article', name = lines[1] || '', desc = lines[2] || '';
                result = `<pre>&lt;script type="application/ld+json"&gt;\n${JSON.stringify({ "@context": "https://schema.org", "@type": type, "name": name, "description": desc }, null, 2)}\n&lt;/script&gt;</pre>`;
                break;
            }
            case 'canonical-url-generator':
                result = `<pre>&lt;link rel="canonical" href="${text.trim()}"&gt;</pre>`;
                break;
            case 'title-tag-optimizer':
                result = `<p><strong>Length:</strong> ${text.length}/60 chars ${text.length > 60 ? '⚠️ Too long' : text.length < 30 ? '⚠️ Too short' : '✅ Good'}</p><p><strong>Preview:</strong></p><div style="color:#1a0dab;font-size:20px;font-family:Arial">${text.slice(0, 60)}</div>${text.length > 60 ? '<p style="color:orange">Consider shortening to under 60 characters for optimal display.</p>' : ''}`;
                break;
            default: result = '<p>Coming soon.</p>';
        }
        oc.innerHTML = result;
        out.classList.remove('hidden');
        out.scrollIntoView({ behavior: 'smooth' });
    });
});
