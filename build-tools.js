const fs = require('fs');
const path = require('path');

const BASE = 'c:/Users/sadma/Desktop/BeverlyFlow/BeverlyFlow';

// Tool definitions with their logic
const tools = {
  generators: [
    { slug: 'privacy-policy-generator', name: 'Privacy Policy Generator', icon: '🔒', desc: 'Create a comprehensive privacy policy for your website.', fields: ['siteName', 'siteUrl', 'contactEmail', 'effectiveDate'], generate: 'privacyPolicy' },
    { slug: 'terms-and-conditions-generator', name: 'Terms and Conditions Generator', icon: '📜', desc: 'Create comprehensive terms and conditions.', fields: ['siteName', 'siteUrl', 'contactEmail', 'effectiveDate'], generate: 'termsConditions' },
    { slug: 'disclaimer-generator', name: 'Disclaimer Generator', icon: '⚠️', desc: 'Generate a legal disclaimer for your website.', fields: ['siteName', 'siteUrl', 'contactEmail', 'effectiveDate'], generate: 'disclaimer' },
    { slug: 'cookie-policy-generator', name: 'Cookie Policy Generator', icon: '🍪', desc: 'Generate a GDPR-compliant cookie policy.', fields: ['siteName', 'siteUrl', 'contactEmail', 'effectiveDate'], generate: 'cookiePolicy' },
    { slug: 'dmca-policy-generator', name: 'DMCA Policy Generator', icon: '🛡️', desc: 'Create a DMCA policy page.', fields: ['siteName', 'siteUrl', 'contactEmail', 'effectiveDate'], generate: 'dmcaPolicy' },
    { slug: 'about-us-page-generator', name: 'About Us Page Generator', icon: '👥', desc: 'Build a professional about us page.', fields: ['companyName', 'mission', 'vision', 'teamDesc'], generate: 'aboutPage' },
    { slug: 'contact-page-generator', name: 'Contact Us Page Generator', icon: '📄', desc: 'Create a complete contact us page.', fields: ['companyName', 'email', 'phone', 'address'], generate: 'contactPage' },
    { slug: 'contact-form-generator', name: 'Contact Us Form Generator', icon: '📋', desc: 'Generate a contact form with custom fields.', fields: ['formTitle', 'includePhone', 'includeSubject', 'buttonText'], generate: 'contactForm' },
    { slug: 'affiliate-disclosure-generator', name: 'Affiliate Disclosure Generator', icon: '🤝', desc: 'Generate an FTC-compliant affiliate disclosure.', fields: ['siteName', 'siteUrl', 'contactEmail', 'effectiveDate'], generate: 'affiliateDisclosure' },
  ],
  'image-tools': [
    { slug: 'image-compressor', name: 'Image Compressor', icon: '🗜️', desc: 'Compress images without losing quality.', type: 'image-canvas', action: 'compress' },
    { slug: 'png-to-jpg', name: 'PNG to JPG Converter', icon: '🖼️', desc: 'Convert PNG images to JPG format.', type: 'image-convert', from: 'png', to: 'jpeg' },
    { slug: 'png-to-webp', name: 'PNG to WEBP Converter', icon: '🖼️', desc: 'Convert PNG to WebP format.', type: 'image-convert', from: 'png', to: 'webp' },
    { slug: 'jpg-to-png', name: 'JPG to PNG Converter', icon: '🖼️', desc: 'Convert JPG to PNG format.', type: 'image-convert', from: 'jpeg', to: 'png' },
    { slug: 'jpg-to-webp', name: 'JPG to WEBP Converter', icon: '🖼️', desc: 'Convert JPG to WebP format.', type: 'image-convert', from: 'jpeg', to: 'webp' },
    { slug: 'webp-to-png', name: 'WEBP to PNG Converter', icon: '🖼️', desc: 'Convert WebP to PNG format.', type: 'image-convert', from: 'webp', to: 'png' },
    { slug: 'webp-to-jpg', name: 'WEBP to JPG Converter', icon: '🖼️', desc: 'Convert WebP to JPG format.', type: 'image-convert', from: 'webp', to: 'jpeg' },
    { slug: 'image-resizer', name: 'Image Resizer', icon: '📐', desc: 'Resize images to any dimension.', type: 'image-resize' },
    { slug: 'image-cropper', name: 'Image Cropper', icon: '✂️', desc: 'Crop images to remove unwanted areas.', type: 'image-crop' },
    { slug: 'image-to-base64', name: 'Image to Base64', icon: '🔣', desc: 'Convert images to Base64 strings.', type: 'image-base64' },
    { slug: 'svg-to-png', name: 'SVG to PNG', icon: '🎨', desc: 'Convert SVG to PNG format.', type: 'image-convert', from: 'svg', to: 'png' },
    { slug: 'qr-code-generator', name: 'QR Code Generator', icon: '📱', desc: 'Generate QR codes for URLs and text.', type: 'qr' },
    { slug: 'image-color-extractor', name: 'Image Color Extractor', icon: '🎨', desc: 'Extract dominant colors from images.', type: 'color-extract' },
    { slug: 'image-watermark', name: 'Image Watermark', icon: '💧', desc: 'Add watermarks to your images.', type: 'watermark' },
    { slug: 'image-flipper', name: 'Image Flipper', icon: '🔄', desc: 'Flip images horizontally or vertically.', type: 'image-flip' },
    { slug: 'image-rotator', name: 'Image Rotator', icon: '🔃', desc: 'Rotate images by any angle.', type: 'image-rotate' },
    { slug: 'favicon-generator', name: 'Favicon Generator', icon: '⭐', desc: 'Generate favicons from images.', type: 'favicon' },
  ],
  'text-tools': [
    { slug: 'word-counter', name: 'Word Counter', icon: '📝', desc: 'Count words, characters, sentences, and paragraphs.', type: 'text-stats' },
    { slug: 'character-counter', name: 'Character Counter', icon: '🔤', desc: 'Count characters with and without spaces.', type: 'char-count' },
    { slug: 'case-converter', name: 'Case Converter', icon: '🔠', desc: 'Convert text between cases.', type: 'case-convert' },
    { slug: 'text-to-slug', name: 'Text to Slug', icon: '🔗', desc: 'Convert text to URL-friendly slugs.', type: 'text-transform', transform: 'slug' },
    { slug: 'remove-line-breaks', name: 'Remove Line Breaks', icon: '➡️', desc: 'Remove line breaks from text.', type: 'text-transform', transform: 'removeBreaks' },
    { slug: 'duplicate-line-remover', name: 'Duplicate Line Remover', icon: '🗑️', desc: 'Remove duplicate lines.', type: 'text-transform', transform: 'removeDuplicates' },
    { slug: 'random-text-generator', name: 'Random Text Generator', icon: '🎲', desc: 'Generate random text for testing.', type: 'random-text' },
    { slug: 'lorem-ipsum-generator', name: 'Lorem Ipsum Generator', icon: '📃', desc: 'Generate Lorem Ipsum placeholder text.', type: 'lorem' },
    { slug: 'url-encoder-decoder', name: 'URL Encoder / Decoder', icon: '🔗', desc: 'Encode or decode URLs.', type: 'encode-decode', method: 'url' },
    { slug: 'base64-encoder-decoder', name: 'Base64 Encoder / Decoder', icon: '🔐', desc: 'Encode or decode Base64.', type: 'encode-decode', method: 'base64' },
    { slug: 'binary-converter', name: 'Binary Converter', icon: '0️⃣', desc: 'Convert text to binary and back.', type: 'encode-decode', method: 'binary' },
    { slug: 'json-formatter', name: 'JSON Formatter', icon: '{ }', desc: 'Format and beautify JSON data.', type: 'formatter', lang: 'json' },
    { slug: 'html-formatter', name: 'HTML Formatter', icon: '🌐', desc: 'Format and beautify HTML code.', type: 'formatter', lang: 'html' },
    { slug: 'css-minifier', name: 'CSS Minifier', icon: '🎨', desc: 'Minify CSS code.', type: 'minifier', lang: 'css' },
    { slug: 'js-minifier', name: 'JS Minifier', icon: '⚡', desc: 'Minify JavaScript code.', type: 'minifier', lang: 'js' },
    { slug: 'text-repeater', name: 'Text Repeater', icon: '🔁', desc: 'Repeat text multiple times.', type: 'text-transform', transform: 'repeat' },
    { slug: 'text-reverser', name: 'Text Reverser', icon: '🔄', desc: 'Reverse any text string.', type: 'text-transform', transform: 'reverse' },
    { slug: 'string-length-calculator', name: 'String Length Calculator', icon: '📏', desc: 'Calculate string length.', type: 'text-transform', transform: 'length' },
    { slug: 'text-to-html', name: 'Text to HTML', icon: '🌐', desc: 'Convert plain text to HTML.', type: 'text-transform', transform: 'textToHtml' },
    { slug: 'html-to-text', name: 'HTML to Text', icon: '📝', desc: 'Strip HTML tags from text.', type: 'text-transform', transform: 'htmlToText' },
  ],
  calculators: [
    { slug: 'bmi-calculator', name: 'BMI Calculator', icon: '⚖️', desc: 'Calculate your Body Mass Index.', type: 'calc', calc: 'bmi' },
    { slug: 'age-calculator', name: 'Age Calculator', icon: '🎂', desc: 'Calculate your exact age.', type: 'calc', calc: 'age' },
    { slug: 'loan-calculator', name: 'Loan Calculator', icon: '🏦', desc: 'Calculate monthly loan payments.', type: 'calc', calc: 'loan' },
    { slug: 'percentage-calculator', name: 'Percentage Calculator', icon: '📊', desc: 'Calculate percentages.', type: 'calc', calc: 'percentage' },
    { slug: 'gst-calculator', name: 'GST Calculator', icon: '🧾', desc: 'Calculate GST amounts.', type: 'calc', calc: 'gst' },
    { slug: 'emi-calculator', name: 'EMI Calculator', icon: '💰', desc: 'Calculate EMI for loans.', type: 'calc', calc: 'emi' },
    { slug: 'time-zone-converter', name: 'Time Zone Converter', icon: '🌍', desc: 'Convert time between zones.', type: 'calc', calc: 'timezone' },
    { slug: 'unit-converter', name: 'Unit Converter', icon: '📏', desc: 'Convert between units.', type: 'calc', calc: 'unit' },
    { slug: 'discount-calculator', name: 'Discount Calculator', icon: '🏷️', desc: 'Calculate discounts.', type: 'calc', calc: 'discount' },
    { slug: 'tip-calculator', name: 'Tip Calculator', icon: '💵', desc: 'Calculate tips and split bills.', type: 'calc', calc: 'tip' },
    { slug: 'compound-interest-calculator', name: 'Compound Interest Calculator', icon: '📈', desc: 'Calculate compound interest.', type: 'calc', calc: 'compound' },
    { slug: 'fuel-cost-calculator', name: 'Fuel Cost Calculator', icon: '⛽', desc: 'Calculate fuel costs.', type: 'calc', calc: 'fuel' },
  ],
  'seo-tools': [
    { slug: 'meta-tag-generator', name: 'Meta Tag Generator', icon: '🏷️', desc: 'Generate optimized meta tags.', type: 'seo', seo: 'meta' },
    { slug: 'robots-txt-generator', name: 'Robots.txt Generator', icon: '🤖', desc: 'Generate robots.txt files.', type: 'seo', seo: 'robots' },
    { slug: 'sitemap-xml-generator', name: 'Sitemap XML Generator', icon: '🗺️', desc: 'Generate XML sitemaps.', type: 'seo', seo: 'sitemap' },
    { slug: 'open-graph-generator', name: 'Open Graph Generator', icon: '📢', desc: 'Generate OG meta tags.', type: 'seo', seo: 'og' },
    { slug: 'keyword-density-checker', name: 'Keyword Density Checker', icon: '🔍', desc: 'Analyze keyword density.', type: 'seo', seo: 'keyword' },
    { slug: 'serp-snippet-preview', name: 'SERP Snippet Preview', icon: '👁️', desc: 'Preview search results.', type: 'seo', seo: 'serp' },
    { slug: 'word-counter-seo', name: 'Word Counter for SEO', icon: '📝', desc: 'Word counter with SEO metrics.', type: 'seo', seo: 'wordSeo' },
    { slug: 'schema-markup-generator', name: 'Schema Markup Generator', icon: '📋', desc: 'Generate Schema.org markup.', type: 'seo', seo: 'schema' },
    { slug: 'canonical-url-generator', name: 'Canonical URL Generator', icon: '🔗', desc: 'Generate canonical URLs.', type: 'seo', seo: 'canonical' },
    { slug: 'title-tag-optimizer', name: 'Title Tag Optimizer', icon: '✏️', desc: 'Optimize title tags.', type: 'seo', seo: 'title' },
  ],
  'dev-tools': [
    { slug: 'uuid-generator', name: 'UUID Generator', icon: '🔑', desc: 'Generate unique UUIDs.', type: 'dev', dev: 'uuid' },
    { slug: 'password-generator', name: 'Password Generator', icon: '🔒', desc: 'Generate secure passwords.', type: 'dev', dev: 'password' },
    { slug: 'color-picker', name: 'Color Picker', icon: '🎨', desc: 'Pick colors and get values.', type: 'dev', dev: 'colorPicker' },
    { slug: 'hex-to-rgb', name: 'HEX to RGB', icon: '🎨', desc: 'Convert HEX to RGB.', type: 'dev', dev: 'hexRgb' },
    { slug: 'rgb-to-hex', name: 'RGB to HEX', icon: '🎨', desc: 'Convert RGB to HEX.', type: 'dev', dev: 'rgbHex' },
    { slug: 'regex-tester', name: 'Regex Tester', icon: '🧪', desc: 'Test regular expressions.', type: 'dev', dev: 'regex' },
    { slug: 'jwt-decoder', name: 'JWT Decoder', icon: '🔓', desc: 'Decode JWT tokens.', type: 'dev', dev: 'jwt' },
    { slug: 'markdown-to-html', name: 'Markdown to HTML', icon: '📝', desc: 'Convert Markdown to HTML.', type: 'dev', dev: 'mdHtml' },
    { slug: 'html-to-markdown', name: 'HTML to Markdown', icon: '📄', desc: 'Convert HTML to Markdown.', type: 'dev', dev: 'htmlMd' },
    { slug: 'unix-timestamp-converter', name: 'Unix Timestamp Converter', icon: '⏰', desc: 'Convert Unix timestamps.', type: 'dev', dev: 'timestamp' },
    { slug: 'hash-generator', name: 'Hash Generator', icon: '#️⃣', desc: 'Generate text hashes.', type: 'dev', dev: 'hash' },
    { slug: 'css-gradient-generator', name: 'CSS Gradient Generator', icon: '🌈', desc: 'Create CSS gradients.', type: 'dev', dev: 'gradient' },
    { slug: 'box-shadow-generator', name: 'Box Shadow Generator', icon: '🔲', desc: 'Generate CSS box shadows.', type: 'dev', dev: 'boxShadow' },
    { slug: 'lorem-picsum-generator', name: 'Lorem Picsum Generator', icon: '🖼️', desc: 'Generate placeholder images.', type: 'dev', dev: 'picsum' },
  ],
  'social-media-tools': [
    { slug: 'hashtag-generator', name: 'Hashtag Generator', icon: '#️⃣', desc: 'Generate hashtags for social posts.', type: 'social', social: 'hashtag' },
    { slug: 'instagram-caption-generator', name: 'Instagram Caption Generator', icon: '📸', desc: 'Generate Instagram captions.', type: 'social', social: 'igCaption' },
    { slug: 'youtube-title-generator', name: 'YouTube Title Generator', icon: '▶️', desc: 'Generate YouTube titles.', type: 'social', social: 'ytTitle' },
    { slug: 'bio-generator', name: 'Bio Generator', icon: '👤', desc: 'Generate social media bios.', type: 'social', social: 'bio' },
    { slug: 'twitter-character-counter', name: 'Twitter Character Counter', icon: '🐦', desc: 'Count characters for Twitter.', type: 'social', social: 'twitterCount' },
    { slug: 'social-media-image-sizer', name: 'Social Media Image Sizer', icon: '📐', desc: 'Resize images for social media.', type: 'social', social: 'imageSizer' },
    { slug: 'emoji-picker', name: 'Emoji Picker', icon: '😀', desc: 'Browse and copy emojis.', type: 'social', social: 'emoji' },
    { slug: 'linkedin-post-formatter', name: 'LinkedIn Post Formatter', icon: '💼', desc: 'Format LinkedIn posts.', type: 'social', social: 'linkedin' },
  ],
  converters: [
    { slug: 'temperature-converter', name: 'Temperature Converter', icon: '🌡️', desc: 'Convert temperatures.', type: 'converter', conv: 'temp' },
    { slug: 'length-converter', name: 'Length Converter', icon: '📏', desc: 'Convert lengths.', type: 'converter', conv: 'length' },
    { slug: 'weight-converter', name: 'Weight Converter', icon: '⚖️', desc: 'Convert weights.', type: 'converter', conv: 'weight' },
    { slug: 'speed-converter', name: 'Speed Converter', icon: '🏎️', desc: 'Convert speeds.', type: 'converter', conv: 'speed' },
    { slug: 'data-size-converter', name: 'Data Size Converter', icon: '💾', desc: 'Convert data sizes.', type: 'converter', conv: 'data' },
    { slug: 'number-base-converter', name: 'Number Base Converter', icon: '🔢', desc: 'Convert number bases.', type: 'converter', conv: 'numBase' },
    { slug: 'roman-numeral-converter', name: 'Roman Numeral Converter', icon: '🏛️', desc: 'Convert Roman numerals.', type: 'converter', conv: 'roman' },
    { slug: 'color-converter', name: 'Color Converter', icon: '🎨', desc: 'Convert color formats.', type: 'converter', conv: 'color' },
    { slug: 'angle-converter', name: 'Angle Converter', icon: '📐', desc: 'Convert angles.', type: 'converter', conv: 'angle' },
    { slug: 'area-converter', name: 'Area Converter', icon: '🔲', desc: 'Convert areas.', type: 'converter', conv: 'area' },
    { slug: 'volume-converter', name: 'Volume Converter', icon: '🧊', desc: 'Convert volumes.', type: 'converter', conv: 'volume' },
    { slug: 'pressure-converter', name: 'Pressure Converter', icon: '🔧', desc: 'Convert pressures.', type: 'converter', conv: 'pressure' },
    { slug: 'energy-converter', name: 'Energy Converter', icon: '⚡', desc: 'Convert energy units.', type: 'converter', conv: 'energy' },
    { slug: 'time-converter', name: 'Time Converter', icon: '⏱️', desc: 'Convert time units.', type: 'converter', conv: 'time' },
  ],
  'energy-calculators': [
    { slug: 'solar-panel-calculator', name: 'Solar Panel Calculator', icon: '☀️', desc: 'Calculate how many solar panels you need based on energy usage.', type: 'energy' },
    { slug: 'solar-roi-calculator', name: 'Solar ROI Calculator', icon: '💰', desc: 'Calculate return on investment for solar panel installation.', type: 'energy' },
    { slug: 'solar-savings-calculator', name: 'Solar Savings Calculator', icon: '🏠', desc: 'Estimate monthly and yearly savings from solar panels.', type: 'energy' },
    { slug: 'solar-battery-calculator', name: 'Solar Battery Calculator', icon: '🔋', desc: 'Size battery storage for your solar energy system.', type: 'energy' },
    { slug: 'solar-panel-angle-calculator', name: 'Solar Panel Angle Calculator', icon: '📐', desc: 'Calculate optimal tilt angle for solar panels by latitude.', type: 'energy' },
    { slug: 'wind-energy-calculator', name: 'Wind Energy Calculator', icon: '💨', desc: 'Calculate energy output from wind turbines.', type: 'energy' },
    { slug: 'wind-turbine-size-calculator', name: 'Wind Turbine Size Calculator', icon: '🌀', desc: 'Determine the right turbine size for your energy needs.', type: 'energy' },
    { slug: 'wind-speed-power-calculator', name: 'Wind Speed Power Calculator', icon: '🌬️', desc: 'Calculate power output at different wind speeds.', type: 'energy' },
    { slug: 'hydro-power-calculator', name: 'Hydro Power Calculator', icon: '🌊', desc: 'Calculate hydroelectric power potential from water flow.', type: 'energy' },
    { slug: 'electricity-cost-calculator', name: 'Electricity Cost Calculator', icon: '💡', desc: 'Calculate electricity costs from usage and rate.', type: 'energy' },
    { slug: 'energy-consumption-calculator', name: 'Energy Consumption Calculator', icon: '🔌', desc: 'Calculate total energy consumption of your appliances.', type: 'energy' },
    { slug: 'carbon-footprint-calculator', name: 'Carbon Footprint Calculator', icon: '🌍', desc: 'Estimate CO₂ emissions from your energy usage.', type: 'energy' },
    { slug: 'led-savings-calculator', name: 'LED Savings Calculator', icon: '💡', desc: 'Calculate savings from switching to LED lighting.', type: 'energy' },
    { slug: 'ac-energy-cost-calculator', name: 'AC Energy Cost Calculator', icon: '❄️', desc: 'Calculate air conditioning running costs.', type: 'energy' },
    { slug: 'ev-charging-cost-calculator', name: 'EV Charging Cost Calculator', icon: '🚗', desc: 'Calculate electric vehicle charging costs.', type: 'energy' },
    { slug: 'power-generator-size-calculator', name: 'Power Generator Size Calculator', icon: '⚡', desc: 'Calculate the right generator size for backup power.', type: 'energy' },
  ]
};

