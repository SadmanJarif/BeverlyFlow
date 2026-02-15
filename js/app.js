/* ============================================
   Beverly Tools – Shared Application Logic
   Header, Footer, Navigation, Search, Cookie
   ============================================ */

// #region agent log
function _dbg(payload) {
  var entry = { ...payload, timestamp: Date.now() };
  try {
    fetch('http://127.0.0.1:7243/ingest/164090dc-eb94-440b-a5ed-6682a0180b33', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) }).catch(function() {});
  } catch (e) {}
  try {
    var key = 'beverlyDebugLog';
    var cur = localStorage.getItem(key);
    var arr = cur ? JSON.parse(cur) : [];
    arr.push(entry);
    if (arr.length > 100) arr = arr.slice(-80);
    localStorage.setItem(key, JSON.stringify(arr));
  } catch (e2) {}
}
// #endregion

// ============================================
// Tool Registry (all 100+ tools)
// ============================================
const TOOLS = [
  // Generators
  { name: 'Contact Us Form Generator', slug: 'contact-form-generator', category: 'Generators', categorySlug: 'generators', icon: '📋', desc: 'Generate a professional contact form for your website with custom fields and styling.' },
  { name: 'Contact Us Page Generator', slug: 'contact-page-generator', category: 'Generators', categorySlug: 'generators', icon: '📄', desc: 'Create a complete contact us page with your business details and contact information.' },
  { name: 'About Us Page Generator', slug: 'about-us-page-generator', category: 'Generators', categorySlug: 'generators', icon: '👥', desc: 'Build a professional about us page for your website with mission, vision, and team details.' },
  { name: 'Affiliate Disclosure Generator', slug: 'affiliate-disclosure-generator', category: 'Generators', categorySlug: 'generators', icon: '🤝', desc: 'Generate an FTC-compliant affiliate disclosure page for your website.' },
  { name: 'DMCA Policy Generator', slug: 'dmca-policy-generator', category: 'Generators', categorySlug: 'generators', icon: '🛡️', desc: 'Create a DMCA policy page to protect your content from copyright infringement.' },
  { name: 'Cookie Policy Generator', slug: 'cookie-policy-generator', category: 'Generators', categorySlug: 'generators', icon: '🍪', desc: 'Generate a GDPR-compliant cookie policy for your website.' },
  { name: 'Privacy Policy Generator', slug: 'privacy-policy-generator', category: 'Generators', categorySlug: 'generators', icon: '🔒', desc: 'Create a comprehensive privacy policy that covers data collection and usage.' },
  { name: 'Disclaimer Generator', slug: 'disclaimer-generator', category: 'Generators', categorySlug: 'generators', icon: '⚠️', desc: 'Generate a legal disclaimer to limit your liability and protect your website.' },
  { name: 'Terms and Conditions Generator', slug: 'terms-and-conditions-generator', category: 'Generators', categorySlug: 'generators', icon: '📜', desc: 'Create comprehensive terms and conditions for your website or application.' },

  // Image Tools
  { name: 'Image Compressor', slug: 'image-compressor', category: 'Image Tools', categorySlug: 'image-tools', icon: '🗜️', desc: 'Compress images to reduce file size without losing quality.' },
  { name: 'PNG to JPG', slug: 'png-to-jpg', category: 'Image Tools', categorySlug: 'image-tools', icon: '🖼️', desc: 'Convert PNG images to JPG format quickly and for free.' },
  { name: 'PNG to WEBP', slug: 'png-to-webp', category: 'Image Tools', categorySlug: 'image-tools', icon: '🖼️', desc: 'Convert PNG images to WebP format for faster web loading.' },
  { name: 'JPG to PNG', slug: 'jpg-to-png', category: 'Image Tools', categorySlug: 'image-tools', icon: '🖼️', desc: 'Convert JPG images to PNG format with transparency support.' },
  { name: 'JPG to WEBP', slug: 'jpg-to-webp', category: 'Image Tools', categorySlug: 'image-tools', icon: '🖼️', desc: 'Convert JPG images to WebP for optimized web performance.' },
  { name: 'WEBP to PNG', slug: 'webp-to-png', category: 'Image Tools', categorySlug: 'image-tools', icon: '🖼️', desc: 'Convert WebP images to PNG format for wider compatibility.' },
  { name: 'WEBP to JPG', slug: 'webp-to-jpg', category: 'Image Tools', categorySlug: 'image-tools', icon: '🖼️', desc: 'Convert WebP images to JPG format easily.' },
  { name: 'Image Resizer', slug: 'image-resizer', category: 'Image Tools', categorySlug: 'image-tools', icon: '📐', desc: 'Resize images to any dimension while maintaining quality.' },
  { name: 'Image Cropper', slug: 'image-cropper', category: 'Image Tools', categorySlug: 'image-tools', icon: '✂️', desc: 'Crop images to remove unwanted areas and focus on what matters.' },
  { name: 'Image to Base64', slug: 'image-to-base64', category: 'Image Tools', categorySlug: 'image-tools', icon: '🔣', desc: 'Convert images to Base64 encoded strings for embedding.' },
  { name: 'SVG to PNG', slug: 'svg-to-png', category: 'Image Tools', categorySlug: 'image-tools', icon: '🎨', desc: 'Convert SVG vector images to PNG raster format.' },
  { name: 'QR Code Generator', slug: 'qr-code-generator', category: 'Image Tools', categorySlug: 'image-tools', icon: '📱', desc: 'Generate QR codes for URLs, text, and more.' },
  { name: 'Image Color Extractor', slug: 'image-color-extractor', category: 'Image Tools', categorySlug: 'image-tools', icon: '🎨', desc: 'Extract dominant colors from any image.' },
  { name: 'Image Watermark', slug: 'image-watermark', category: 'Image Tools', categorySlug: 'image-tools', icon: '💧', desc: 'Add text or image watermarks to protect your images.' },
  { name: 'Image Flipper', slug: 'image-flipper', category: 'Image Tools', categorySlug: 'image-tools', icon: '🔄', desc: 'Flip images horizontally or vertically.' },
  { name: 'Image Rotator', slug: 'image-rotator', category: 'Image Tools', categorySlug: 'image-tools', icon: '🔃', desc: 'Rotate images by any angle.' },
  { name: 'Favicon Generator', slug: 'favicon-generator', category: 'Image Tools', categorySlug: 'image-tools', icon: '⭐', desc: 'Generate favicons from images for your website.' },

  // Text Tools
  { name: 'Word Counter', slug: 'word-counter', category: 'Text Tools', categorySlug: 'text-tools', icon: '📝', desc: 'Count words, characters, sentences, and paragraphs in your text.' },
  { name: 'Character Counter', slug: 'character-counter', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔤', desc: 'Count characters with and without spaces in real-time.' },
  { name: 'Case Converter', slug: 'case-converter', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔠', desc: 'Convert text between uppercase, lowercase, title case, and more.' },
  { name: 'Text to Slug', slug: 'text-to-slug', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔗', desc: 'Convert text to URL-friendly slugs for user-friendly links.' },
  { name: 'Remove Line Breaks', slug: 'remove-line-breaks', category: 'Text Tools', categorySlug: 'text-tools', icon: '➡️', desc: 'Remove line breaks and extra whitespace from your text.' },
  { name: 'Duplicate Line Remover', slug: 'duplicate-line-remover', category: 'Text Tools', categorySlug: 'text-tools', icon: '🗑️', desc: 'Remove duplicate lines from your text instantly.' },
  { name: 'Random Text Generator', slug: 'random-text-generator', category: 'Text Tools', categorySlug: 'text-tools', icon: '🎲', desc: 'Generate random text, words, or sentences for testing.' },
  { name: 'Lorem Ipsum Generator', slug: 'lorem-ipsum-generator', category: 'Text Tools', categorySlug: 'text-tools', icon: '📃', desc: 'Generate placeholder Lorem Ipsum text for design mockups.' },
  { name: 'URL Encoder / Decoder', slug: 'url-encoder-decoder', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔗', desc: 'Encode or decode URLs for safe transmission.' },
  { name: 'Base64 Encoder / Decoder', slug: 'base64-encoder-decoder', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔐', desc: 'Encode or decode Base64 strings instantly.' },
  { name: 'Binary Converter', slug: 'binary-converter', category: 'Text Tools', categorySlug: 'text-tools', icon: '0️⃣', desc: 'Convert text to binary and binary to text.' },
  { name: 'JSON Formatter', slug: 'json-formatter', category: 'Text Tools', categorySlug: 'text-tools', icon: '{ }', desc: 'Format, validate, and beautify JSON data.' },
  { name: 'HTML Formatter', slug: 'html-formatter', category: 'Text Tools', categorySlug: 'text-tools', icon: '🌐', desc: 'Format and beautify HTML code for readability.' },
  { name: 'CSS Minifier', slug: 'css-minifier', category: 'Text Tools', categorySlug: 'text-tools', icon: '🎨', desc: 'Minify CSS to reduce file size and improve load times.' },
  { name: 'JS Minifier', slug: 'js-minifier', category: 'Text Tools', categorySlug: 'text-tools', icon: '⚡', desc: 'Minify JavaScript code to reduce file size.' },
  { name: 'Text Repeater', slug: 'text-repeater', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔁', desc: 'Repeat any text multiple times with custom separators.' },
  { name: 'Text Reverser', slug: 'text-reverser', category: 'Text Tools', categorySlug: 'text-tools', icon: '🔄', desc: 'Reverse any text string instantly.' },
  { name: 'String Length Calculator', slug: 'string-length-calculator', category: 'Text Tools', categorySlug: 'text-tools', icon: '📏', desc: 'Calculate the exact length of any string.' },
  { name: 'Text to HTML', slug: 'text-to-html', category: 'Text Tools', categorySlug: 'text-tools', icon: '🌐', desc: 'Convert plain text to HTML with paragraph tags.' },
  { name: 'HTML to Text', slug: 'html-to-text', category: 'Text Tools', categorySlug: 'text-tools', icon: '📝', desc: 'Strip HTML tags and extract plain text content.' },

  // Calculator Tools
  { name: 'BMI Calculator', slug: 'bmi-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '⚖️', desc: 'Calculate your Body Mass Index and check your weight status.' },
  { name: 'Age Calculator', slug: 'age-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '🎂', desc: 'Calculate your exact age in years, months, and days.' },
  { name: 'Loan Calculator', slug: 'loan-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '🏦', desc: 'Calculate monthly loan payments with interest rates.' },
  { name: 'Percentage Calculator', slug: 'percentage-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '📊', desc: 'Calculate percentages, increases, decreases, and ratios.' },
  { name: 'GST Calculator', slug: 'gst-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '🧾', desc: 'Calculate GST amounts for inclusive and exclusive prices.' },
  { name: 'EMI Calculator', slug: 'emi-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '💰', desc: 'Calculate Equated Monthly Installments for loans.' },
  { name: 'Time Zone Converter', slug: 'time-zone-converter', category: 'Calculators', categorySlug: 'calculators', icon: '🌍', desc: 'Convert time between different time zones worldwide.' },
  { name: 'Unit Converter', slug: 'unit-converter', category: 'Calculators', categorySlug: 'calculators', icon: '📏', desc: 'Convert between length, weight, temperature, and more.' },
  { name: 'Discount Calculator', slug: 'discount-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '🏷️', desc: 'Calculate discount amounts and final prices.' },
  { name: 'Tip Calculator', slug: 'tip-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '💵', desc: 'Calculate tips and split bills easily.' },
  { name: 'Compound Interest Calculator', slug: 'compound-interest-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '📈', desc: 'Calculate compound interest on your investments.' },
  { name: 'Fuel Cost Calculator', slug: 'fuel-cost-calculator', category: 'Calculators', categorySlug: 'calculators', icon: '⛽', desc: 'Calculate fuel costs for any trip distance.' },


  // Developer Tools
  { name: 'UUID Generator', slug: 'uuid-generator', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🔑', desc: 'Generate unique UUIDs (v4) for your applications.' },
  { name: 'Password Generator', slug: 'password-generator', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🔒', desc: 'Generate secure, random passwords with custom options.' },
  { name: 'Color Picker', slug: 'color-picker', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🎨', desc: 'Pick colors and get HEX, RGB, and HSL values.' },
  { name: 'HEX to RGB', slug: 'hex-to-rgb', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🎨', desc: 'Convert HEX color codes to RGB values.' },
  { name: 'RGB to HEX', slug: 'rgb-to-hex', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🎨', desc: 'Convert RGB color values to HEX codes.' },
  { name: 'Regex Tester', slug: 'regex-tester', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🧪', desc: 'Test and debug regular expressions with real-time matching.' },
  { name: 'JWT Decoder', slug: 'jwt-decoder', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🔓', desc: 'Decode and inspect JSON Web Tokens (JWT).' },
  { name: 'Markdown to HTML', slug: 'markdown-to-html', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '📝', desc: 'Convert Markdown text to HTML code instantly.' },
  { name: 'HTML to Markdown', slug: 'html-to-markdown', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '📄', desc: 'Convert HTML code to Markdown format.' },
  { name: 'Unix Timestamp Converter', slug: 'unix-timestamp-converter', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '⏰', desc: 'Convert between Unix timestamps and human-readable dates.' },
  { name: 'Hash Generator', slug: 'hash-generator', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '#️⃣', desc: 'Generate MD5, SHA-1, SHA-256 hashes from text.' },
  { name: 'CSS Gradient Generator', slug: 'css-gradient-generator', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🌈', desc: 'Create beautiful CSS gradients with a visual editor.' },
  { name: 'Box Shadow Generator', slug: 'box-shadow-generator', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🔲', desc: 'Generate CSS box-shadow values with live preview.' },
  { name: 'Lorem Picsum Generator', slug: 'lorem-picsum-generator', category: 'Developer Tools', categorySlug: 'dev-tools', icon: '🖼️', desc: 'Generate placeholder image URLs for development.' },


  // Converter Tools
  { name: 'Temperature Converter', slug: 'temperature-converter', category: 'Converters', categorySlug: 'converters', icon: '🌡️', desc: 'Convert between Celsius, Fahrenheit, and Kelvin.' },
  { name: 'Length Converter', slug: 'length-converter', category: 'Converters', categorySlug: 'converters', icon: '📏', desc: 'Convert between meters, feet, inches, miles, and more.' },
  { name: 'Weight Converter', slug: 'weight-converter', category: 'Converters', categorySlug: 'converters', icon: '⚖️', desc: 'Convert between kg, pounds, ounces, grams, and more.' },
  { name: 'Speed Converter', slug: 'speed-converter', category: 'Converters', categorySlug: 'converters', icon: '🏎️', desc: 'Convert between mph, km/h, m/s, knots, and more.' },
  { name: 'Data Size Converter', slug: 'data-size-converter', category: 'Converters', categorySlug: 'converters', icon: '💾', desc: 'Convert between bytes, KB, MB, GB, TB, and more.' },
  { name: 'Number Base Converter', slug: 'number-base-converter', category: 'Converters', categorySlug: 'converters', icon: '🔢', desc: 'Convert numbers between binary, octal, decimal, and hex.' },
  { name: 'Roman Numeral Converter', slug: 'roman-numeral-converter', category: 'Converters', categorySlug: 'converters', icon: '🏛️', desc: 'Convert between Roman numerals and decimal numbers.' },
  { name: 'Color Converter', slug: 'color-converter', category: 'Converters', categorySlug: 'converters', icon: '🎨', desc: 'Convert between HEX, RGB, HSL, and CMYK color formats.' },
  { name: 'Angle Converter', slug: 'angle-converter', category: 'Converters', categorySlug: 'converters', icon: '📐', desc: 'Convert between degrees, radians, and gradians.' },
  { name: 'Area Converter', slug: 'area-converter', category: 'Converters', categorySlug: 'converters', icon: '🔲', desc: 'Convert between sq meters, sq feet, acres, hectares.' },
  { name: 'Volume Converter', slug: 'volume-converter', category: 'Converters', categorySlug: 'converters', icon: '🧊', desc: 'Convert between liters, gallons, cups, and more.' },
  { name: 'Pressure Converter', slug: 'pressure-converter', category: 'Converters', categorySlug: 'converters', icon: '🔧', desc: 'Convert between PSI, bar, atm, Pascal, and more.' },
  { name: 'Energy Converter', slug: 'energy-converter', category: 'Converters', categorySlug: 'converters', icon: '⚡', desc: 'Convert between joules, calories, BTU, and kWh.' },
  { name: 'Time Converter', slug: 'time-converter', category: 'Converters', categorySlug: 'converters', icon: '⏱️', desc: 'Convert between seconds, minutes, hours, days, weeks, and more.' },

  // Energy Calculators
  { name: 'Solar Panel Calculator', slug: 'solar-panel-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '☀️', desc: 'Calculate how many solar panels you need based on energy usage.' },
  { name: 'Solar ROI Calculator', slug: 'solar-roi-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '💰', desc: 'Calculate return on investment for solar panel installation.' },
  { name: 'Solar Savings Calculator', slug: 'solar-savings-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🏠', desc: 'Estimate monthly and yearly savings from solar panels.' },
  { name: 'Solar Battery Calculator', slug: 'solar-battery-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🔋', desc: 'Size battery storage for your solar energy system.' },
  { name: 'Solar Panel Angle Calculator', slug: 'solar-panel-angle-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '📐', desc: 'Calculate optimal tilt angle for solar panels by latitude.' },
  { name: 'Wind Energy Calculator', slug: 'wind-energy-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '💨', desc: 'Calculate energy output from wind turbines.' },
  { name: 'Wind Turbine Size Calculator', slug: 'wind-turbine-size-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🌀', desc: 'Determine the right turbine size for your energy needs.' },
  { name: 'Wind Speed Power Calculator', slug: 'wind-speed-power-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🌬️', desc: 'Calculate power output at different wind speeds.' },
  { name: 'Hydro Power Calculator', slug: 'hydro-power-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🌊', desc: 'Calculate hydroelectric power potential from water flow.' },
  { name: 'Electricity Cost Calculator', slug: 'electricity-cost-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '💡', desc: 'Calculate electricity costs from usage and rate.' },
  { name: 'Energy Consumption Calculator', slug: 'energy-consumption-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🔌', desc: 'Calculate total energy consumption of your appliances.' },
  { name: 'Carbon Footprint Calculator', slug: 'carbon-footprint-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🌍', desc: 'Estimate CO₂ emissions from your energy usage.' },
  { name: 'LED Savings Calculator', slug: 'led-savings-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '💡', desc: 'Calculate savings from switching to LED lighting.' },
  { name: 'AC Energy Cost Calculator', slug: 'ac-energy-cost-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '❄️', desc: 'Calculate air conditioning running costs.' },
  { name: 'EV Charging Cost Calculator', slug: 'ev-charging-cost-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '🚗', desc: 'Calculate electric vehicle charging costs.' },
  { name: 'Power Generator Size Calculator', slug: 'power-generator-size-calculator', category: 'Energy Calculators', categorySlug: 'energy-calculators', icon: '⚡', desc: 'Calculate the right generator size for backup power.' },
];

// ============================================
// Categories
// ============================================
const CATEGORIES = [
  { name: 'Generators', slug: 'generators', icon: '⚡', desc: 'Generate legal pages, disclaimers, and other website content.', badge: 'badge-generators' },
  { name: 'Image Tools', slug: 'image-tools', icon: '🖼️', desc: 'Compress, convert and transform images for free.', badge: 'badge-image' },
  { name: 'Text Tools', slug: 'text-tools', icon: '📝', desc: 'Count, format, convert, and manipulate text.', badge: 'badge-text' },
  { name: 'Calculators', slug: 'calculators', icon: '🧮', desc: 'Calculate BMI, loans, tips, and much more.', badge: 'badge-calculator' },
  { name: 'Developer Tools', slug: 'dev-tools', icon: '💻', desc: 'UUID, passwords, colors, regex, and more for developers.', badge: 'badge-dev' },
  { name: 'Converters', slug: 'converters', icon: '🔄', desc: 'Convert units, numbers, and formats easily.', badge: 'badge-converter' },
  { name: 'Energy Calculators', slug: 'energy-calculators', icon: '🌱', desc: 'Solar, wind, hydro & energy efficiency calculators.', badge: 'badge-energy' },
];

// ============================================
// Detect base path (for correct linking)
// ============================================
function getBasePath() {
  const path = window.location.pathname;
  // Anchor on /tools/ or /pages/ to avoid file:// depth issues
  const toolsIdx = path.indexOf('/tools/');
  if (toolsIdx !== -1) {
    const afterTools = path.substring(toolsIdx + 7);
    const segments = afterTools.split('/').filter(x => x);
    if (segments.length >= 2) return '../../';  // /tools/category/tool.html
    if (segments.length >= 1) return '../';      // /tools/category/index.html
    return '../';                                // /tools/index.html
  }
  if (path.indexOf('/pages/') !== -1) return '../';
  return './';
}

const BASE = getBasePath();

// ============================================
// Inject Header
// ============================================
function renderHeader() {
  const currentPath = window.location.pathname;
  const isActive = (p) => currentPath.includes(p) ? 'active' : '';

  const headerHTML = `
  <header class="header" id="header">
    <div class="header-inner">
      <a href="${BASE}index.html" class="header-logo">
        <img src="${BASE}Logo.png" alt="Beverly Tools" height="44">
      </a>
      <nav class="header-nav" id="desktopNav">
        <a href="${BASE}index.html" class="${isActive('index') || currentPath.endsWith('/') ? 'active' : ''}">Home</a>
        <a href="${BASE}tools/index.html">All Tools</a>
        <a href="${BASE}tools/image-tools/index.html" class="${isActive('image-tools')}">Image Tools</a>
        <a href="${BASE}tools/generators/index.html" class="${isActive('generators')}">Generators</a>
        <a href="${BASE}tools/converters/index.html" class="${isActive('converters')}">Converters</a>
        <a href="${BASE}tools/dev-tools/index.html" class="${isActive('dev-tools')}">Developers</a>
        <a href="${BASE}pages/about.html" class="${isActive('about')}">About</a>
        <a href="${BASE}pages/contact.html" class="${isActive('contact')}">Contact</a>
      </nav>
      <button type="button" class="hamburger" id="hamburger" aria-label="Toggle Menu">
        <svg class="hamburger-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
        <svg class="close-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      </button>
    </div>
    <!-- Mobile dropdown menu -->
    <div class="mobile-nav" id="mobileNav">
      <a href="${BASE}index.html">Home</a>
      <a href="${BASE}tools/index.html">All Tools</a>
      <a href="${BASE}tools/image-tools/index.html">Image Tools</a>
      <a href="${BASE}tools/generators/index.html">Generators</a>
      <a href="${BASE}tools/text-tools/index.html">Text Tools</a>
      <a href="${BASE}tools/calculators/index.html">Calculators</a>
      <a href="${BASE}tools/converters/index.html">Converters</a>
      <a href="${BASE}tools/dev-tools/index.html">Developer Tools</a>

      <a href="${BASE}pages/blog.html">Blog</a>
      <a href="${BASE}pages/about.html">About</a>
      <a href="${BASE}pages/contact.html">Contact</a>
    </div>
  </header>`;

  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  setupMobileMenu();
  setupStickyHeader();
}

// ============================================
// Inject Footer
// ============================================
function renderFooter() {
  const footerHTML = `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="footer-logo">
            <img src="${BASE}Logo Light.png" alt="Beverly Tools" height="44">
          </div>
          <p>Beverly Tools offers 100% free online tools for everyday tasks. No signup required, no usage limits. From text tools to calculators, image converters and more – everything you need in one place.</p>
        </div>
        <div class="footer-col">
          <h4>Tools</h4>
          <a href="${BASE}tools/generators/index.html">Generators</a>
          <a href="${BASE}tools/image-tools/index.html">Image Tools</a>
          <a href="${BASE}tools/text-tools/index.html">Text Tools</a>
          <a href="${BASE}tools/calculators/index.html">Calculators</a>
          <a href="${BASE}tools/dev-tools/index.html">Developer Tools</a>

          <a href="${BASE}tools/converters/index.html">Converters</a>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="${BASE}pages/about.html">About Us</a>
          <a href="${BASE}pages/contact.html">Contact Us</a>
          <a href="${BASE}pages/blog.html">Blog</a>
        </div>
        <div class="footer-col">
          <h4>Legal</h4>
          <a href="${BASE}pages/privacy-policy.html">Privacy Policy</a>
          <a href="${BASE}pages/terms.html">Terms & Conditions</a>
          <a href="${BASE}pages/cookie-policy.html">Cookie Policy</a>
          <a href="${BASE}pages/dmca.html">DMCA Policy</a>
          <a href="${BASE}pages/disclaimer.html">Disclaimer</a>
          <a href="${BASE}pages/affiliate-disclosure.html">Affiliate Disclosure</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Beverly Tools. All rights reserved.</span>
        <div class="footer-bottom-links">
          <a href="${BASE}pages/privacy-policy.html">Privacy</a>
          <a href="${BASE}pages/terms.html">Terms</a>
          <a href="${BASE}pages/cookie-policy.html">Cookies</a>
          <a href="${BASE}pages/dmca.html">DMCA</a>
        </div>
      </div>
    </div>
  </footer>`;

  document.body.insertAdjacentHTML('beforeend', footerHTML);
}

// ============================================
// Cookie Consent
// ============================================
function renderCookieConsent() {
  if (localStorage.getItem('bf_cookies_accepted')) return;

  const html = `
  <div class="cookie-consent active" id="cookieConsent">
    <div class="cookie-inner">
      <p>We use cookies to enhance your experience. By continuing to use this site, you agree to our <a href="${BASE}pages/cookie-policy.html">Cookie Policy</a>.</p>
      <div class="cookie-btns">
        <button class="btn btn-sm btn-gradient" onclick="acceptCookies()">Accept</button>
        <button class="btn btn-sm btn-outline" onclick="declineCookies()">Decline</button>
      </div>
    </div>
  </div>`;

  document.body.insertAdjacentHTML('beforeend', html);
}

function acceptCookies() {
  localStorage.setItem('bf_cookies_accepted', 'true');
  document.getElementById('cookieConsent').classList.remove('active');
}

function declineCookies() {
  localStorage.setItem('bf_cookies_accepted', 'declined');
  document.getElementById('cookieConsent').classList.remove('active');
}

// ============================================
// Mobile Menu – overlay only exists when menu is open (never blocks touch when closed)
// ============================================
function setupMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const header = document.getElementById('header');

  if (!hamburger || !header) return;

  function closeMenu() {
    header.classList.remove('menu-open');
    const overlay = document.getElementById('mobileOverlay');
    // #region agent log
    _dbg({ location: 'app.js:closeMenu', message: 'closeMenu', data: { overlayExisted: !!overlay }, hypothesisId: 'H3' });
    // #endregion
    if (overlay) overlay.remove();
  }

  function openMenu() {
    header.classList.add('menu-open');
    const overlay = document.createElement('div');
    overlay.id = 'mobileOverlay';
    overlay.className = 'mobile-nav-overlay active';
    overlay.setAttribute('aria-hidden', 'false');
    header.parentNode.insertBefore(overlay, header.nextSibling);
    overlay.addEventListener('click', closeMenu);
    // #region agent log
    _dbg({ location: 'app.js:openMenu', message: 'openMenu', data: { overlayCreated: true }, hypothesisId: 'H3' });
    // #endregion
  }

  hamburger.addEventListener('click', (e) => {
    e.preventDefault();
    if (header.classList.contains('menu-open')) closeMenu();
    else openMenu();
  });

  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });

  window.addEventListener('orientationchange', closeMenu);
  window.addEventListener('resize', () => {
    if (window.matchMedia('(min-width: 1024px)').matches) closeMenu();
  });
}

// ============================================
// Sticky Header
// ============================================
function setupStickyHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  });
}

// ============================================
// Search functionality
// ============================================
function setupSearch(inputId, resultsId) {
  const input = document.getElementById(inputId);
  const results = document.getElementById(resultsId);
  if (!input || !results) return;

  input.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (query.length < 2) {
      results.classList.remove('active');
      results.innerHTML = '';
      return;
    }

    const matches = TOOLS.filter(t =>
      t.name.toLowerCase().includes(query) ||
      t.category.toLowerCase().includes(query) ||
      t.desc.toLowerCase().includes(query)
    ).slice(0, 8);

    if (matches.length === 0) {
      results.innerHTML = '<div class="search-result-item"><span>No tools found</span></div>';
    } else {
      results.innerHTML = matches.map(t =>
        `<a href="${BASE}tools/${t.categorySlug}/${t.slug}.html" class="search-result-item">
          <span>${t.icon}</span>
          <span>${t.name}</span>
          <span class="tool-cat">${t.category}</span>
        </a>`
      ).join('');
    }
    results.classList.add('active');
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !results.contains(e.target)) {
      results.classList.remove('active');
    }
  });
}

// ============================================
// FAQ Accordion
// ============================================
function setupFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isActive = item.classList.contains('active');

      // Close all
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

      // Open clicked if it was closed
      if (!isActive) item.classList.add('active');
    });
  });
}

// ============================================
// Copy to Clipboard
// ============================================
function copyToClipboard(text, btnElement) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btnElement.textContent;
    btnElement.textContent = '✓ Copied!';
    btnElement.classList.add('copied');
    setTimeout(() => {
      btnElement.textContent = original;
      btnElement.classList.remove('copied');
    }, 2000);
  });
}

// ============================================
// Render Tool Cards
// ============================================
function renderToolCards(containerId, categorySlug, limit) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let tools = categorySlug ? TOOLS.filter(t => t.categorySlug === categorySlug) : TOOLS;
  if (limit) tools = tools.slice(0, limit);

  container.innerHTML = tools.map(t => `
    <a href="${BASE}tools/${t.categorySlug}/${t.slug}.html" class="tool-card">
      <div class="tool-card-icon">${t.icon}</div>
      <h3>${t.name}</h3>
      <p>${t.desc}</p>
      <div class="card-footer">
        <span class="category-badge ${CATEGORIES.find(c => c.slug === t.categorySlug)?.badge || ''}">${t.category}</span>
        <span class="use-tool">Use Tool →</span>
      </div>
    </a>
  `).join('');

  container.querySelectorAll('a.tool-card').forEach(function (card) {
    var href = card.getAttribute('href');
    if (!href || href === '#') return;
    function go() {
      window.location.href = href;
    }
    card.addEventListener('touchend', function (ev) {
      ev.preventDefault();
      go();
    }, { passive: false });
    card.addEventListener('click', function (ev) {
      if (ev.button === 0 && !ev.ctrlKey && !ev.metaKey) {
        ev.preventDefault();
        go();
      }
    });
  });
}

// ============================================
// Initialize
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  renderCookieConsent();
  setupFAQ();
  // #region agent log
  _dbg({ location: 'app.js:init', message: 'init', data: { overlayInDom: !!document.getElementById('mobileOverlay') }, hypothesisId: 'H3' });
  function _logTouch(ev) {
    var t = ev.target;
    var isContent = !!(t && (t.closest && (t.closest('.tool-card') || t.closest('.hero-search') || t.closest('.hero') || t.closest('.category-section') || t.closest('.btn') || t.closest('.why-card'))));
    _dbg({ location: 'app.js:touch', message: 'event', data: { type: ev.type, tag: t ? t.tagName : '', id: t ? (t.id || '') : '', cls: t && t.className ? String(t.className).slice(0, 80) : '', isContent: isContent, overlayInDom: !!document.getElementById('mobileOverlay') }, hypothesisId: 'H1' });
  }
  document.addEventListener('touchstart', _logTouch, true);
  document.addEventListener('touchend', _logTouch, true);
  document.addEventListener('click', _logTouch, true);
  // #endregion

  // Backup touch/click: use coordinates so we hit the element under the finger (not what captured the event)
  function _isContentLink(link) {
    if (!link || !link.href) return false;
    var href = link.getAttribute('href');
    if (!href || href === '#' || link.getAttribute('target') === '_blank') return false;
    try {
      if (new URL(link.href, window.location.origin).origin !== window.location.origin) return false;
    } catch (e) { return false; }
    return link.classList.contains('tool-card') || link.classList.contains('btn') || !!link.closest('.category-section a') || !!link.closest('.why-card') || !!link.closest('.cta-section a');
  }
  function _handleBackupTap(ev) {
    var x, y;
    if (ev.type === 'touchend' && ev.changedTouches && ev.changedTouches[0]) {
      x = ev.changedTouches[0].clientX;
      y = ev.changedTouches[0].clientY;
    } else if (ev.type === 'click' && ev.clientX != null && ev.button === 0 && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) {
      x = ev.clientX;
      y = ev.clientY;
    } else return;
    var header = document.getElementById('header');
    if (header) {
      var rect = header.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return;
      header.style.pointerEvents = 'none';
    }
    var el = document.elementFromPoint(x, y);
    if (header) header.style.pointerEvents = '';
    if (!el || !el.closest) return;
    var inSearch = el.closest('.hero-search');
    var input = inSearch && inSearch.querySelector('input');
    if (input) {
      ev.preventDefault();
      input.focus();
      return;
    }
    var link = el.closest('a[href]');
    if (!_isContentLink(link)) return;
    ev.preventDefault();
    window.location.href = link.href;
  }
  document.addEventListener('touchend', _handleBackupTap, true);
  document.addEventListener('click', _handleBackupTap, true);

  var heroSearchWrap = document.querySelector('.hero-search');
  var heroInput = document.getElementById('heroSearch');
  if (heroSearchWrap && heroInput) {
    function focusSearch(ev) {
      ev.preventDefault();
      heroInput.focus();
    }
    heroSearchWrap.addEventListener('touchend', focusSearch, { passive: false });
    heroSearchWrap.addEventListener('click', function (ev) {
      if (ev.target === heroInput) return;
      ev.preventDefault();
      heroInput.focus();
    });
  }
});
