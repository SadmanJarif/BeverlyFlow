/* Developer Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');
    const area = document.getElementById('toolArea');
    if (!area) return;
    const btn = document.getElementById('processBtn');
    const inp = document.getElementById('toolInput');
    const out = document.getElementById('output');
    const oc = document.getElementById('outputContent');

    // Custom UIs
    if (slug === 'uuid-generator') {
        area.innerHTML = `<div class="form-group"><label>Count</label><input type="number" id="uuidCount" class="form-control" value="5" min="1" max="100"></div><div class="form-actions"><button class="btn btn-gradient" id="genBtn">Generate UUIDs</button></div><div id="output" class="output-area hidden"><h3>Generated UUIDs</h3><pre id="outputContent"></pre><div class="form-actions mt-4"><button class="btn btn-primary" onclick="copyToClipboard(document.getElementById('outputContent').innerText,this)">📋 Copy</button></div></div>`;
        document.getElementById('genBtn').addEventListener('click', () => {
            const n = parseInt(document.getElementById('uuidCount').value) || 5;
            const uuids = Array.from({ length: n }, () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
            document.getElementById('outputContent').textContent = uuids.join('\n');
            document.getElementById('output').classList.remove('hidden');
        }); return;
    }
    if (slug === 'password-generator') {
        area.innerHTML = `<div class="form-group"><label>Length: <span id="pLen">16</span></label><input type="range" id="passLen" min="4" max="64" value="16" oninput="document.getElementById('pLen').textContent=this.value"></div><label><input type="checkbox" id="pUpper" checked> Uppercase</label><br><label><input type="checkbox" id="pLower" checked> Lowercase</label><br><label><input type="checkbox" id="pDigits" checked> Digits</label><br><label><input type="checkbox" id="pSymbols" checked> Symbols</label><br><div class="form-group mt-4"><label>Count</label><input type="number" id="pCount" class="form-control" value="5" min="1" max="50"></div><div class="form-actions"><button class="btn btn-gradient" id="genBtn">Generate</button></div><div id="output" class="output-area hidden"><h3>Passwords</h3><pre id="outputContent"></pre><div class="form-actions mt-4"><button class="btn btn-primary" onclick="copyToClipboard(document.getElementById('outputContent').innerText,this)">📋 Copy</button></div></div>`;
        document.getElementById('genBtn').addEventListener('click', () => {
            let chars = '';
            if (document.getElementById('pUpper').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            if (document.getElementById('pLower').checked) chars += 'abcdefghijklmnopqrstuvwxyz';
            if (document.getElementById('pDigits').checked) chars += '0123456789';
            if (document.getElementById('pSymbols').checked) chars += '!@#$%^&*()-_=+[]{}|;:,.<>?';
            if (!chars) { alert('Select at least one character type.'); return; }
            const len = parseInt(document.getElementById('passLen').value);
            const count = parseInt(document.getElementById('pCount').value) || 5;
            const passwords = Array.from({ length: count }, () => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join(''));
            document.getElementById('outputContent').textContent = passwords.join('\n');
            document.getElementById('output').classList.remove('hidden');
        }); return;
    }
    if (slug === 'color-picker') {
        area.innerHTML = `<div class="form-group"><label>Pick a Color</label><input type="color" id="colorIn" class="form-control" value="#4F46E5" style="height:60px;cursor:pointer"></div><div id="output" class="output-area"><h3>Color Values</h3><div id="outputContent"></div></div>`;
        const ci = document.getElementById('colorIn');
        function updateColor() {
            const hex = ci.value;
            const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
            const h2r = (r / 255), h2g = (g / 255), h2b = (b / 255);
            const max = Math.max(h2r, h2g, h2b), min = Math.min(h2r, h2g, h2b);
            let h = 0, s = 0, l = (max + min) / 2;
            if (max !== min) { const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min); if (max === h2r) h = ((h2g - h2b) / d + (h2g < h2b ? 6 : 0)) / 6; else if (max === h2g) h = ((h2b - h2r) / d + 2) / 6; else h = ((h2r - h2g) / d + 4) / 6; }
            document.getElementById('outputContent').innerHTML = `<div style="width:100%;height:80px;background:${hex};border-radius:12px;margin-bottom:16px"></div><p><strong>HEX:</strong> ${hex}</p><p><strong>RGB:</strong> rgb(${r}, ${g}, ${b})</p><p><strong>HSL:</strong> hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)</p>`;
        }
        ci.addEventListener('input', updateColor);
        updateColor(); return;
    }

    // Generic handler for remaining dev tools
    if (!btn) return;
    btn.addEventListener('click', () => {
        const text = inp?.value || '';
        if (!text.trim() && !['hex-to-rgb', 'rgb-to-hex'].includes(slug)) { alert('Enter input.'); return; }
        let result = '';
        switch (slug) {
            case 'hex-to-rgb': {
                const hex = text.replace('#', '');
                const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
                result = `<p>RGB: <strong>rgb(${r}, ${g}, ${b})</strong></p><div style="width:100%;height:60px;background:#${hex};border-radius:8px"></div>`;
                break;
            }
            case 'rgb-to-hex': {
                const m = text.match(/(\d+)/g);
                if (m && m.length >= 3) {
                    const hex = '#' + m.slice(0, 3).map(x => parseInt(x).toString(16).padStart(2, '0')).join('');
                    result = `<p>HEX: <strong>${hex}</strong></p><div style="width:100%;height:60px;background:${hex};border-radius:8px"></div>`;
                }
                break;
            }
            case 'regex-tester': {
                const lines = text.split('\n');
                if (lines.length < 2) { result = '<p>Enter regex on line 1, test string on line 2.</p>'; break; }
                try {
                    const re = new RegExp(lines[0], 'g'); const matches = [...lines.slice(1).join('\n').matchAll(re)];
                    result = `<p>Matches: <strong>${matches.length}</strong></p><pre>${matches.map(m => `"${m[0]}" at index ${m.index}`).join('\n')}</pre>`;
                }
                catch (e) { result = `<p style="color:red">Invalid regex: ${e.message}</p>`; }
                break;
            }
            case 'jwt-decoder': {
                try {
                    const parts = text.split('.');
                    result = `<p><strong>Header:</strong></p><pre>${JSON.stringify(JSON.parse(atob(parts[0])), null, 2)}</pre><p><strong>Payload:</strong></p><pre>${JSON.stringify(JSON.parse(atob(parts[1])), null, 2)}</pre>`;
                }
                catch (e) { result = '<p style="color:red">Invalid JWT token.</p>'; }
                break;
            }
            case 'markdown-to-html':
                result = `<pre>${text.replace(/^### (.*$)/gm, '&lt;h3&gt;$1&lt;/h3&gt;').replace(/^## (.*$)/gm, '&lt;h2&gt;$1&lt;/h2&gt;').replace(/^# (.*$)/gm, '&lt;h1&gt;$1&lt;/h1&gt;').replace(/\*\*(.*?)\*\*/g, '&lt;strong&gt;$1&lt;/strong&gt;').replace(/\*(.*?)\*/g, '&lt;em&gt;$1&lt;/em&gt;').replace(/\n/g, '&lt;br&gt;')}</pre>`;
                break;
            case 'html-to-markdown':
                result = `<pre>${text.replace(/<h1>(.*?)<\/h1>/gi, '# $1').replace(/<h2>(.*?)<\/h2>/gi, '## $1').replace(/<h3>(.*?)<\/h3>/gi, '### $1').replace(/<strong>(.*?)<\/strong>/gi, '**$1**').replace(/<em>(.*?)<\/em>/gi, '*$1*').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')}</pre>`;
                break;
            case 'unix-timestamp-converter': {
                const num = parseInt(text);
                if (!isNaN(num)) { const d = new Date(num * 1000); result = `<p><strong>Date:</strong> ${d.toUTCString()}</p><p><strong>ISO:</strong> ${d.toISOString()}</p><p><strong>Local:</strong> ${d.toLocaleString()}</p>`; }
                else { const d = new Date(text); result = `<p><strong>Timestamp:</strong> ${Math.floor(d.getTime() / 1000)}</p>`; }
                break;
            }
            case 'hash-generator':
                crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(buf => {
                    const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
                    oc.innerHTML = `<p><strong>SHA-256:</strong></p><pre>${hex}</pre>`;
                    out.classList.remove('hidden');
                }); return;
            case 'css-gradient-generator':
                result = `<div style="width:100%;height:100px;background:linear-gradient(90deg,${text.includes(',') ? text : '#4F46E5, #7C3AED'});border-radius:12px;margin-bottom:12px"></div><pre>background: linear-gradient(90deg, ${text.includes(',') ? text : '#4F46E5, #7C3AED'});</pre>`;
                break;
            case 'box-shadow-generator':
                result = `<div style="width:200px;height:200px;margin:40px auto;background:#fff;border-radius:12px;box-shadow:${text || '0px 4px 20px rgba(0,0,0,0.15)'}"></div><pre>box-shadow: ${text || '0px 4px 20px rgba(0,0,0,0.15)'};</pre>`;
                break;
            case 'lorem-picsum-generator': {
                const size = text || '400x300'; const [w, h] = size.split('x');
                result = `<img src="https://picsum.photos/${w || 400}/${h || 300}" style="border-radius:12px;max-width:100%"><pre>https://picsum.photos/${w || 400}/${h || 300}</pre>`;
                break;
            }
            default: result = '<p>Tool coming soon.</p>';
        }
        oc.innerHTML = result;
        out.classList.remove('hidden');
        out.scrollIntoView({ behavior: 'smooth' });
    });
});