// ============================================
// Long-form content database per tool
// ============================================
const toolContent = {
  // ---- GENERATORS ----
  'privacy-policy-generator': {
    intro: `A privacy policy is a legal document that discloses the ways a website gathers, uses, stores, discloses, and manages a user's personal data. As data privacy regulations evolve around the world, having a clear and comprehensive privacy policy is no longer optional — it is a legal requirement in most jurisdictions. Whether you operate a simple blog, an e-commerce store, or a SaaS platform, you need a privacy policy that accurately reflects your data practices.`,
    what: `Our free Privacy Policy Generator creates a fully customized, legally worded privacy policy for your website or application. Simply enter your website name, URL, contact email, and the effective date, and the tool will instantly produce a detailed privacy policy document that covers all the key areas: what data you collect, how you use it, how you share it, and how users can exercise their rights.`,
    howTo: `<ol><li><strong>Enter your website name</strong> — This is the brand or business name that will appear throughout the document.</li><li><strong>Provide your website URL</strong> — The full URL where your site is accessible (e.g., https://example.com).</li><li><strong>Add your contact email</strong> — Users need a way to reach you with privacy-related questions.</li><li><strong>Set an effective date</strong> — The date from which this policy takes effect. If left blank, today's date is used.</li><li><strong>Click "Generate"</strong> — Your privacy policy is instantly created and ready to copy.</li><li><strong>Copy and publish</strong> — Use the "Copy to Clipboard" button, then paste the content into a dedicated privacy policy page on your website.</li></ol>`,
    benefits: `<ul><li><strong>Legal compliance</strong> — Covers GDPR, CCPA, and general data privacy best practices so you stay on the right side of the law.</li><li><strong>Professional quality</strong> — Reads like a document drafted by a lawyer, boosting your site's credibility.</li><li><strong>Instant generation</strong> — No waiting, no forms to fill out on third-party sites. Get your policy in seconds.</li><li><strong>Completely free</strong> — No hidden costs, no premium tiers, no email required to generate.</li><li><strong>Customizable</strong> — The output uses your actual business details, not generic placeholders.</li></ul>`,
    useCases: `Privacy policies are essential for virtually every type of website. Blog owners who use analytics or advertising need one because they collect visitor data through cookies and tracking pixels. E-commerce stores handle payment information, shipping addresses, and customer accounts, making a privacy policy legally mandatory. Web applications and SaaS platforms often store user profiles, usage data, and preferences. Even portfolio websites that use contact forms or newsletter signups should have a privacy policy because they collect personal information. If your website has any kind of data collection — whether through forms, cookies, analytics scripts, or third-party integrations — you need a privacy policy.`,
    tips: `Review your generated privacy policy carefully and customize any sections that need to be more specific to your business. If you use third-party services like Google Analytics, payment processors, or email marketing platforms, make sure to mention them. Update your privacy policy whenever you change how you collect or use data. Place a link to your privacy policy in your website footer so it is easily accessible from every page. Consider adding a cookie consent banner that links to your privacy policy. If you operate in the EU, make sure your policy explicitly mentions GDPR rights including the right to access, rectification, erasure, and data portability.`,
  },
  'terms-and-conditions-generator': {
    intro: `Terms and conditions are the rules that visitors must agree to in order to use your website. They serve as a legally binding contract between you and your users, defining acceptable use, intellectual property rights, limitations of liability, and more. Every website, from a personal blog to a large enterprise platform, benefits from having clear terms and conditions.`,
    what: `Our Terms and Conditions Generator creates a professional, comprehensive legal document tailored to your website. By entering your website name, URL, and contact information, the tool produces a complete set of terms covering acceptance, intellectual property, user content, limitation of liability, governing law, and contact information.`,
    howTo: `<ol><li><strong>Enter your website name</strong> — The business or brand name used throughout the terms document.</li><li><strong>Provide your website URL</strong> — Where your website is hosted.</li><li><strong>Add a contact email</strong> — So users can reach you regarding the terms.</li><li><strong>Set an effective date</strong> — When the terms take effect.</li><li><strong>Click "Generate"</strong> — Your terms and conditions are created instantly.</li><li><strong>Copy and publish</strong> — Paste the generated content onto a dedicated terms page on your site.</li></ol>`,
    benefits: `<ul><li><strong>Legal protection</strong> — Limits your liability and sets clear expectations for user behavior.</li><li><strong>Intellectual property protection</strong> — Clarifies ownership of your website content.</li><li><strong>User accountability</strong> — Defines what users can and cannot do on your platform.</li><li><strong>Professional appearance</strong> — Shows visitors that you take your website seriously.</li><li><strong>No cost</strong> — Generate unlimited terms documents without paying a penny.</li></ul>`,
    useCases: `Any website that allows user interaction — whether through comments, form submissions, tool usage, or account creation — needs terms and conditions. E-commerce sites need terms that cover payment, shipping, and refund policies. Content websites need terms that protect their intellectual property. SaaS platforms need terms that define service availability, data ownership, and subscription rules. Even simple landing pages benefit from having basic terms to protect the site owner.`,
    tips: `Make sure your terms and conditions page is linked from your website footer and registration pages. If your website requires users to create accounts, consider adding a checkbox that requires users to acknowledge they have read and agree to your terms before signing up. Review your terms periodically to ensure they still reflect your current business practices. If you modify your terms, update the effective date and consider notifying existing users about the changes. For e-commerce websites, add specific sections about payment terms, refund policy, and shipping disclaimers.`,
  },
  // Add compact entries for remaining generators
  'disclaimer-generator': { intro: `A disclaimer is a legal statement that limits the scope of rights and obligations in a legally recognized relationship. Having a disclaimer on your website protects you from legal liability if a visitor relies on information found on your site and suffers a loss as a result. Disclaimers are especially important for websites offering advice, opinions, reviews, or informational content that could be interpreted as professional guidance.`, what: `Our free Disclaimer Generator creates a comprehensive disclaimer for your website that covers general information disclaimers, external link disclaimers, and professional disclaimers. Simply enter your site details and get a complete, publication-ready disclaimer instantly.`, howTo: `<ol><li><strong>Enter your website name, URL, and contact email.</strong></li><li><strong>Set the effective date.</strong></li><li><strong>Click "Generate"</strong> to create your disclaimer.</li><li><strong>Copy and paste</strong> the result onto a dedicated disclaimer page on your website.</li></ol>`, benefits: `<ul><li><strong>Legal protection</strong> — Shields you from liability for information accuracy.</li><li><strong>Professional credibility</strong> — Shows visitors you take legal responsibilities seriously.</li><li><strong>Comprehensive coverage</strong> — Covers general, external links, and professional disclaimers.</li><li><strong>Free and instant</strong> — No account or payment required.</li></ul>`, useCases: `Blogs, news sites, review platforms, affiliate marketing sites, health and fitness websites, financial advice blogs, recipe sites, tutorial websites, and any site that provides informational content should have a disclaimer. If your content could be interpreted as advice and someone could act on it to their detriment, you need a disclaimer.`, tips: `Place your disclaimer prominently — ideally linked from your footer and on pages where advice or opinions are shared. If you have affiliate links, combine your disclaimer with an affiliate disclosure. Be specific about what your site is and is not responsible for. Update your disclaimer when you add new types of content or services.` },
  'cookie-policy-generator': { intro: `Cookies are small text files stored on visitors' devices when they browse your website. Under laws like GDPR, ePrivacy Directive, and CCPA, websites must disclose their use of cookies and obtain consent where required. A cookie policy explains what cookies your site uses, why they are used, and how visitors can manage their preferences.`, what: `Our Cookie Policy Generator creates a detailed, regulation-compliant cookie policy for your website. It covers essential cookies, analytics cookies, advertising cookies, and preference cookies, with clear language about user consent and cookie management.`, howTo: `<ol><li><strong>Provide your website name and URL.</strong></li><li><strong>Enter your contact email.</strong></li><li><strong>Set the effective date.</strong></li><li><strong>Click "Generate"</strong> for an instant cookie policy.</li><li><strong>Publish it</strong> on a dedicated cookie policy page and link it from your cookie consent banner.</li></ol>`, benefits: `<ul><li><strong>GDPR and ePrivacy compliance</strong> — Meets European cookie consent requirements.</li><li><strong>Transparency</strong> — Builds user trust by being upfront about data collection.</li><li><strong>Covers all cookie types</strong> — Essential, analytics, advertising, and preference cookies.</li><li><strong>Free and instant</strong> — Generate as many policies as you need at zero cost.</li></ul>`, useCases: `Every website that uses cookies needs a cookie policy. This includes sites using Google Analytics, Facebook Pixel, ad networks, session management, user preferences, and any third-party scripts that set cookies. If you use a CMS like WordPress with plugins, you almost certainly use cookies.`, tips: `Pair your cookie policy with a cookie consent banner that allows users to accept or reject non-essential cookies. List all the specific cookies your site uses if possible, along with their purpose and expiry period. Review your cookie policy whenever you add new third-party services or scripts to your website. Make sure your cookie policy page is accessible from your consent banner.` },
  'dmca-policy-generator': { intro: `The Digital Millennium Copyright Act (DMCA) is a United States copyright law that provides a framework for addressing copyright infringement on the internet. If you host user-generated content or curate content from various sources, having a DMCA policy protects you from liability and provides a clear process for copyright holders to report infringement.`, what: `Our DMCA Policy Generator creates a complete DMCA notice and takedown policy for your website, including instructions for filing a DMCA notice, the information required for a valid complaint, and contact details for your designated DMCA agent.`, howTo: `<ol><li><strong>Enter your website name, URL, and designated DMCA agent email.</strong></li><li><strong>Set the effective date.</strong></li><li><strong>Click "Generate"</strong> for your DMCA policy.</li><li><strong>Publish it</strong> on a dedicated page and include a link in your website footer.</li></ol>`, benefits: `<ul><li><strong>Safe harbor protection</strong> — Qualifies you for DMCA safe harbor provisions if you respond to valid notices.</li><li><strong>Clear takedown process</strong> — Provides copyright holders with a structured way to file complaints.</li><li><strong>Professional compliance</strong> — Shows you take intellectual property rights seriously.</li><li><strong>Free generation</strong> — No cost to create a compliant DMCA policy.</li></ul>`, useCases: `Any website that hosts user-generated content (forums, social platforms, comment sections, file sharing, video hosting), uses content from multiple sources, or operates in industries where copyright infringement is common should have a DMCA policy. Content creators, bloggers, and media companies also benefit from having one.`, tips: `Designate a specific person or email address as your DMCA agent and respond to notices promptly. Consider registering your DMCA agent with the U.S. Copyright Office for added protection. Have a counter-notification process in place for users who believe their content was wrongly removed. Document all DMCA notices and responses for your records.` },
  'about-us-page-generator': { intro: `An "About Us" page is one of the most visited pages on any website. It tells your story, establishes credibility, and helps visitors connect with your brand on a personal level. A well-crafted about page can be the difference between a visitor bouncing away and becoming a loyal customer or follower. Research shows that over 50% of visitors will look at your About Us page before engaging further with your website.`, what: `Our About Us Page Generator creates a professional, structured about page for your business or organization. Enter your company name, mission statement, vision, and team description, and the generator produces a polished page ready to publish.`, howTo: `<ol><li><strong>Enter your company or brand name.</strong></li><li><strong>Write your mission statement</strong> — What does your company do and why?</li><li><strong>Add your vision</strong> — Where are you headed? What future do you envision?</li><li><strong>Describe your team</strong> — Who are the people behind the brand?</li><li><strong>Click "Generate"</strong> to produce your about us page.</li><li><strong>Copy and customize</strong> — Add photos, logos, and personal touches to make it your own.</li></ol>`, benefits: `<ul><li><strong>Instant professional result</strong> — No more staring at a blank page wondering what to write.</li><li><strong>Structured layout</strong> — Mission, vision, and team sections in a logical order.</li><li><strong>Builds trust</strong> — A complete about page makes your brand feel established and trustworthy.</li><li><strong>Fully customizable</strong> — Use the generated content as a starting point and refine it.</li></ul>`, useCases: `Startups launching new websites, freelancers building portfolio sites, small businesses establishing an online presence, nonprofits sharing their story, bloggers introducing themselves, and agencies showcasing their team all benefit from a well-structured about page.`, tips: `Your about page should be authentic and human. Add real photos of your team, share your founding story, and talk about your values. Include social proof like client logos, award badges, or testimonials. Keep the tone consistent with the rest of your website. Use subheadings and bullet points for easy scanning. Add a clear call-to-action at the bottom, such as inviting visitors to contact you or browse your services.` },
  'contact-page-generator': { intro: `A contact page is a vital component of any website. It provides visitors with a direct way to reach you, whether they have questions, feedback, partnership inquiries, or support needs. Having a professional contact page increases user trust, improves customer satisfaction, and can even boost SEO by providing structured contact information that search engines can index.`, what: `Our Contact Us Page Generator creates a complete contact page with your business details and a contact form. Enter your company name, email, phone number, and address, and the tool generates a polished page ready to copy and publish.`, howTo: `<ol><li><strong>Enter your company name.</strong></li><li><strong>Provide your contact email, phone number, and physical address.</strong></li><li><strong>Click "Generate"</strong> to create your contact page.</li><li><strong>Copy and publish</strong> — Paste into your website's contact page.</li></ol>`, benefits: `<ul><li><strong>Professional design</strong> — Clean, functional layout with all essential contact details.</li><li><strong>Built-in contact form</strong> — Includes name, email, and message fields.</li><li><strong>SEO friendly</strong> — Structured contact information helps search engines understand your business location.</li><li><strong>Free and instant</strong> — No coding required.</li></ul>`, useCases: `Every business website, freelancer portfolio, agency site, nonprofit organization, and personal brand needs a contact page. If people may want to get in touch with you for any reason, you need an accessible, professional contact page.`, tips: `Include multiple ways to reach you — email, phone, and a contact form at minimum. If you have a physical location, add a Google Maps embed. Set clear expectations about response times. Consider adding links to your social media profiles. Use a captcha or honeypot on your contact form to prevent spam.` },
  'contact-form-generator': { intro: `Contact forms are the backbone of website communication. They allow visitors to send messages without leaving your site, keeping the experience seamless and professional. Unlike displaying a raw email address, contact forms help prevent spam, collect structured information, and provide a consistent user experience across all devices.`, what: `Our Contact Us Form Generator creates a customizable HTML contact form that you can embed on any website. Choose your form title, decide whether to include phone and subject fields, set custom button text, and get clean, ready-to-use form markup.`, howTo: `<ol><li><strong>Enter a form title</strong> (e.g., "Get in Touch" or "Contact Us").</li><li><strong>Check the boxes</strong> to include or exclude phone and subject fields.</li><li><strong>Set button text</strong> (e.g., "Send Message" or "Submit").</li><li><strong>Click "Generate"</strong> to produce your form.</li><li><strong>Copy the HTML code</strong> and paste it into your website.</li></ol>`, benefits: `<ul><li><strong>Customizable fields</strong> — Choose exactly which fields to include.</li><li><strong>Clean HTML output</strong> — Standards-compliant, accessible markup.</li><li><strong>Spam prevention</strong> — No exposed email addresses.</li><li><strong>Mobile responsive</strong> — Forms look great on all screen sizes.</li><li><strong>Zero cost</strong> — Free with no limits on how many forms you generate.</li></ul>`, useCases: `Business websites, landing pages, portfolio sites, nonprofit donation pages, feedback collection, customer support portals, event registration pages, and newsletter signup pages all benefit from custom contact forms.`, tips: `Add form validation to ensure users fill out required fields correctly before submission. Connect your form to a backend service like Formspree, Netlify Forms, or a custom server-side handler. Style the form to match your website's design. Test the form on multiple devices to ensure it works properly. Add a success message that confirms submission.` },
  'affiliate-disclosure-generator': { intro: `If you earn commissions through affiliate links on your website, you are legally required to disclose this to your readers. The Federal Trade Commission (FTC) requires that any material connection between an endorser and a brand must be clearly disclosed. Failing to provide proper affiliate disclosures can result in legal penalties, loss of affiliate partnerships, and damage to your reputation.`, what: `Our Affiliate Disclosure Generator creates an FTC-compliant affiliate disclosure page for your website. It explains what affiliate links are, why you use them, and reassures readers that your recommendations are honest and unbiased.`, howTo: `<ol><li><strong>Enter your website name and URL.</strong></li><li><strong>Provide a contact email.</strong></li><li><strong>Set the effective date.</strong></li><li><strong>Click "Generate"</strong> to produce your disclosure.</li><li><strong>Publish it</strong> on a dedicated page and link to it from posts containing affiliate links.</li></ol>`, benefits: `<ul><li><strong>FTC compliance</strong> — Meets federal requirements for affiliate marketing disclosures.</li><li><strong>Reader trust</strong> — Transparent disclosures build audience confidence in your recommendations.</li><li><strong>Affiliate program compliance</strong> — Most affiliate programs require visible disclosures.</li><li><strong>Free and instant</strong> — Generate compliant disclosures at no cost.</li></ul>`, useCases: `Bloggers, review websites, comparison sites, coupon sites, YouTube creators, social media influencers, and any content creator who earns affiliate commissions needs a proper affiliate disclosure.`, tips: `Place a short disclosure statement at the top of every post containing affiliate links, in addition to having a full disclosure page. Use clear, plain language — avoid legal jargon. Be honest about which links are affiliate links. Update your disclosure if you join new affiliate programs. Some bloggers add a brief disclaimer like "This post contains affiliate links" at the beginning of relevant articles.` },
};

