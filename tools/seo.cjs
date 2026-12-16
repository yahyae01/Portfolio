// Adds share tags (LinkedIn, WhatsApp, X) to every page.
// Run:  node tools/seo.cjs https://your-site-address.com
// Leave the address out until the site is online.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const SITE = (process.argv[2] || "").replace(/\/$/, "");
const abs = (p) => (SITE ? `${SITE}/${p}` : p);
const esc = (s) => s.replace(/"/g, "&quot;");

for (const f of fs.readdirSync(root).filter((f) => f.endsWith(".html"))) {
  let html = fs.readFileSync(path.join(root, f), "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  const slug = f === "index.html" ? "home" : f.replace(".html", "");
  const url = f === "index.html" ? abs("") : abs(f);
  // remove old share tags
  html = html.replace(/\s*<meta (property="og:|name="twitter:)[^>]*>/g, "").replace(/\s*<link rel="canonical"[^>]*>/g, "");
  const tags = [
    `<meta property="og:type" content="${f === "index.html" ? "website" : "article"}" />`,
    `<meta property="og:site_name" content="Yahya E" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:image" content="${abs(`assets/og/${slug}.jpg`)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    SITE && `<meta property="og:url" content="${url}" />`,
    SITE && `<link rel="canonical" href="${url}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].filter(Boolean);
  html = html.replace(/(<meta name="description"[^>]*>)/, `$1\n  ${tags.join("\n  ")}`);
  fs.writeFileSync(path.join(root, f), html);
  console.log("ok", f);
}
