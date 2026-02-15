/* Image Tools Logic — Self-contained per-tool UI v2.0 */
console.log('Image Tools Logic v2.0 Loaded');
document.addEventListener('DOMContentLoaded', () => {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');
    const area = document.getElementById('toolArea');
    if (!area) return;

    // Tool configuration
    const toolConfig = {
        'png-to-jpg': { accept: '.png,image/png', acceptLabel: 'PNG files only', fromLabel: 'Original PNG', toLabel: 'Converted JPG', mime: 'image/jpeg', ext: 'jpg', needsWhiteBg: true, hasQuality: true },
        'jpg-to-png': { accept: '.jpg,.jpeg,image/jpeg', acceptLabel: 'JPG files only', fromLabel: 'Original JPG', toLabel: 'Converted PNG', mime: 'image/png', ext: 'png', needsWhiteBg: false, hasQuality: false },
        'png-to-webp': { accept: '.png,image/png', acceptLabel: 'PNG files only', fromLabel: 'Original PNG', toLabel: 'Converted WEBP', mime: 'image/webp', ext: 'webp', needsWhiteBg: false, hasQuality: true },
        'jpg-to-webp': { accept: '.jpg,.jpeg,image/jpeg', acceptLabel: 'JPG files only', fromLabel: 'Original JPG', toLabel: 'Converted WEBP', mime: 'image/webp', ext: 'webp', needsWhiteBg: false, hasQuality: true },
        'webp-to-png': { accept: '.webp,image/webp', acceptLabel: 'WEBP files only', fromLabel: 'Original WEBP', toLabel: 'Converted PNG', mime: 'image/png', ext: 'png', needsWhiteBg: false, hasQuality: false },
        'webp-to-jpg': { accept: '.webp,image/webp', acceptLabel: 'WEBP files only', fromLabel: 'Original WEBP', toLabel: 'Converted JPG', mime: 'image/jpeg', ext: 'jpg', needsWhiteBg: true, hasQuality: true },
        'svg-to-png': { accept: '.svg,image/svg+xml', acceptLabel: 'SVG files only', fromLabel: 'Original SVG', toLabel: 'Converted PNG', mime: 'image/png', ext: 'png', needsWhiteBg: false, hasQuality: false },
        'image-compressor': { accept: 'image/*', acceptLabel: 'Any image file', fromLabel: 'Original Image', toLabel: 'Compressed Image', mime: 'image/jpeg', ext: 'jpg', needsWhiteBg: true, hasQuality: true, isCompressor: true },
        'image-resizer': { accept: 'image/*', acceptLabel: 'Any image file', isResizer: true },
        'image-rotator': { accept: 'image/*', acceptLabel: 'Any image file', isRotator: true },
        'image-flipper': { accept: 'image/*', acceptLabel: 'Any image file', isFlipper: true },
        'image-cropper': { accept: 'image/*', acceptLabel: 'Any image file', isCropper: true },
        'image-watermark': { accept: 'image/*', acceptLabel: 'Any image file', isWatermark: true },
        'favicon-generator': { accept: 'image/*', acceptLabel: 'Any image file', isFavicon: true },
        'image-to-base64': { accept: 'image/*', acceptLabel: 'Any image file', isBase64: true },
        'image-color-extractor': { accept: 'image/*', acceptLabel: 'Any image file', isColorExtract: true },
        'qr-code-generator': { isQR: true },
    };

    const config = toolConfig[slug];
    if (!config) return;

    // QR Code Generator — special case
    if (config.isQR) {
        buildQRTool(area);
        return;
    }

    // Image-to-Base64 — special case
    if (config.isBase64) {
        buildBase64Tool(area, config);
        return;
    }

    // Color Extractor — special case
    if (config.isColorExtract) {
        buildColorExtractTool(area, config);
        return;
    }

    // Build the common image tool UI
    buildImageTool(area, config, slug);

    function buildImageTool(area, config, slug) {
        let extraControls = '';

        if (config.hasQuality) {
            extraControls += `
            <div class="img-tool-quality" id="qualityControl" style="display:none;">
                <div class="img-tool-quality-label">
                    <span>${config.isCompressor ? 'Compression Quality' : 'Output Quality'}</span>
                    <span class="img-tool-quality-value" id="qualityValue">90%</span>
                </div>
                <input type="range" id="qualitySlider" min="1" max="100" value="90" />
            </div>`;
        }

        if (config.isResizer) {
            extraControls += `
            <div class="img-tool-extra" id="resizerControls" style="display:none;">
                <div class="img-tool-row">
                    <div class="img-tool-field">
                        <label>Width (px)</label>
                        <input type="number" id="newWidth" class="form-control" placeholder="e.g. 800">
                    </div>
                    <div class="img-tool-field">
                        <label>Height (px)</label>
                        <input type="number" id="newHeight" class="form-control" placeholder="e.g. 600">
                    </div>
                </div>
                <label class="img-tool-checkbox"><input type="checkbox" id="keepRatio" checked> Keep aspect ratio</label>
            </div>`;
        }

        if (config.isRotator) {
            extraControls += `
            <div class="img-tool-extra" id="rotatorControls" style="display:none;">
                <div class="img-tool-field">
                    <label>Rotation Angle (degrees)</label>
                    <input type="number" id="rotateAngle" class="form-control" value="90" placeholder="e.g. 90">
                </div>
                <div class="img-tool-quick-btns">
                    <button class="btn btn-sm" onclick="document.getElementById('rotateAngle').value='90'">90°</button>
                    <button class="btn btn-sm" onclick="document.getElementById('rotateAngle').value='180'">180°</button>
                    <button class="btn btn-sm" onclick="document.getElementById('rotateAngle').value='270'">270°</button>
                </div>
            </div>`;
        }

        if (config.isFlipper) {
            extraControls += `
            <div class="img-tool-extra" id="flipperControls" style="display:none;">
                <div class="img-tool-field">
                    <label>Flip Direction</label>
                    <select id="flipDirection" class="form-control">
                        <option value="horizontal">Horizontal (Mirror)</option>
                        <option value="vertical">Vertical</option>
                        <option value="both">Both</option>
                    </select>
                </div>
            </div>`;
        }

        if (config.isCropper) {
            extraControls += `
            <div class="img-tool-extra" id="cropperControls" style="display:none;">
                <div class="img-tool-row">
                    <div class="img-tool-field"><label>X Offset</label><input type="number" id="cropX" class="form-control" value="0"></div>
                    <div class="img-tool-field"><label>Y Offset</label><input type="number" id="cropY" class="form-control" value="0"></div>
                </div>
                <div class="img-tool-row">
                    <div class="img-tool-field"><label>Crop Width</label><input type="number" id="cropW" class="form-control" placeholder="px"></div>
                    <div class="img-tool-field"><label>Crop Height</label><input type="number" id="cropH" class="form-control" placeholder="px"></div>
                </div>
            </div>`;
        }

        if (config.isWatermark) {
            extraControls += `
            <div class="img-tool-extra" id="watermarkControls" style="display:none;">
                <div class="img-tool-field">
                    <label>Watermark Text</label>
                    <input type="text" id="wmText" class="form-control" placeholder="Your watermark text" value="Watermark">
                </div>
                <div class="img-tool-row">
                    <div class="img-tool-field">
                        <label>Position</label>
                        <select id="wmPosition" class="form-control">
                            <option value="center">Center</option>
                            <option value="bottom-right">Bottom Right</option>
                            <option value="bottom-left">Bottom Left</option>
                            <option value="top-right">Top Right</option>
                            <option value="top-left">Top Left</option>
                        </select>
                    </div>
                    <div class="img-tool-field">
                        <label>Opacity</label>
                        <input type="range" id="wmOpacity" min="10" max="100" value="50">
                    </div>
                </div>
            </div>`;
        }

        if (config.isFavicon) {
            extraControls += `
            <div class="img-tool-extra" id="faviconControls" style="display:none;">
                <div class="img-tool-field">
                    <label>Favicon Size</label>
                    <select id="faviconSize" class="form-control">
                        <option value="16">16×16</option>
                        <option value="32" selected>32×32</option>
                        <option value="48">48×48</option>
                        <option value="64">64×64</option>
                        <option value="128">128×128</option>
                        <option value="256">256×256</option>
                    </select>
                </div>
            </div>`;
        }

        area.innerHTML = `
        <div class="img-tool-upload-area" id="uploadArea">
            <div class="img-tool-upload-icon">📁</div>
            <div class="img-tool-upload-text">Click to upload or drag and drop</div>
            <div class="img-tool-upload-hint">${config.acceptLabel || 'Any image file'}</div>
            <input type="file" id="fileInput" accept="${config.accept}" style="display:none;" />
        </div>

        <div class="img-tool-preview-section" id="previewSection" style="display:none;">
            <div class="img-tool-preview-container">
                <div class="img-tool-preview-box">
                    <div class="img-tool-preview-label">${config.fromLabel || 'Original Image'}</div>
                    <img id="originalPreview" class="img-tool-preview-image" alt="Original">
                </div>
                <div class="img-tool-preview-box">
                    <div class="img-tool-preview-label">${config.toLabel || 'Processed Image'}</div>
                    <img id="convertedPreview" class="img-tool-preview-image" alt="Processed">
                </div>
            </div>

            ${extraControls}

            <div class="img-tool-file-info" id="fileInfo">
                <div class="img-tool-info-row"><span class="img-tool-info-label">Original file:</span><span id="origName">-</span></div>
                <div class="img-tool-info-row"><span class="img-tool-info-label">Original size:</span><span id="origSize">-</span></div>
                <div class="img-tool-info-row"><span class="img-tool-info-label">Dimensions:</span><span id="origDims">-</span></div>
                <div class="img-tool-info-row"><span class="img-tool-info-label">New size:</span><span id="newSize">-</span></div>
            </div>

            <div class="img-tool-buttons">
                <button class="btn btn-gradient" id="downloadBtn">⬇ Download</button>
                <button class="btn btn-secondary" id="resetBtn">Upload New Image</button>
            </div>
        </div>`;

        // References
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const previewSection = document.getElementById('previewSection');
        const originalPreview = document.getElementById('originalPreview');
        const convertedPreview = document.getElementById('convertedPreview');
        const downloadBtn = document.getElementById('downloadBtn');
        const resetBtn = document.getElementById('resetBtn');

        let currentFile = null;
        let convertedDataUrl = null;

        // Click to upload
        uploadArea.addEventListener('click', () => fileInput.click());

        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files[0]) handleFile(e.target.files[0]);
        });

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                handleFile(file);
            } else {
                alert('Please upload a valid image file.');
            }
        });

        // Quality slider
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        if (qualitySlider) {
            qualitySlider.addEventListener('input', (e) => {
                qualityValue.textContent = e.target.value + '%';
                if (currentFile) processImage(currentFile);
            });
        }

        // Resizer: keep ratio
        const keepRatio = document.getElementById('keepRatio');
        const newWidthInput = document.getElementById('newWidth');
        const newHeightInput = document.getElementById('newHeight');
        if (keepRatio && newWidthInput) {
            newWidthInput.addEventListener('input', () => { if (currentFile) processImage(currentFile); });
            newHeightInput.addEventListener('input', () => { if (currentFile && !keepRatio.checked) processImage(currentFile); });
            keepRatio.addEventListener('change', () => { if (currentFile) processImage(currentFile); });
        }

        // Rotator angle change
        const rotateAngle = document.getElementById('rotateAngle');
        if (rotateAngle) {
            rotateAngle.addEventListener('change', () => { if (currentFile) processImage(currentFile); });
        }

        // Flipper direction change
        const flipDirection = document.getElementById('flipDirection');
        if (flipDirection) {
            flipDirection.addEventListener('change', () => { if (currentFile) processImage(currentFile); });
        }

        // Cropper fields change
        ['cropX', 'cropY', 'cropW', 'cropH'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', () => { if (currentFile) processImage(currentFile); });
        });

        // Watermark text / position / opacity change
        ['wmText', 'wmPosition', 'wmOpacity'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', () => { if (currentFile) processImage(currentFile); });
        });

        // Favicon size change
        const faviconSize = document.getElementById('faviconSize');
        if (faviconSize) {
            faviconSize.addEventListener('change', () => { if (currentFile) processImage(currentFile); });
        }

        // Download
        downloadBtn.addEventListener('click', () => {
            if (convertedDataUrl && currentFile) {
                const link = document.createElement('a');
                const ext = getOutputExt();
                const baseName = currentFile.name.replace(/\.[^.]+$/, '');
                link.download = baseName + '.' + ext;
                link.href = convertedDataUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        });

        // Reset
        resetBtn.addEventListener('click', () => {
            currentFile = null;
            convertedDataUrl = null;
            fileInput.value = '';
            previewSection.style.display = 'none';
            uploadArea.style.display = '';
            originalPreview.src = '';
            convertedPreview.src = '';
        });

        function handleFile(file) {
            currentFile = file;
            const reader = new FileReader();
            reader.onload = (e) => {
                originalPreview.src = e.target.result;
                uploadArea.style.display = 'none';
                previewSection.style.display = 'block';

                // Show extra controls
                showExtraControls();

                // Update file info
                document.getElementById('origName').textContent = file.name;
                document.getElementById('origSize').textContent = formatFileSize(file.size);

                // Process
                processImage(file);
            };
            reader.readAsDataURL(file);
        }

        function showExtraControls() {
            const qc = document.getElementById('qualityControl');
            if (qc) qc.style.display = '';
            ['resizerControls', 'rotatorControls', 'flipperControls', 'cropperControls', 'watermarkControls', 'faviconControls'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = '';
            });
        }

        function processImage(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    document.getElementById('origDims').textContent = img.width + ' × ' + img.height + ' px';

                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    let w = img.width, h = img.height;

                    // --- Resizer ---
                    if (config.isResizer) {
                        const nw = parseInt(newWidthInput.value) || w;
                        let nh;
                        if (keepRatio.checked) {
                            nh = Math.round(nw * h / w);
                            newHeightInput.value = nh;
                        } else {
                            nh = parseInt(newHeightInput.value) || h;
                        }
                        canvas.width = nw; canvas.height = nh;
                        ctx.drawImage(img, 0, 0, nw, nh);
                        finalize(canvas, 'image/png', 'png');
                        return;
                    }

                    // --- Rotator ---
                    if (config.isRotator) {
                        const angleDeg = parseInt(rotateAngle.value) || 90;
                        const angle = angleDeg * Math.PI / 180;
                        const sin = Math.abs(Math.sin(angle)), cos = Math.abs(Math.cos(angle));
                        canvas.width = Math.round(w * cos + h * sin);
                        canvas.height = Math.round(w * sin + h * cos);
                        ctx.translate(canvas.width / 2, canvas.height / 2);
                        ctx.rotate(angle);
                        ctx.drawImage(img, -w / 2, -h / 2);
                        finalize(canvas, 'image/png', 'png');
                        return;
                    }

                    // --- Flipper ---
                    if (config.isFlipper) {
                        canvas.width = w; canvas.height = h;
                        const dir = flipDirection.value;
                        if (dir === 'horizontal' || dir === 'both') ctx.scale(-1, 1);
                        if (dir === 'vertical' || dir === 'both') ctx.scale(1, -1);
                        const dx = (dir === 'horizontal' || dir === 'both') ? -w : 0;
                        const dy = (dir === 'vertical' || dir === 'both') ? -h : 0;
                        ctx.drawImage(img, dx, dy);
                        finalize(canvas, 'image/png', 'png');
                        return;
                    }

                    // --- Cropper ---
                    if (config.isCropper) {
                        const cx = parseInt(document.getElementById('cropX').value) || 0;
                        const cy = parseInt(document.getElementById('cropY').value) || 0;
                        const cw = parseInt(document.getElementById('cropW').value) || (w - cx);
                        const ch = parseInt(document.getElementById('cropH').value) || (h - cy);
                        if (!document.getElementById('cropW').value) document.getElementById('cropW').value = cw;
                        if (!document.getElementById('cropH').value) document.getElementById('cropH').value = ch;
                        canvas.width = cw; canvas.height = ch;
                        ctx.drawImage(img, cx, cy, cw, ch, 0, 0, cw, ch);
                        finalize(canvas, 'image/png', 'png');
                        return;
                    }

                    // --- Watermark ---
                    if (config.isWatermark) {
                        canvas.width = w; canvas.height = h;
                        ctx.drawImage(img, 0, 0);
                        const text = document.getElementById('wmText').value || 'Watermark';
                        const opacity = (parseInt(document.getElementById('wmOpacity').value) || 50) / 100;
                        const pos = document.getElementById('wmPosition').value;
                        const fontSize = Math.max(w / 15, 24);
                        ctx.font = `bold ${fontSize}px 'Segoe UI', sans-serif`;
                        ctx.fillStyle = `rgba(255,255,255,${opacity})`;
                        ctx.strokeStyle = `rgba(0,0,0,${opacity * 0.3})`;
                        ctx.lineWidth = 2;
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        let tx, ty;
                        const pad = fontSize;
                        switch (pos) {
                            case 'top-left': tx = pad + ctx.measureText(text).width / 2; ty = pad; break;
                            case 'top-right': tx = w - pad - ctx.measureText(text).width / 2; ty = pad; break;
                            case 'bottom-left': tx = pad + ctx.measureText(text).width / 2; ty = h - pad; break;
                            case 'bottom-right': tx = w - pad - ctx.measureText(text).width / 2; ty = h - pad; break;
                            default: tx = w / 2; ty = h / 2;
                        }
                        ctx.strokeText(text, tx, ty);
                        ctx.fillText(text, tx, ty);
                        finalize(canvas, 'image/png', 'png');
                        return;
                    }

                    // --- Favicon ---
                    if (config.isFavicon) {
                        const size = parseInt(faviconSize.value) || 32;
                        canvas.width = size; canvas.height = size;
                        ctx.drawImage(img, 0, 0, size, size);
                        finalize(canvas, 'image/png', 'png');
                        return;
                    }

                    // --- Format converters & compressor ---
                    canvas.width = w; canvas.height = h;
                    if (config.needsWhiteBg) {
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(0, 0, w, h);
                    }
                    ctx.drawImage(img, 0, 0);

                    const quality = config.hasQuality ? (parseInt(qualitySlider.value) || 90) / 100 : undefined;
                    finalize(canvas, config.mime, config.ext, quality);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        function finalize(canvas, mime, ext, quality) {
            if (quality !== undefined) {
                convertedDataUrl = canvas.toDataURL(mime, quality);
            } else {
                convertedDataUrl = canvas.toDataURL(mime);
            }
            convertedPreview.src = convertedDataUrl;

            // Estimate file size from base64
            const header = convertedDataUrl.indexOf(',') + 1;
            const base64Len = convertedDataUrl.length - header;
            const sizeBytes = (base64Len * 3) / 4;
            document.getElementById('newSize').textContent = formatFileSize(sizeBytes);
        }

        function getOutputExt() {
            if (config.ext) return config.ext;
            if (config.isResizer || config.isFlipper || config.isRotator || config.isCropper || config.isWatermark || config.isFavicon) return 'png';
            return 'png';
        }
    }

    // ========================
    // QR Code Generator
    // ========================
    function buildQRTool(area) {
        area.innerHTML = `
        <div class="img-tool-upload-area" id="qrInputArea" style="cursor:default;">
            <div class="img-tool-upload-icon">📱</div>
            <div class="img-tool-upload-text">Enter text or URL to generate a QR code</div>
            <div style="margin-top:15px; width:100%; max-width:400px;">
                <input type="text" id="qrText" class="form-control" placeholder="Enter URL or text..." style="text-align:center;">
            </div>
            <div style="margin-top:10px;">
                <label style="font-size:13px; color:#666;">Size:
                    <select id="qrSize" class="form-control" style="display:inline-block; width:auto; margin-left:5px;">
                        <option value="150">150×150</option>
                        <option value="250" selected>250×250</option>
                        <option value="400">400×400</option>
                        <option value="600">600×600</option>
                    </select>
                </label>
            </div>
            <div style="margin-top:15px;">
                <button class="btn btn-gradient" id="qrGenBtn">Generate QR Code</button>
            </div>
        </div>
        <div id="qrResult" style="display:none; text-align:center; margin-top:20px;">
            <img id="qrImage" style="max-width:100%; border-radius:10px; border:2px solid #e0e0e0;" alt="QR Code">
            <div class="img-tool-buttons" style="margin-top:20px;">
                <a class="btn btn-gradient" id="qrDownload" download="qr-code.png">⬇ Download QR Code</a>
                <button class="btn btn-secondary" id="qrReset">Generate Another</button>
            </div>
        </div>`;

        document.getElementById('qrGenBtn').addEventListener('click', () => {
            const text = document.getElementById('qrText').value;
            if (!text) { alert('Please enter text or URL.'); return; }
            const size = document.getElementById('qrSize').value;
            const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
            document.getElementById('qrImage').src = url;
            document.getElementById('qrDownload').href = url;
            document.getElementById('qrResult').style.display = 'block';
        });

        document.getElementById('qrReset').addEventListener('click', () => {
            document.getElementById('qrText').value = '';
            document.getElementById('qrResult').style.display = 'none';
        });
    }

    // ========================
    // Image to Base64
    // ========================
    function buildBase64Tool(area, config) {
        area.innerHTML = `
        <div class="img-tool-upload-area" id="uploadArea">
            <div class="img-tool-upload-icon">📁</div>
            <div class="img-tool-upload-text">Click to upload or drag and drop</div>
            <div class="img-tool-upload-hint">${config.acceptLabel}</div>
            <input type="file" id="fileInput" accept="${config.accept}" style="display:none;" />
        </div>
        <div id="base64Result" style="display:none; margin-top:20px;">
            <div class="img-tool-preview-container">
                <div class="img-tool-preview-box">
                    <div class="img-tool-preview-label">Uploaded Image</div>
                    <img id="originalPreview" class="img-tool-preview-image" alt="Original">
                </div>
            </div>
            <div class="img-tool-file-info">
                <div class="img-tool-info-row"><span class="img-tool-info-label">File:</span><span id="origName">-</span></div>
                <div class="img-tool-info-row"><span class="img-tool-info-label">Size:</span><span id="origSize">-</span></div>
                <div class="img-tool-info-row"><span class="img-tool-info-label">Base64 length:</span><span id="b64Len">-</span></div>
            </div>
            <div style="margin-top:15px;">
                <label style="font-weight:600; font-size:14px; color:#333;">Base64 Output</label>
                <textarea id="b64Output" class="form-control" rows="6" readonly style="margin-top:8px; font-family:monospace; font-size:12px;"></textarea>
            </div>
            <div class="img-tool-buttons" style="margin-top:20px;">
                <button class="btn btn-gradient" id="copyB64">📋 Copy Base64</button>
                <button class="btn btn-secondary" id="resetB64">Upload New Image</button>
            </div>
        </div>`;

        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragover'); });
        uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault(); uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files[0]) handleB64(e.dataTransfer.files[0]);
        });
        fileInput.addEventListener('change', (e) => { if (e.target.files[0]) handleB64(e.target.files[0]); });

        document.getElementById('copyB64').addEventListener('click', function () {
            const textarea = document.getElementById('b64Output');
            textarea.select();
            document.execCommand('copy');
            this.textContent = '✅ Copied!';
            setTimeout(() => this.textContent = '📋 Copy Base64', 2000);
        });

        document.getElementById('resetB64').addEventListener('click', () => {
            fileInput.value = '';
            document.getElementById('base64Result').style.display = 'none';
            uploadArea.style.display = '';
        });

        function handleB64(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target.result;
                document.getElementById('originalPreview').src = dataUrl;
                document.getElementById('origName').textContent = file.name;
                document.getElementById('origSize').textContent = formatFileSize(file.size);
                document.getElementById('b64Output').value = dataUrl;
                document.getElementById('b64Len').textContent = dataUrl.length.toLocaleString() + ' characters';
                uploadArea.style.display = 'none';
                document.getElementById('base64Result').style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    }

    // ========================
    // Color Extractor
    // ========================
    function buildColorExtractTool(area, config) {
        area.innerHTML = `
        <div class="img-tool-upload-area" id="uploadArea">
            <div class="img-tool-upload-icon">📁</div>
            <div class="img-tool-upload-text">Click to upload or drag and drop</div>
            <div class="img-tool-upload-hint">${config.acceptLabel}</div>
            <input type="file" id="fileInput" accept="${config.accept}" style="display:none;" />
        </div>
        <div id="colorResult" style="display:none; margin-top:20px;">
            <div class="img-tool-preview-container">
                <div class="img-tool-preview-box">
                    <div class="img-tool-preview-label">Uploaded Image</div>
                    <img id="originalPreview" class="img-tool-preview-image" alt="Original">
                </div>
            </div>
            <div style="margin-top:20px;">
                <div class="img-tool-preview-label">Dominant Colors</div>
                <div id="colorSwatches" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;"></div>
            </div>
            <div class="img-tool-buttons" style="margin-top:20px;">
                <button class="btn btn-secondary" id="resetColor">Upload New Image</button>
            </div>
        </div>`;

        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragover'); });
        uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault(); uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files[0]) handleColor(e.dataTransfer.files[0]);
        });
        fileInput.addEventListener('change', (e) => { if (e.target.files[0]) handleColor(e.target.files[0]); });

        document.getElementById('resetColor').addEventListener('click', () => {
            fileInput.value = '';
            document.getElementById('colorResult').style.display = 'none';
            uploadArea.style.display = '';
        });

        function handleColor(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    document.getElementById('originalPreview').src = e.target.result;
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width; canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    const data = ctx.getImageData(0, 0, img.width, img.height).data;

                    // Sample every 20th pixel for speed, quantize to reduce noise
                    const colors = {};
                    for (let i = 0; i < data.length; i += 80) {
                        const r = Math.round(data[i] / 16) * 16;
                        const g = Math.round(data[i + 1] / 16) * 16;
                        const b = Math.round(data[i + 2] / 16) * 16;
                        const hex = '#' + [r, g, b].map(x => Math.min(x, 255).toString(16).padStart(2, '0')).join('');
                        colors[hex] = (colors[hex] || 0) + 1;
                    }
                    const sorted = Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 12);
                    const swatches = document.getElementById('colorSwatches');
                    swatches.innerHTML = sorted.map(([color]) => `
                        <div style="display:flex; flex-direction:column; align-items:center; cursor:pointer;" onclick="navigator.clipboard.writeText('${color}'); this.querySelector('span').textContent='Copied!';">
                            <div style="width:60px; height:60px; background:${color}; border-radius:10px; border:2px solid #e0e0e0;"></div>
                            <span style="font-size:11px; color:#666; margin-top:4px; font-family:monospace;">${color}</span>
                        </div>`).join('');

                    uploadArea.style.display = 'none';
                    document.getElementById('colorResult').style.display = 'block';
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    // Utility
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }
});