// Generic content generator for tools without specific entries
function generateGenericContent(tool, cat) {
  const catName = getCatName(cat);
  const toolLower = tool.name.toLowerCase();

  return {
    intro: `In today's digital landscape, having access to reliable, fast, and free online tools is essential for professionals, students, and everyday users alike. Whether you are a web developer, content creator, marketer, or simply someone who needs to get things done quickly, the right tool can save you hours of manual work. Our free ${tool.name} is designed to handle ${tool.desc.toLowerCase().replace(/\.$/, '')} with precision and speed, all within your browser. No downloads, no installations, no account creation — just visit the page and start using it immediately. This tool is part of Beverly Tools' comprehensive suite of ${catName.toLowerCase()}, built to make your daily tasks faster and more efficient.`,

    what: `The ${tool.name} from Beverly Tools is a browser-based utility that allows you to ${tool.desc.toLowerCase().replace(/\.$/, '')} instantly. Unlike desktop software that requires installation and often costs money, our tool runs entirely in your web browser. This means it works on any device — Windows, Mac, Linux, Chromebook, tablets, and even smartphones. Your data never leaves your device, ensuring complete privacy and security. The tool processes everything locally using JavaScript, so there is no server-side processing, no data storage, and no risk of your information being compromised. Whether you need to use this tool once or a hundred times a day, it is always available, always free, and always fast.`,

    howTo: `<ol><li><strong>Navigate to the tool page</strong> — You are already here! Scroll up to find the ${tool.name} interface.</li><li><strong>Enter your input</strong> — Depending on the tool, this could be text, numbers, a file upload, or specific parameters. Follow the labels and placeholders for guidance.</li><li><strong>Click the process button</strong> — The tool will instantly process your input and display the results.</li><li><strong>Review the output</strong> — Check the results to make sure they meet your expectations.</li><li><strong>Copy or download</strong> — Use the copy button to grab the results, or download them if applicable.</li><li><strong>Repeat as needed</strong> — There are no usage limits. Process as many inputs as you want.</li></ol>`,

    benefits: `<ul><li><strong>100% free forever</strong> — No hidden charges, no premium tiers, no trial periods. This tool is completely free to use, now and always.</li><li><strong>No signup required</strong> — Start using the tool immediately without creating an account or providing your email address.</li><li><strong>Privacy first</strong> — All processing happens directly in your browser. We never upload, store, or transmit your data to any server.</li><li><strong>Lightning fast</strong> — Results are generated instantly because everything is processed locally on your device.</li><li><strong>Cross-platform compatibility</strong> — Works on desktop computers, laptops, tablets, and smartphones. Any modern web browser will work.</li><li><strong>No downloads needed</strong> — No software to install, no plugins required. Just open the page and start using the tool.</li><li><strong>Mobile friendly</strong> — The interface is fully responsive and optimized for touch screens and small displays.</li><li><strong>Unlimited usage</strong> — Process as many files or inputs as you need. There are no daily limits or quotas.</li></ul>`,

    useCases: `This tool is valuable across many different scenarios and professions. Web developers and designers can use it to streamline their workflow and eliminate repetitive manual tasks. Content creators and writers save time on formatting, conversion, and optimization tasks that would otherwise require multiple steps. Students and educators benefit from quick calculations, conversions, and text processing without needing specialized software. Digital marketers use tools like this to optimize their content, analyze data, and create assets for campaigns. Small business owners who cannot afford expensive software suites rely on free tools to handle everyday tasks efficiently. Freelancers working across multiple projects need quick, reliable utilities that work without friction.`,

    tips: `Bookmark this page for quick access whenever you need it. Share the tool with colleagues who might find it useful. If you are working on a large project, batch your work to save time. Explore the related tools listed below — you might discover other utilities that complement your workflow. If you encounter any issues or have suggestions for improvement, use our contact page to let us know. We regularly update our tools based on user feedback to ensure they remain useful and accurate. For the best experience, use an up-to-date browser such as the latest version of Chrome, Firefox, Safari, or Edge.`,
  };
}

