/* Social Media Tools Logic */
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
            case 'hashtag-generator': {
                const words = text.split(/[\s,]+/).filter(w => w);
                const tags = words.map(w => '#' + w.replace(/[^a-zA-Z0-9]/g, '')).filter(t => t.length > 1);
                const popular = ['#viral', '#trending', '#instagood', '#photooftheday', '#love', '#follow', '#like', '#explore', '#reels', '#fyp'];
                result = `<p><strong>Generated Hashtags:</strong></p><pre>${[...tags, ...popular.slice(0, 10 - tags.length)].join(' ')}</pre><p>Total: ${Math.min(tags.length + popular.length, 30)} hashtags</p>`;
                break;
            }
            case 'instagram-caption-generator': {
                const templates = [
                    `✨ ${text} ✨\n\nDouble tap if you agree! ❤️\n\n#instagood #photooftheday #instadaily`,
                    `${text} 💫\n\nWhat do you think? Drop a comment below! 👇\n\n#explore #viral #trending`,
                    `Living for moments like this 🌟\n\n${text}\n\nTag someone who needs to see this! 🏷️`,
                ];
                result = templates.map((t, i) => `<div style="margin-bottom:16px;padding:12px;background:var(--bg-secondary);border-radius:8px"><p><strong>Option ${i + 1}:</strong></p><pre>${t}</pre></div>`).join('');
                break;
            }
            case 'youtube-title-generator': {
                const titles = [
                    `${text} - Complete Guide (${new Date().getFullYear()})`,
                    `How to ${text} | Step by Step Tutorial`,
                    `${text} - You Won't Believe What Happened!`,
                    `Top 10 ${text} Tips You Need to Know`,
                    `${text} Explained in 5 Minutes`,
                ];
                result = titles.map((t, i) => `<p><strong>${i + 1}.</strong> ${t} <small>(${t.length} chars)</small></p>`).join('');
                break;
            }
            case 'bio-generator': {
                const bios = [
                    `${text} enthusiast | Creating content that matters | DM for collabs 📩`,
                    `🌟 ${text} | Sharing my journey one post at a time | Link in bio ⬇️`,
                    `${text} | Dreamer & Doer | 📍Worldwide | Let's connect! ✨`,
                ];
                result = bios.map((b, i) => `<div style="margin-bottom:12px;padding:12px;background:var(--bg-secondary);border-radius:8px"><p><strong>Bio ${i + 1}:</strong></p><pre>${b}</pre></div>`).join('');
                break;
            }
            case 'twitter-character-counter': {
                const len = text.length;
                const remaining = 280 - len;
                const color = remaining < 0 ? 'red' : remaining < 20 ? 'orange' : 'green';
                result = `<div class="stats-grid"><div class="stat-item"><h3>${len}</h3><p>Characters</p></div><div class="stat-item"><h3 style="color:${color}">${remaining}</h3><p>Remaining</p></div></div>${remaining < 0 ? '<p style="color:red">⚠️ Your tweet exceeds 280 characters!</p>' : '<p style="color:green">✅ Your tweet is within the limit.</p>'}`;
                break;
            }
            case 'emoji-picker': {
                const emojis = '😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😙🥲😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕😟🙁☹️😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠️💩🤡👹👺👻👽👾🤖😺😸😹😻😼😽🙀😿😾🙈🙉🙊💋💌💘💝💖💗💓💞💕💟❣️💔❤️🧡💛💚💙💜🤎🖤🤍💯💢💥💫💦💨🕳️💣💬👋🤚🖐️✋🖖👌🤌🤏✌️🤞🤟🤘🤙👈👉👆🖕👇☝️👍👎✊👊🤛🤜👏🙌👐🤲🤝🙏';
                result = `<div style="font-size:28px;line-height:1.8">${emojis.split('').filter((_, i) => i % 2 === 0 || emojis.charCodeAt(i - 1) > 0xD800).map(e => `<span style="cursor:pointer;padding:4px" onclick="navigator.clipboard.writeText('${e}');this.style.background='var(--primary)';setTimeout(()=>this.style.background='none',500)" title="Click to copy">${e}</span>`).join('')}</div><p class="mt-4">Click any emoji to copy it to clipboard!</p>`;
                break;
            }
            case 'linkedin-post-formatter': {
                const bold = text.replace(/\*\*(.*?)\*\*/g, (_, t) => t.split('').map(c => {
                    const code = c.charCodeAt(0);
                    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1D5D4 + code - 65);
                    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1D5EE + code - 97);
                    return c;
                }).join(''));
                result = `<pre>${bold}</pre><p class="mt-4">Wrap text in **double asterisks** for bold formatting.</p>`;
                break;
            }
            case 'social-media-image-sizer':
                result = `<table style="width:100%;text-align:left"><tr><th>Platform</th><th>Type</th><th>Size</th></tr><tr><td>Instagram</td><td>Post</td><td>1080x1080</td></tr><tr><td>Instagram</td><td>Story/Reel</td><td>1080x1920</td></tr><tr><td>Facebook</td><td>Post</td><td>1200x630</td></tr><tr><td>Facebook</td><td>Cover</td><td>820x312</td></tr><tr><td>Twitter/X</td><td>Post</td><td>1200x675</td></tr><tr><td>LinkedIn</td><td>Post</td><td>1200x627</td></tr><tr><td>YouTube</td><td>Thumbnail</td><td>1280x720</td></tr><tr><td>Pinterest</td><td>Pin</td><td>1000x1500</td></tr></table>`;
                break;
            default: result = '<p>Coming soon.</p>';
        }
        oc.innerHTML = result;
        out.classList.remove('hidden');
        out.scrollIntoView({ behavior: 'smooth' });
    });
});
