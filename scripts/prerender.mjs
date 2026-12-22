// Prerender homepage HTML + inline site-data into every exported page.
// Result: header + content + footer paint together on first frame (instant,
// no API wait; skeleton screens exist for route transitions / slow loads
// and never delay this prerendered content). Client refreshes in background.
// Usage: node scripts/prerender.mjs   (run after `next build`, before deploy)
import fs from "fs";
import path from "path";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "out");

const res = await fetch("https://dhifb.pages.dev/api/site-data?lite=1");
if (!res.ok) throw new Error("site-data fetch " + res.status);
const siteData = await res.json();
const siteDataJson = JSON.stringify(siteData).replace(/</g, "\\u003c");

// --- run lib/site.ts home() in Node with minimal browser stubs ---
let src = fs.readFileSync(path.join(ROOT, "lib/site.ts"), "utf8");
src = src.replace(/^export /gm, "");
src = src.replace("var D=null;", "var D=" + JSON.stringify(siteData) + ";");
const stub = `
var window = globalThis;
var document = {
  documentElement: { classList: { add(){}, toggle(){}, remove(){} } },
  body: { classList: { add(){}, toggle(){}, remove(){} }, style: {} },
  addEventListener(){}, querySelectorAll(){ return []; }, querySelector(){ return null; },
  getElementById(){ return null; }, createElement(){ return { style:{}, classList:{add(){}} }; },
};
var location = { pathname: "/", href: "https://dhifb.pages.dev/" };
var navigator = {};
var localStorage = { getItem(){ return null; }, setItem(){} };
var sessionStorage = localStorage;
var innerHeight = 800;
`;
const homeHtml = new Function(stub + src + "\nreturn home();")();
if (!homeHtml.includes("hero")) throw new Error("home() output missing hero");

const siteDataScript = `<script>window.__DHIFB_SITE_DATA__=${siteDataJson};</script>`;
let pages = 0;
for (const f of walk(OUT)) {
  if (!f.endsWith(".html")) continue;
  let html = fs.readFileSync(f, "utf8");
  if (html.includes("__DHIFB_SITE_DATA__")) continue;
  const isHome = path.relative(OUT, f) === "index.html";
  if (isHome) {
    const skel = /<main id="app"[^>]*>[\s\S]*?<\/main>/;
    if (!skel.test(html)) throw new Error("skeleton main not found in out/index.html");
    html = html.replace(skel, `<main id="app">${homeHtml}</main>`);
    html = html.replace("</head>", `<script>window.__DHIFB_PRERENDER__=1;</script>${siteDataScript}</head>`);
  } else {
    html = html.replace("</head>", siteDataScript + "</head>");
  }
  fs.writeFileSync(f, html);
  pages++;
}
console.log("prerendered home bytes", homeHtml.length, "siteData bytes", siteDataJson.length, "pages inlined", pages);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}
