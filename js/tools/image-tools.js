/* Image Tools Logic */
document.addEventListener('DOMContentLoaded', () => {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');
    const area = document.getElementById('toolArea');
    if (!area) return;

    // Replace generic interface with image-specific UI
    area.innerHTML = `
    <div class="form-group">
      <label for="imgInput">Upload Image</label>
      <input type="file" id="imgInput" class="form-control" accept="image/*">
    </div>
    ${slug === 'image-compressor' ? '<div class="form-group"><label>Quality: <span id="qualVal">80</span>%</label><input type="range" id="quality" min="10" max="100" value="80" oninput="document.getElementById(\'qualVal\').textContent=this.value"></div>' : ''}
    ${slug === 'image-resizer' ? '<div class="form-group"><label>Width (px)</label><input type="number" id="newW" class="form-control" placeholder="e.g. 800"></div><div class="form-group"><label>Height (px)</label><input type="number" id="newH" class="form-control" placeholder="e.g. 600"></div><label><input type="checkbox" id="keepRatio" checked> Keep aspect ratio</label>' : ''}
    ${slug === 'image-rotator' ? '<div class="form-group"><label>Angle (degrees)</label><input type="number" id="angle" class="form-control" value="90"></div>' : ''}
    ${slug === 'image-watermark' ? '<div class="form-group"><label>Watermark Text</label><input type="text" id="wmText" class="form-control" placeholder="Your watermark"></div>' : ''}
    ${slug === 'qr-code-generator' ? '<div class="form-group"><label>Text or URL</label><input type="text" id="qrText" class="form-control" placeholder="Enter URL or text"></div>' : ''}
    <div class="form-actions"><button class="btn btn-gradient" id="processImg">Process</button></div>
    <div id="output" class="output-area hidden">
      <h3>Result</h3>
      <canvas id="canvas" style="max-width:100%;display:none"></canvas>
      <div id="outputContent"></div>
      <div class="form-actions mt-4"><a id="downloadLink" class="btn btn-primary hidden" download>⬇ Download</a></div>
    </div>`;

    document.getElementById('processImg').addEventListener('click', () => {
        if (slug === 'qr-code-generator') { handleQR(); return; }
        const file = document.getElementById('imgInput').files[0];
        if (!file) { alert('Please select an image.'); return; }
        const reader = new FileReader();
        reader.onload = (e) => processImage(e.target.result);
        reader.readAsDataURL(file);
    });

    function processImage(src) {
        const img = new Image();
        img.onload = () => {
            const canvas = document.getElementById('canvas');
            const ctx = canvas.getContext('2d');
            let w = img.width, h = img.height;

            switch (slug) {
                case 'image-compressor': {
                    canvas.width = w; canvas.height = h;
                    ctx.drawImage(img, 0, 0);
                    const q = parseInt(document.getElementById('quality')?.value || 80) / 100;
                    canvas.toBlob(blob => {
                        showResult(canvas, blob, 'compressed.jpg');
                        document.getElementById('outputContent').innerHTML = `<p>Original: ${(img.src.length * 0.75 / 1024).toFixed(1)} KB → Compressed: ${(blob.size / 1024).toFixed(1)} KB</p>`;
                    }, 'image/jpeg', q);
                    return;
                }
                case 'image-resizer': {
                    const nw = parseInt(document.getElementById('newW')?.value) || w;
                    const nh = document.getElementById('keepRatio')?.checked ? Math.round(nw * h / w) : (parseInt(document.getElementById('newH')?.value) || h);
                    canvas.width = nw; canvas.height = nh;
                    ctx.drawImage(img, 0, 0, nw, nh);
                    break;
                }
                case 'image-rotator': {
                    const angle = (parseInt(document.getElementById('angle')?.value) || 90) * Math.PI / 180;
                    canvas.width = Math.abs(w * Math.cos(angle)) + Math.abs(h * Math.sin(angle));
                    canvas.height = Math.abs(w * Math.sin(angle)) + Math.abs(h * Math.cos(angle));
                    ctx.translate(canvas.width / 2, canvas.height / 2);
                    ctx.rotate(angle);
                    ctx.drawImage(img, -w / 2, -h / 2);
                    break;
                }
                case 'image-flipper': {
                    canvas.width = w; canvas.height = h;
                    ctx.scale(-1, 1);
                    ctx.drawImage(img, -w, 0);
                    break;
                }
                case 'image-watermark': {
                    canvas.width = w; canvas.height = h;
                    ctx.drawImage(img, 0, 0);
                    const text = document.getElementById('wmText')?.value || 'Watermark';
                    ctx.font = `${Math.max(w / 20, 20)}px Inter, sans-serif`;
                    ctx.fillStyle = 'rgba(255,255,255,0.5)';
                    ctx.textAlign = 'center';
                    ctx.fillText(text, w / 2, h / 2);
                    break;
                }
                case 'image-cropper': {
                    canvas.width = Math.min(w, 500); canvas.height = Math.min(h, 500);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    break;
                }
                case 'favicon-generator': {
                    canvas.width = 64; canvas.height = 64;
                    ctx.drawImage(img, 0, 0, 64, 64);
                    break;
                }
                case 'image-to-base64': {
                    canvas.width = w; canvas.height = h;
                    ctx.drawImage(img, 0, 0);
                    document.getElementById('outputContent').innerHTML = `<textarea class="form-control" rows="6" readonly>${canvas.toDataURL()}</textarea>`;
                    document.getElementById('output').classList.remove('hidden');
                    canvas.style.display = 'none';
                    return;
                }
                case 'image-color-extractor': {
                    canvas.width = w; canvas.height = h;
                    ctx.drawImage(img, 0, 0);
                    const data = ctx.getImageData(0, 0, w, h).data;
                    const colors = {};
                    for (let i = 0; i < data.length; i += 40) {
                        const hex = '#' + [data[i], data[i + 1], data[i + 2]].map(x => x.toString(16).padStart(2, '0')).join('');
                        const key = hex.substring(0, 5);
                        colors[key] = (colors[key] || 0) + 1;
                    }
                    const sorted = Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 10);
                    document.getElementById('outputContent').innerHTML = sorted.map(([c]) => `<div style="display:inline-block;width:60px;height:60px;background:${c}0;border-radius:8px;margin:4px" title="${c}0"></div>`).join('');
                    document.getElementById('output').classList.remove('hidden');
                    canvas.style.display = 'none';
                    return;
                }
                default: { // PNG to JPG, JPG to PNG, etc.
                    canvas.width = w; canvas.height = h;
                    ctx.drawImage(img, 0, 0);
                }
            }

            // Determine output format
            let mime = 'image/png', ext = 'png';
            if (slug.includes('to-jpg') || slug === 'image-compressor') { mime = 'image/jpeg'; ext = 'jpg'; }
            if (slug.includes('to-webp')) { mime = 'image/webp'; ext = 'webp'; }
            if (slug === 'favicon-generator') { ext = 'png'; }

            canvas.toBlob(blob => showResult(canvas, blob, `output.${ext}`), mime);
        };
        img.src = src;
    }

    function showResult(canvas, blob, filename) {
        canvas.style.display = 'block';
        const dl = document.getElementById('downloadLink');
        dl.href = URL.createObjectURL(blob);
        dl.download = filename;
        dl.classList.remove('hidden');
        document.getElementById('output').classList.remove('hidden');
        document.getElementById('output').scrollIntoView({ behavior: 'smooth' });
    }

    function handleQR() {
        const text = document.getElementById('qrText')?.value;
        if (!text) { alert('Enter text or URL.'); return; }
        const oc = document.getElementById('outputContent');
        oc.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(text)}" alt="QR Code" style="max-width:250px;border-radius:8px">`;
        document.getElementById('output').classList.remove('hidden');
    }
});