// ============================================
// HTML template with 1000+ word content
// ============================================
function toolHTML(tool, cat) {
  const content = toolContent[tool.slug] || generateGenericContent(tool, cat);
  const catName = getCatName(cat);

  // Find related tools from same category (up to 4, excluding current)
  const related = (tools[cat] || []).filter(t => t.slug !== tool.slug).slice(0, 4);
  const relatedHTML = related.map(r => `<a href="${r.slug}.html" class="related-tool-card"><span class="related-tool-icon">${r.icon}</span><span>${r.name}</span></a>`).join('\n            ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${tool.name} – Free Online Tool | Beverly Tools</title>
  <meta name="description" content="${tool.desc} Free, no signup required. Use online instantly on Beverly Tools.">
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  <link rel="icon" type="image/png" href="../../Favicon.png">
  <link rel="canonical" href="https://beverlytools.xyz/tools/${cat}/${tool.slug}">
  <link rel="stylesheet" href="../../css/style.css?v=${Date.now()}">
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"WebApplication","name":"${tool.name}","url":"https://beverlytools.xyz/tools/${cat}/${tool.slug}","applicationCategory":"UtilitiesApplication","operatingSystem":"All","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}
  </script>
</head>
<body>
  <section class="tool-page">
    <div class="container">
      <nav class="breadcrumb"><a href="../../index.html">Home</a> <span>›</span> <a href="index.html">${catName}</a> <span>›</span> <span>${tool.name}</span></nav>
      <div class="tool-page-header">
        <span class="tool-page-icon">${tool.icon}</span>
        <h1>${tool.name}</h1>
        <p>${tool.desc}</p>
      </div>
      <div class="tool-interface" id="toolArea">
        ${getToolInterface(tool, cat)}
      </div>
      <div class="container"><div class="ad-placeholder mt-8">Advertisement Area</div></div>
      <article class="tool-blog mt-8">
        <h2>What is ${tool.name}?</h2>
        <p>${content.what}</p>

        <h2>Why You Need a ${tool.name}</h2>
        <p>${content.intro}</p>

        <h2>How to Use ${tool.name}</h2>
        <p>Using our free ${tool.name.toLowerCase()} is simple and straightforward. Follow these steps to get started:</p>
        ${content.howTo}

        <h2>Key Benefits</h2>
        <p>Here are the top reasons why thousands of users choose Beverly Tools' ${tool.name}:</p>
        ${content.benefits}

        <h2>Who Should Use This Tool?</h2>
        <p>${content.useCases}</p>

        <h2>Tips & Best Practices</h2>
        <p>${content.tips}</p>

        ${related.length > 0 ? `<h2>Related Tools You Might Like</h2>
        <p>Explore more free ${catName.toLowerCase()} from Beverly Tools:</p>
        <div class="related-tools-grid">
            ${relatedHTML}
        </div>` : ''}

        <h3>Frequently Asked Questions</h3>
        <div class="faq-list">
          <div class="faq-item"><button class="faq-question">Is ${tool.name} really free?</button><div class="faq-answer"><p>Yes! ${tool.name} is completely free to use with no limits, no signup, and no credit card required. It is part of Beverly Tools' mission to provide 100+ free online tools for everyone.</p></div></div>
          <div class="faq-item"><button class="faq-question">Is my data safe when using this tool?</button><div class="faq-answer"><p>Absolutely. All processing happens directly in your browser using JavaScript. Your data never leaves your device, is never uploaded to any server, and is never stored anywhere. We take privacy seriously.</p></div></div>
          <div class="faq-item"><button class="faq-question">Can I use this tool on my phone or tablet?</button><div class="faq-answer"><p>Yes! ${tool.name} is fully responsive and works beautifully on all devices including smartphones, tablets, and desktop computers. The interface automatically adapts to your screen size.</p></div></div>
          <div class="faq-item"><button class="faq-question">Do I need to install anything?</button><div class="faq-answer"><p>No. ${tool.name} runs entirely in your web browser. There is nothing to download or install. Simply open this page and start using the tool right away.</p></div></div>
          <div class="faq-item"><button class="faq-question">Is there a limit to how many times I can use this tool?</button><div class="faq-answer"><p>No, there are no usage limits whatsoever. You can use ${tool.name} as many times as you need, whether that is once or a thousand times. It is completely unlimited.</p></div></div>
          <div class="faq-item"><button class="faq-question">What browsers are supported?</button><div class="faq-answer"><p>This tool works on all modern web browsers including Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge, and Opera. For the best experience, we recommend using the latest version of your preferred browser.</p></div></div>
          <div class="faq-item"><button class="faq-question">Can I share this tool with others?</button><div class="faq-answer"><p>Of course! Feel free to share the URL of this tool with friends, colleagues, or on social media. We would love to help as many people as possible with our free tools.</p></div></div>
        </div>
      </article>
    </div>
  </section>
  <script src="../../js/app.js?v=${Date.now()}"></script>
  <script src="../../js/tools/${cat}.js?v=${Date.now()}"></script>
</body>
</html>`;
}

function getCatName(cat) {
  const map = { generators: 'Generators', 'image-tools': 'Image Tools', 'text-tools': 'Text Tools', calculators: 'Calculators', 'seo-tools': 'SEO Tools', 'dev-tools': 'Developer Tools', 'social-media-tools': 'Social Media', converters: 'Converters', 'energy-calculators': 'Energy Calculators' };
  return map[cat] || cat;
}

function getToolInterface(tool, cat) {
  if (cat === 'generators') {
    const customPath = path.join(BASE, 'tools', cat, `${tool.slug}.custom-ui.html`);
    if (fs.existsSync(customPath)) {
      return fs.readFileSync(customPath, 'utf8');
    }
    const fieldLabels = { siteName: 'Website Name', siteUrl: 'Website URL', contactEmail: 'Contact Email', effectiveDate: 'Effective Date', companyName: 'Company Name', mission: 'Mission Statement', vision: 'Vision Statement', teamDesc: 'Team Description', email: 'Contact Email', phone: 'Phone Number', address: 'Address', formTitle: 'Form Title', includePhone: 'Include Phone Field', includeSubject: 'Include Subject Field', buttonText: 'Button Text' };
    const inputs = (tool.fields || []).map(f => {
      if (f === 'includePhone' || f === 'includeSubject') return `<div class="form-group"><label><input type="checkbox" id="${f}" checked> ${fieldLabels[f]}</label></div>`;
      if (f === 'effectiveDate') return `<div class="form-group"><label for="${f}">${fieldLabels[f]}</label><input type="date" id="${f}" class="form-control"></div>`;
      if (f === 'mission' || f === 'vision' || f === 'teamDesc') return `<div class="form-group"><label for="${f}">${fieldLabels[f]}</label><textarea id="${f}" class="form-control" rows="3" placeholder="Enter ${fieldLabels[f].toLowerCase()}"></textarea></div>`;
      return `<div class="form-group"><label for="${f}">${fieldLabels[f]}</label><input type="text" id="${f}" class="form-control" placeholder="Enter ${fieldLabels[f].toLowerCase()}"></div>`;
    }).join('\n        ');
    return `${inputs}\n        <div class="form-actions"><button class="btn btn-gradient" onclick="generate_${tool.generate}()">Generate</button></div>\n        <div id="output" class="output-area hidden"><h3>Generated Output</h3><div id="outputContent" class="output-content generator-output-template"></div><div class="form-actions mt-4"><button class="btn btn-primary" onclick="copyToClipboard(document.getElementById('outputContent').innerText,this)">📋 Copy to Clipboard</button></div></div>`;
  }
  // Image tools — JS builds the UI dynamically based on slug
  if (cat === 'image-tools') {
    return `<!-- Image tool UI is rendered by image-tools.js -->`;
  }
  // Generic tool interface
  return `<div class="form-group"><label for="toolInput">Input</label><textarea id="toolInput" class="form-control" rows="6" placeholder="Enter your input here..."></textarea></div>\n        <div class="form-actions"><button class="btn btn-gradient" id="processBtn">Process</button></div>\n        <div id="output" class="output-area hidden"><h3>Result</h3><div id="outputContent" class="output-content"></div><div class="form-actions mt-4"><button class="btn btn-primary" onclick="copyToClipboard(document.getElementById('outputContent').innerText,this)">📋 Copy to Clipboard</button></div></div>`;
}

// Generate all tool pages
let count = 0;
for (const [cat, toolList] of Object.entries(tools)) {
  const dir = path.join(BASE, 'tools', cat);
  fs.mkdirSync(dir, { recursive: true });
  for (const tool of toolList) {
    const filePath = path.join(dir, `${tool.slug}.html`);
    fs.writeFileSync(filePath, toolHTML(tool, cat));
    count++;
  }
}

// Create js/tools directory
fs.mkdirSync(path.join(BASE, 'js', 'tools'), { recursive: true });
console.log(`Generated ${count} tool pages successfully.`);
