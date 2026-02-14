/* Text Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('processBtn');
    const inp = document.getElementById('toolInput');
    const out = document.getElementById('output');
    const oc = document.getElementById('outputContent');
    if (!btn || !inp) return;

    const slug = window.location.pathname.split('/').pop().replace('.html', '');

    btn.addEventListener('click', () => {
        const text = inp.value;
        if (!text.trim()) { alert('Please enter some text.'); return; }
        let result = '';

        switch (slug) {
            case 'word-counter': {
                const words = text.trim().split(/\s+/).filter(w => w).length;
                const chars = text.length;
                const charsNoSpace = text.replace(/\s/g, '').length;
                const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
                const paragraphs = text.split(/\n\n+/).filter(p => p.trim()).length;
                const readTime = Math.ceil(words / 200);
                result = `<div class="stats-grid"><div class="stat-item"><h3>${words}</h3><p>Words</p></div><div class="stat-item"><h3>${chars}</h3><p>Characters</p></div><div class="stat-item"><h3>${charsNoSpace}</h3><p>Characters (no spaces)</p></div><div class="stat-item"><h3>${sentences}</h3><p>Sentences</p></div><div class="stat-item"><h3>${paragraphs}</h3><p>Paragraphs</p></div><div class="stat-item"><h3>${readTime} min</h3><p>Read Time</p></div></div>`;
                break;
            }
            case 'character-counter': {
                const total = text.length;
                const noSpace = text.replace(/\s/g, '').length;
                const letters = (text.match(/[a-zA-Z]/g) || []).length;
                const digits = (text.match(/[0-9]/g) || []).length;
                const spaces = (text.match(/ /g) || []).length;
                result = `<div class="stats-grid"><div class="stat-item"><h3>${total}</h3><p>Total Characters</p></div><div class="stat-item"><h3>${noSpace}</h3><p>Without Spaces</p></div><div class="stat-item"><h3>${letters}</h3><p>Letters</p></div><div class="stat-item"><h3>${digits}</h3><p>Digits</p></div><div class="stat-item"><h3>${spaces}</h3><p>Spaces</p></div></div>`;
                break;
            }
            case 'case-converter':
                result = `<p><strong>UPPERCASE:</strong></p><pre>${text.toUpperCase()}</pre><p><strong>lowercase:</strong></p><pre>${text.toLowerCase()}</pre><p><strong>Title Case:</strong></p><pre>${text.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase())}</pre><p><strong>Sentence case:</strong></p><pre>${text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()}</pre><p><strong>aLtErNaTiNg:</strong></p><pre>${text.split('').map((c, i) => i % 2 ? c.toLowerCase() : c.toUpperCase()).join('')}</pre>`;
                break;
            case 'text-to-slug':
                result = `<pre>${text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '')}</pre>`;
                break;
            case 'remove-line-breaks':
                result = `<pre>${text.replace(/(\r\n|\n|\r)/gm, ' ').replace(/\s+/g, ' ').trim()}</pre>`;
                break;
            case 'duplicate-line-remover':
                result = `<pre>${[...new Set(text.split('\n'))].join('\n')}</pre>`;
                break;
            case 'random-text-generator': {
                const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ';
                const len = parseInt(text) || 100;
                let r = '';
                for (let i = 0; i < len; i++) r += chars.charAt(Math.floor(Math.random() * chars.length));
                result = `<pre>${r}</pre>`;
                break;
            }
            case 'lorem-ipsum-generator': {
                const paras = parseInt(text) || 3;
                const lorem = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';
                result = `<pre>${Array(paras).fill(lorem).join('\n\n')}</pre>`;
                break;
            }
            case 'url-encoder-decoder':
                result = `<p><strong>Encoded:</strong></p><pre>${encodeURIComponent(text)}</pre><p><strong>Decoded:</strong></p><pre>${decodeURIComponent(text)}</pre>`;
                break;
            case 'base64-encoder-decoder':
                try { result = `<p><strong>Encoded:</strong></p><pre>${btoa(text)}</pre><p><strong>Decoded:</strong></p><pre>${atob(text)}</pre>`; }
                catch (e) { result = `<p><strong>Encoded:</strong></p><pre>${btoa(text)}</pre><p><strong>Decoded:</strong></p><pre>Invalid Base64 input</pre>`; }
                break;
            case 'binary-converter':
                if (/^[01\s]+$/.test(text.trim())) {
                    result = `<pre>${text.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join('')}</pre>`;
                } else {
                    result = `<pre>${text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}</pre>`;
                }
                break;
            case 'json-formatter':
                try { result = `<pre>${JSON.stringify(JSON.parse(text), null, 2)}</pre>`; }
                catch (e) { result = `<p style="color:red">Invalid JSON: ${e.message}</p>`; }
                break;
            case 'html-formatter':
                result = `<pre>${text.replace(/></g, '>\n<').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;
                break;
            case 'css-minifier':
                result = `<pre>${text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').trim()}</pre>`;
                break;
            case 'js-minifier':
                result = `<pre>${text.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim()}</pre>`;
                break;
            case 'text-repeater': {
                const [txt, count] = text.split('|').map(s => s.trim());
                const n = parseInt(count) || 5;
                result = `<pre>${Array(n).fill(txt || text).join('\n')}</pre>`;
                break;
            }
            case 'text-reverser':
                result = `<pre>${text.split('').reverse().join('')}</pre>`;
                break;
            case 'string-length-calculator':
                result = `<div class="stats-grid"><div class="stat-item"><h3>${text.length}</h3><p>Total Length</p></div><div class="stat-item"><h3>${text.trim().length}</h3><p>Trimmed Length</p></div><div class="stat-item"><h3>${new Blob([text]).size}</h3><p>Bytes (UTF-8)</p></div></div>`;
                break;
            case 'text-to-html':
                result = `<pre>${text.split('\n\n').map(p => '&lt;p&gt;' + p.replace(/\n/g, '&lt;br&gt;') + '&lt;/p&gt;').join('\n')}</pre>`;
                break;
            case 'html-to-text':
                result = `<pre>${text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()}</pre>`;
                break;
            default:
                result = '<p>Tool functionality coming soon.</p>';
        }
        oc.innerHTML = result;
        out.classList.remove('hidden');
        out.scrollIntoView({ behavior: 'smooth' });
    });
});
