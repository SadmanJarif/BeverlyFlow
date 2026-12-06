const KEY = "347c63ed612def1a8feed58e25bd0d00";
const HOST = "beverlyflow.xyz";
const BASE = `https://${HOST}`;
const SITEMAP_URL = `${BASE}/sitemap.xml`;

async function main() {
  const smRes = await fetch(SITEMAP_URL, {
    headers: { "User-Agent": "BeverlyFlow-IndexNow/1.0" },
  });
  if (!smRes.ok) {
    throw new Error(`Failed to fetch ${SITEMAP_URL}: HTTP ${smRes.status}`);
  }
  const xml = await smRes.text();
  const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
  if (urlList.length === 0) {
    throw new Error("No <loc> URLs found in sitemap.xml");
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: `${BASE}/${KEY}.txt`,
    urlList,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const text = await res.text().catch(() => "");
  console.log(`IndexNow submitted ${urlList.length} URLs -> HTTP ${res.status} ${text}`.trim());
  if (!res.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
