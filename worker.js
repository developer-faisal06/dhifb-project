// DHIFB — Darul Hadeeth Islamic Foundation Bangladesh
// Single Worker: SPA + API + D1. No secrets in code.
const TABLES = {
  news:["title","slug","category","image","summary","content","date","status"],
  projects:["title","slug","image","description","goal_amount","collected_amount","goal_label","status","serial"],
  publications:["title","slug","author","cover","pages","price","description","status"],
  gallery:["title","album","image","description"],
  committee:["name","designation","photo","phone","duty","serial"],
};
const READ_TABLES = ["donations","messages","volunteers"];
function json(o,s=200,extra={}){return new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...extra}})}
async function sha(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function rnd(n=32){const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function body(req){try{return await req.json()}catch{return{}}}
async function auth(req,env){
  const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_session=([a-f0-9]+)/);if(!m)return null;
  const r=await env.DB.prepare("SELECT s.admin_id,a.username FROM sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token=? AND s.expires_at>?").bind(m[1],Date.now()).first();
  return r||null;
}
async function api(req,env,url){
  const p=url.pathname;
  if(p==="/api/health"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM projects").first();return json({ok:true,service:"dhifb-project",projects:r.c,time:new Date().toISOString()})}
  if(p==="/api/bootstrap"){
    const q=async(sql)=>{const r=await env.DB.prepare(sql).all();return r.results};
    const [settings,projects,news,publications,gallery,committee]=await Promise.all([
      q("SELECT key,value FROM settings"),q("SELECT * FROM projects ORDER BY serial,id"),
      q("SELECT * FROM news WHERE status='published' ORDER BY date DESC,id DESC"),
      q("SELECT * FROM publications ORDER BY id"),q("SELECT * FROM gallery ORDER BY id"),
      q("SELECT * FROM committee ORDER BY serial,id")]);
    const S={};settings.forEach(r=>S[r.key]=r.value);
    return json({settings:S,projects,news,publications,gallery,committee});
  }
  if(req.method==="POST"&&p==="/api/contact"){const b=await body(req);if(!b.name||!b.phone||!b.message)return json({error:"নাম, মোবাইল ও বার্তা আবশ্যক"},400);
    await env.DB.prepare("INSERT INTO messages(name,phone,subject,message) VALUES(?,?,?,?)").bind(String(b.name).slice(0,120),String(b.phone).slice(0,30),String(b.subject||"").slice(0,200),String(b.message).slice(0,3000)).run();return json({ok:true,message:"আপনার বার্তা পৌঁছেছে, ধন্যবাদ।"})}
  if(req.method==="POST"&&p==="/api/volunteer"){const b=await body(req);if(!b.name||!b.phone)return json({error:"নাম ও মোবাইল আবশ্যক"},400);
    await env.DB.prepare("INSERT INTO volunteers(name,phone,address,interest,message) VALUES(?,?,?,?,?)").bind(String(b.name).slice(0,120),String(b.phone).slice(0,30),String(b.address||"").slice(0,300),String(b.interest||"").slice(0,200),String(b.message||"").slice(0,3000)).run();return json({ok:true,message:"স্বেচ্ছাসেবী হিসেবে আপনার তথ্য জমা হয়েছে।"})}
  if(req.method==="POST"&&p==="/api/donation"){const b=await body(req);if(!b.phone||!b.amount)return json({error:"মোবাইল ও অনুদানের পরিমাণ আবশ্যক"},400);
    await env.DB.prepare("INSERT INTO donations(donor_name,phone,amount,method,reference,project) VALUES(?,?,?,?,?,?)").bind(String(b.donor_name||"নাম প্রকাশে অনিচ্ছুক").slice(0,120),String(b.phone).slice(0,30),parseInt(b.amount)||0,String(b.method||"").slice(0,40),String(b.reference||"").slice(0,60),String(b.project||"সাধারণ অনুদান").slice(0,200)).run();return json({ok:true,message:"অনুদানের তথ্য জমা হয়েছে। যাচাই করে রসিদ/নিশ্চিতকরণ দেওয়া হবে, ইনশাআল্লাহ।"})}
  if(p==="/api/admin/status"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM admins").first();const a=await auth(req,env);return json({needsSetup:r.c===0,loggedIn:!!a,username:a?a.username:null})}
  if(req.method==="POST"&&p==="/api/admin/setup"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM admins").first();if(r.c>0)return json({error:"অ্যাডমিন ইতিমধ্যে তৈরি হয়েছে"},400);
    const b=await body(req);if(!b.username||!b.password||String(b.password).length<8)return json({error:"ইউজারনেম ও কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন"},400);
    const salt=rnd(16);const hash=await sha(salt+":"+b.password);
    const ins=await env.DB.prepare("INSERT INTO admins(username,password_hash,salt) VALUES(?,?,?)").bind(String(b.username).slice(0,60),hash,salt).run();
    const token=rnd(32);await env.DB.prepare("INSERT INTO sessions(token,admin_id,expires_at) VALUES(?,?,?)").bind(token,ins.meta.last_row_id,Date.now()+7*864e5).run();
    return json({ok:true},200,{"Set-Cookie":"dhifb_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800"})}
  if(req.method==="POST"&&p==="/api/admin/login"){const b=await body(req);const a=await env.DB.prepare("SELECT * FROM admins WHERE username=?").bind(String(b.username||"")).first();
    if(!a||await sha(a.salt+":"+String(b.password||""))!==a.password_hash)return json({error:"ইউজারনেম বা পাসওয়ার্ড ভুল"},401);
    const token=rnd(32);await env.DB.prepare("INSERT INTO sessions(token,admin_id,expires_at) VALUES(?,?,?)").bind(token,a.id,Date.now()+7*864e5).run();
    return json({ok:true,username:a.username},200,{"Set-Cookie":"dhifb_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800"})}
  if(req.method==="POST"&&p==="/api/admin/logout"){const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_session=([a-f0-9]+)/);if(m)await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(m[1]).run();
    return json({ok:true},200,{"Set-Cookie":"dhifb_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"})}
  if(p.startsWith("/api/admin/")){
    const a=await auth(req,env);if(!a)return json({error:"লগইন প্রয়োজন"},401);
    const parts=p.split("/").filter(Boolean); // api,admin,table,id?
    const table=parts[2],id=parts[3];
    if(table==="settings"&&req.method==="GET"){const r=await env.DB.prepare("SELECT key,value FROM settings").all();return json({rows:r.results})}
    if(table==="settings"&&req.method==="POST"){const b=await body(req);for(const k of Object.keys(b))await env.DB.prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)").bind(k,String(b[k])).run();return json({ok:true})}
    if(READ_TABLES.includes(table)&&req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM "+table+" ORDER BY id DESC LIMIT 200").all();return json({rows:r.results})}
    if(READ_TABLES.includes(table)&&req.method==="DELETE"&&id){await env.DB.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();return json({ok:true})}
    if(!TABLES[table])return json({error:"অজানা টেবিল"},404);
    if(req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM "+table+" ORDER BY id DESC").all();return json({rows:r.results})}
    const b=await body(req);const cols=TABLES[table].filter(c=>b[c]!==undefined);
    if(req.method==="POST"&&!id){if(!cols.length)return json({error:"তথ্য নেই"},400);
      if(b.title&&cols.includes("slug")&&!b.slug)b.slug=String(b.title).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36),cols.push("slug");
      const ins=await env.DB.prepare("INSERT INTO "+table+"("+cols.join(",")+") VALUES("+cols.map(()=>"?").join(",")+")").bind(...cols.map(c=>b[c])).run();return json({ok:true,id:ins.meta.last_row_id})}
    if((req.method==="PUT"||req.method==="POST")&&id){if(!cols.length)return json({error:"তথ্য নেই"},400);
      await env.DB.prepare("UPDATE "+table+" SET "+cols.map(c=>c+"=?").join(",")+" WHERE id=?").bind(...cols.map(c=>b[c]),id).run();return json({ok:true})}
    if(req.method==="DELETE"&&id){await env.DB.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();return json({ok:true})}
  }
  return json({error:"Not found"},404);
}
export default{async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")){try{return await api(req,env,url)}catch(e){return json({error:"সার্ভার সমস্যা",detail:String(e).slice(0,200)},500)}}
  if(url.pathname==="/robots.txt")return new Response("User-agent: *\nAllow: /\n",{headers:{"Content-Type":"text/plain"}});
  return new Response(HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"}});
}};
const HTML = String.raw`<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ | DHIFB</title>
<meta name="description" content="কামদেবপুর, বিরল, দিনাজপুরভিত্তিক দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ — কুরআন ও সহীহ হাদীসভিত্তিক শিক্ষা, দাওয়াহ, বই প্রকাশনা, বিনামূল্যে বই বিতরণ ও মানবিক সেবামূলক প্রতিষ্ঠান।">
<meta property="og:title" content="দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ | DHIFB">
<meta property="og:description" content="অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবা।">
<meta property="og:type" content="website"><meta name="theme-color" content="#065F46">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='%23065F46'/><text x='50' y='62' font-size='34' text-anchor='middle' fill='%23C9A227' font-family='serif'>DH</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:'Hind Siliguri',sans-serif;color:#1F2937;background:#FFFBEB;overflow-x:hidden}
a{color:inherit;text-decoration:none}img{max-width:100%}h1,h2,h3{font-family:'Noto Serif Bengali',serif;line-height:1.35;margin:.2em 0 .5em}
.wrap{max-width:1180px;margin:auto;padding:0 16px}.topbar{background:#043f2e;color:#d1fae5;font-size:14px;padding:7px 0}
.topbar .wrap{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
header{position:sticky;top:0;z-index:50;background:rgba(255,251,235,.96);backdrop-filter:blur(10px);border-bottom:2px solid #C9A227;box-shadow:0 4px 20px rgba(6,95,70,.12)}
.nav{display:flex;align-items:center;gap:14px;padding:10px 0}.logo{display:flex;align-items:center;gap:11px;min-width:0}
.mark{width:54px;height:54px;flex:0 0 54px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#0a7a5c,#043f2e);border:3px solid #C9A227;color:#f5d67b;display:grid;place-items:center;font-family:serif;font-weight:800;font-size:19px}
.logo b{display:block;color:#065F46;font-size:19px;line-height:1.25}.logo small{color:#92700c;font-weight:600}
.menu{margin-left:auto;display:flex;gap:4px;align-items:center;flex-wrap:wrap}.menu a{padding:9px 11px;border-radius:10px;font-weight:600}.menu a:hover,.menu a.on{background:#d1fae5;color:#065F46}
.btn{display:inline-block;border:0;cursor:pointer;background:#065F46;color:#fff;padding:12px 22px;border-radius:999px;font-weight:700;font-family:inherit;font-size:16px;transition:.2s;box-shadow:0 6px 18px rgba(6,95,70,.25)}
.btn:hover{transform:translateY(-2px)}.btn.gold{background:linear-gradient(135deg,#e3b93c,#C9A227);color:#3a2c00}.btn.ghost{background:#fff;color:#065F46;border:2px solid #065F46;box-shadow:none}
.burger{display:none;margin-left:auto;background:#065F46;color:#fff;border:0;border-radius:10px;padding:10px 14px;font-size:20px;cursor:pointer}
.hero{position:relative;color:#fff;padding:78px 0 88px;background:linear-gradient(120deg,rgba(4,63,46,.96),rgba(6,95,70,.88) 55%,rgba(146,112,12,.75)),repeating-linear-gradient(45deg,#065F46 0 18px,#075e46 18px 36px);overflow:hidden}
.hero:after{content:"✦ ✦ ✦";position:absolute;right:4%;top:26px;color:rgba(245,214,123,.35);font-size:44px;letter-spacing:18px}
.hero h1{font-size:clamp(34px,6vw,62px);max-width:820px}.hero p{font-size:clamp(17px,2.4vw,21px);max-width:760px;color:#ecfdf5}
.bismillah{color:#f5d67b;font-size:20px;font-weight:700}.heroBtns{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
section{padding:58px 0}.alt{background:#fff}.secHead{text-align:center;max-width:760px;margin:0 auto 34px}.secHead h2{font-size:clamp(28px,4vw,40px);color:#065F46}
.kicker{color:#92700c;font-weight:800;letter-spacing:1px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}
.card{background:#fff;border:1px solid #e7dfc8;border-top:4px solid #C9A227;border-radius:18px;padding:24px;box-shadow:0 10px 30px rgba(31,41,55,.07);transition:.25s}
.card:hover{transform:translateY(-5px);box-shadow:0 18px 38px rgba(6,95,70,.16)}.icon{font-size:38px}.card h3{color:#065F46}
.badge{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:700}
.badge.green{background:#d1fae5;color:#065F46;border-color:#6ee7b7}.bar{height:12px;background:#e5e7eb;border-radius:99px;overflow:hidden;margin:12px 0 6px}
.bar i{display:block;height:100%;background:linear-gradient(90deg,#065F46,#C9A227);border-radius:99px;transition:width 1s}
.stats{background:linear-gradient(120deg,#043f2e,#065F46);color:#fff}.stat{text-align:center;padding:10px}.stat b{font-size:40px;color:#f5d67b;display:block;font-family:'Noto Serif Bengali',serif}
.two{display:grid;grid-template-columns:1.15fr .85fr;gap:34px;align-items:center}.portrait{background:linear-gradient(160deg,#065F46,#043f2e);border:4px solid #C9A227;border-radius:24px;color:#fff;text-align:center;padding:44px 22px}
.portrait .face{width:130px;height:130px;margin:auto;border-radius:50%;background:#FFFBEB;color:#065F46;display:grid;place-items:center;font-size:58px;border:4px solid #C9A227}
.quote{font-size:20px;border-left:5px solid #C9A227;padding-left:18px;color:#374151}
.cta{background:linear-gradient(120deg,#92700c,#C9A227);color:#2c2100;text-align:center}.cta h2{font-size:clamp(28px,4vw,42px)}
.tile{height:190px;border-radius:18px;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:20px;background:linear-gradient(160deg,#0a7a5c,#043f2e);border-bottom:5px solid #C9A227}
.tile:nth-child(3n){background:linear-gradient(160deg,#92700c,#5c4705)}.tile:nth-child(3n+2){background:linear-gradient(160deg,#14532d,#052e16)}
.tile span{font-size:42px}.form{background:#fff;border-radius:20px;padding:28px;box-shadow:0 14px 36px rgba(0,0,0,.09);border:1px solid #e7dfc8}
label{font-weight:700;display:block;margin:14px 0 6px}input,select,textarea{width:100%;padding:13px 14px;border:1.5px solid #d1d5db;border-radius:12px;font-family:inherit;font-size:16px;background:#fff}
input:focus,select:focus,textarea:focus{outline:2px solid #C9A227;border-color:#065F46}.msg{padding:14px;border-radius:12px;margin:14px 0;display:none}.msg.ok{display:block;background:#d1fae5;color:#065F46}.msg.err{display:block;background:#fee2e2;color:#991b1b}
.pay{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#FFFBEB;border:1.5px dashed #C9A227;border-radius:14px;padding:16px;margin:12px 0;flex-wrap:wrap}
.pay b{font-size:21px;letter-spacing:.5px}.copy{background:#065F46;color:#fff;border:0;padding:9px 16px;border-radius:999px;cursor:pointer;font-family:inherit;font-weight:700}
table{width:100%;border-collapse:collapse;background:#fff}th,td{padding:12px;border-bottom:1px solid #eee;text-align:left}th{background:#065F46;color:#fff}
.tableWrap{overflow-x:auto;border-radius:16px;box-shadow:0 10px 28px rgba(0,0,0,.07)}details{background:#fff;border:1px solid #e7dfc8;border-radius:14px;padding:16px 20px;margin:10px 0}
summary{font-weight:800;color:#065F46;cursor:pointer;font-size:18px}footer{background:#032e21;color:#d1fae5;padding:54px 0 110px}footer h3{color:#f5d67b}footer a{display:block;padding:4px 0}footer a:hover{color:#f5d67b}
.bottomBar{position:fixed;left:0;right:0;bottom:0;z-index:60;display:none;grid-template-columns:1fr 1fr 1fr;background:#fff;border-top:2px solid #C9A227;box-shadow:0 -6px 22px rgba(0,0,0,.14)}
.bottomBar a{text-align:center;padding:13px 4px;font-weight:800;color:#065F46}.bottomBar a:last-child{background:#C9A227;color:#2c2100}
.skel{height:180px;border-radius:18px;background:linear-gradient(100deg,#eee 40%,#f8f8f8 50%,#eee 60%);background-size:200% 100%;animation:sk 1.2s infinite}@keyframes sk{to{background-position:-200% 0}}
.reveal{animation:up .6s ease both}@keyframes up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.pageHero{background:linear-gradient(120deg,#043f2e,#065F46);color:#fff;padding:52px 0}.pageHero h1{font-size:clamp(30px,5vw,48px)}
.adminGrid{display:grid;grid-template-columns:230px 1fr;gap:22px;align-items:start}.side{background:#043f2e;border-radius:18px;padding:18px;color:#fff;position:sticky;top:96px}
.side button{display:block;width:100%;text-align:left;background:transparent;color:#fff;border:0;padding:11px;border-radius:10px;cursor:pointer;font-family:inherit;font-size:16px}.side button.on,.side button:hover{background:#065F46;color:#f5d67b}
@media(max-width:900px){.menu{display:none;position:absolute;top:100%;left:0;right:0;background:#FFFBEB;flex-direction:column;align-items:stretch;padding:14px;border-bottom:2px solid #C9A227}.menu.open{display:flex}.burger{display:block}.two,.adminGrid{grid-template-columns:1fr}.side{position:static}.bottomBar{display:grid}.logo b{font-size:16px}.mark{width:46px;height:46px;flex-basis:46px}section{padding:42px 0}}
</style></head><body>
<div class="topbar"><div class="wrap"><span>📍 কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর</span><span>📞 <a href="tel:+8801744976077">01744-976077</a> &nbsp;|&nbsp; <a href="/admin">অ্যাডমিন</a></span></div></div>
<header><div class="wrap nav"><a class="logo" href="/"><span class="mark">DH</span><span><b>দারুল হাদীছ ইসলামিক ফাউন্ডেশন</b><small>বাংলাদেশ (DHIFB) • অহিভিত্তিক জীবন ও সমাজ</small></span></a>
<button class="burger" onclick="document.getElementById('menu').classList.toggle('open')" aria-label="মেনু">☰</button>
<nav class="menu" id="menu">
<a href="/">হোম</a><a href="/about">আমাদের সম্পর্কে</a><a href="/activities">কার্যক্রম</a><a href="/projects">প্রকল্প</a><a href="/publications">প্রকাশনা</a><a href="/news">খবর</a><a href="/gallery">গ্যালারি</a><a href="/contact">যোগাযোগ</a><a class="btn gold" style="padding:10px 18px" href="/donate">অনুদান করুন</a>
</nav></div></header>
<main id="app"><section><div class="wrap"><div class="grid"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div></section></main>
<footer><div class="wrap"><div class="grid">
<div><h3>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</h3><p>অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।</p><p><span class="badge">ডেমো তথ্য</span> কিছু তথ্য ডেমো — আসল তথ্য পেলে আপডেট করা হবে।</p></div>
<div><h3>দ্রুত লিংক</h3><a href="/about">আমাদের সম্পর্কে</a><a href="/projects">প্রকল্প</a><a href="/publications">প্রকাশনা</a><a href="/donate">অনুদান করুন</a><a href="/volunteer">স্বেচ্ছাসেবী হোন</a><a href="/faq">সাধারণ প্রশ্ন</a></div>
<div><h3>যোগাযোগ</h3><p>কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর<br>মোবাইল / WhatsApp: 01744-976077<br>ইমেইল: info@darulhadeethbd.com [ডেমো]</p><a href="https://www.facebook.com/dhifb" target="_blank" rel="noopener">Facebook</a><a href="https://www.instagram.com/darulhadeethtv" target="_blank" rel="noopener">Instagram (@darulhadeethtv)</a></div>
<div><h3>নীতি</h3><a href="/privacy">গোপনীয়তা নীতি</a><a href="/terms">শর্তাবলি</a><a href="/admin">অ্যাডমিন লগইন</a></div>
</div><hr style="border-color:#14532d;margin:28px 0"><p>© ২০২৬ দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ। সর্বস্বত্ব সংরক্ষিত।</p></div></footer>
<nav class="bottomBar"><a href="tel:+8801744976077">📞 কল করুন</a><a href="https://wa.me/8801744976077" target="_blank" rel="noopener">💬 WhatsApp</a><a href="/donate">🤲 অনুদান করুন</a></nav>
<script>
var D=null,app=document.getElementById('app');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return Number(n||0).toLocaleString('bn-BD')}
function pct(p){return p.goal_amount?Math.min(100,Math.round(p.collected_amount*100/p.goal_amount)):0}
function go(e,href){e.preventDefault();history.pushState({},'',href);render();window.scrollTo(0,0)}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href');if(h&&h.charAt(0)==='/'){go(e,h);document.getElementById('menu').classList.remove('open')}});
window.addEventListener('popstate',render);
function head(t,sub){return '<div class="pageHero"><div class="wrap reveal"><span class="kicker" style="color:#f5d67b">DHIFB</span><h1>'+t+'</h1><p>'+(sub||'')+'</p></div></div>'}
function sec(t,sub,inner,alt){return '<section class="'+(alt?'alt':'')+'"><div class="wrap"><div class="secHead reveal"><span class="kicker">✦ দারুল হাদীছ ইসলামিক ফাউন্ডেশন ✦</span><h2>'+t+'</h2><p>'+(sub||'')+'</p></div>'+inner+'</div></section>'}
function projCard(p){return '<article class="card reveal"><span class="badge green">'+esc(p.status)+'</span> <span class="badge">ডেমো অগ্রগতি</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.description)+'</p><p><b>লক্ষ্য:</b> '+esc(p.goal_label||'')+'<br><b>বাজেট:</b> ৳'+bn(p.goal_amount)+' [ডেমো] &nbsp; <b>সংগৃহীত:</b> ৳'+bn(p.collected_amount)+' [ডেমো]</p><div class="bar"><i style="width:'+pct(p)+'%"></i></div><small>'+bn(pct(p))+'% সম্পন্ন [ডেমো]</small><p><a class="btn" href="/projects/'+esc(p.slug)+'">বিস্তারিত দেখুন</a></p></article>'}
function newsCard(n){return '<article class="card reveal"><span class="badge green">'+esc(n.category)+'</span> <small>'+esc(n.date)+'</small><h3>'+esc(n.title)+'</h3><p>'+esc(n.summary)+'</p><a class="btn ghost" href="/news/'+esc(n.slug)+'">বিস্তারিত পড়ুন</a></article>'}
function bookCard(b){return '<article class="card reveal" style="text-align:center"><div style="font-size:64px">📖</div><span class="badge">'+esc(b.status)+'</span><h3>'+esc(b.title)+'</h3><p>'+esc(b.description)+'</p><p><b>মূল্য:</b> '+esc(b.price)+'</p><a class="btn" href="/publications/'+esc(b.slug)+'">বিস্তারিত</a></article>'}
var AREAS=[['🎓','শিক্ষা ও গবেষণা','কুরআন ও সহীহ হাদীসভিত্তিক শিক্ষা, ক্লাস, কুইজ প্রতিযোগিতা এবং শিক্ষার্থীদের দ্বীনি জ্ঞান অর্জনে সহযোগিতা।'],['🕌','দাওয়াহ ও প্রচার','মসজিদ, সম্মেলন, সামাজিক যোগাযোগমাধ্যম ও ভিডিওর মাধ্যমে বিশুদ্ধ ইসলামের দাওয়াহ পৌঁছে দেওয়া।'],['📚','বই প্রকাশনা','দারুল হাদীছ প্রকাশনীর মাধ্যমে আকীদা, সালাত ও মৌলিক দ্বীনি শিক্ষার বই প্রকাশ ও বিনামূল্যে বিতরণ।'],['🤲','মানবিক সেবা','শীতবস্ত্র বিতরণসহ অসহায়, দুস্থ ও শীতার্ত মানুষের পাশে দাঁড়ানো।'],['🌱','যুব ও ছাত্র উন্নয়ন','যুব ও ছাত্রসমাজকে জ্ঞান, চরিত্র ও আল্লাহভীতিতে গড়ে তুলে যোগ্য দাঈ হিসেবে প্রস্তুত করা।'],['🎥','মিডিয়া কার্যক্রম','Darul Hadith Media ও Darul Hadeeth TV-এর মাধ্যমে অনলাইনে ইসলামি শিক্ষা ও দাওয়াহমূলক কনটেন্ট।']];
var GOALS=['সব মানুষের কাছে কুরআন ও সহীহ হাদীসের দাওয়াহ পৌঁছে দেওয়া।','বিশুদ্ধ আকীদা ও আমল সম্পর্কে সচেতনতা তৈরি করা।','শিক্ষামূলক ও সমাজকল্যাণমূলক কর্মসূচি পরিচালনা করা।','কুরআন-হাদীসের সঠিক অনুবাদ ও ব্যাখ্যা প্রকাশ করা।','আকীদা ও আমলের মৌলিক বই প্রকাশ করা।','আল্লাহর সন্তুষ্টি ও জান্নাত লাভের উদ্দেশ্যে কাজ করা।','অসহায় ও দুস্থ মানুষের সেবা করা।','যুব ও ছাত্রসমাজকে যোগ্য, আল্লাহভীরু দাঈ হিসেবে গড়ে তোলা।','ইসলামি শিক্ষা ও সংস্কৃতি নীতি প্রণয়ন ও বাস্তবায়নে কাজ করা।'];
function home(){
 var h='<div class="hero"><div class="wrap reveal"><div class="bismillah">বিসমিল্লাহির রাহমানির রাহীম</div><h1>অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</h1><p>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ একটি শিক্ষা, গবেষণা, দাওয়াহ ও সমাজ-সংস্কারমূলক প্রতিষ্ঠান। পবিত্র কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন গঠন, বিশুদ্ধ জ্ঞান প্রচার এবং অসহায় মানুষের পাশে দাঁড়ানোই আমাদের অঙ্গীকার।</p><div class="heroBtns"><a class="btn gold" href="/projects">আমাদের কার্যক্রম দেখুন</a><a class="btn ghost" href="/donate">অনুদান করুন</a></div></div></div>';
 h+=sec('দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ','কামদেবপুর, বিরল, দিনাজপুর থেকে পরিচালিত শিক্ষা, দাওয়াহ, প্রকাশনা ও মানবিক সেবামূলক প্রতিষ্ঠান।','<div class="two"><div><p style="font-size:18px">আমরা বিশ্বাস করি, ব্যক্তি ও সমাজের প্রকৃত সংস্কার সম্ভব আল্লাহর অহির সঠিক জ্ঞান, বিশুদ্ধ আকীদা, সৎ আমল ও উত্তম চরিত্রের মাধ্যমে। সেই লক্ষ্যেই আমরা বই প্রকাশ ও বিনামূল্যে বিতরণ, শিক্ষামূলক আয়োজন, কুইজ প্রতিযোগিতা, ইসলামি সম্মেলন, অনলাইন দাওয়াহ এবং শীতার্ত ও অসহায় মানুষের জন্য মানবিক সহযোগিতার কাজ করে যাচ্ছি।</p><a class="btn" href="/about">বিস্তারিত জানুন</a></div><div class="portrait"><div class="face">🕌</div><h3 style="color:#f5d67b">কুরআন ও সহীহ হাদীসের আলোকে</h3><p>শিক্ষা • দাওয়াহ • প্রকাশনা • মানবিক সেবা</p></div></div>');
 h+=sec('আমাদের কাজের ক্ষেত্র','','<div class="grid">'+AREAS.map(function(a){return '<div class="card reveal"><div class="icon">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'}).join('')+'</div>',1);
 h+='<section class="stats"><div class="wrap"><p style="text-align:center"><span class="badge">ডেমো তথ্য — আসল সংখ্যা পরে বসানো হবে</span></p><div class="grid">'+[['৫,০০০+','বিনামূল্যে বিতরণকৃত বই'],['২,৫০০+','উপকারভোগী মানুষ'],['৫০০+','শীতবস্ত্র পাওয়া পরিবার'],['১,০০০+','শিক্ষার্থী ও কুইজ অংশগ্রহণকারী'],['২৫','স্বেচ্ছাসেবী'],['১০,০০০+','অনলাইন অনুসারী']].map(function(s){return '<div class="stat"><b>'+s[0]+'</b>'+s[1]+' [ডেমো]</div>'}).join('')+'</div></div></section>';
 h+=sec('চলমান ও সাম্প্রতিক প্রকল্প','আপনার সহযোগিতায় এগিয়ে যাবে এই কাজগুলো।','<div class="grid">'+D.projects.slice(0,4).map(projCard).join('')+'</div><p style="text-align:center;margin-top:24px"><a class="btn" href="/projects">সব প্রকল্প দেখুন</a></p>');
 h+=sec('পরিচালকের বাণী','','<div class="two"><div class="portrait"><div class="face">👤</div><h3 style="color:#f5d67b">এম ওমর ফারুক</h3><p>প্রতিষ্ঠাতা ও পরিচালক<br>কামিল মাস্টার্স (প্রথম শ্রেণি), হাদীস বিভাগ<br>ইসলামি আরবি বিশ্ববিদ্যালয়, ঢাকা</p></div><div><p class="quote">“আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা। জ্ঞান, আমল, চরিত্র ও মানবসেবার সমন্বয়ে একটি আল্লাহভীরু প্রজন্ম তৈরি করাই আমাদের প্রচেষ্টা। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা আমাদের এই পথচলাকে এগিয়ে নেবে, ইনশাআল্লাহ।”</p><a class="btn ghost" href="/director">পরিচালক সম্পর্কে</a></div></div>',1);
 h+=sec('সর্বশেষ খবর','','<div class="grid">'+D.news.slice(0,3).map(newsCard).join('')+'</div><p style="text-align:center;margin-top:24px"><a class="btn" href="/news">সব খবর দেখুন</a></p>');
 h+='<section class="cta"><div class="wrap reveal"><h2>আপনার সাদাকাহ হতে পারে সাদাকায়ে জারিয়া</h2><p style="font-size:19px">একটি বই, একটি শীতবস্ত্র কিংবা মাসে মাত্র ১০০ টাকার সহযোগিতাও একজন মানুষের জীবনে পরিবর্তন আনতে পারে।</p><a class="btn" href="/donate">এখনই অনুদান করুন</a> <a class="btn ghost" href="/monthly-donor">মাসিক দাতা হোন</a></div></section>';
 return h;
}
function simplePage(title,sub,inner){return head(title,sub)+'<section><div class="wrap" style="max-width:900px">'+inner+'</div></section>'}
function payRow(label,num,note){return '<div class="pay"><div><small>'+label+'</small><br><b>'+num+'</b>'+(note?' <span class="badge">'+note+'</span>':'')+'</div><button class="copy" onclick="copyNum(this,\''+num.replace(/[^0-9+]/g,'')+'\')">Copy</button></div>'}
window.copyNum=function(btn,num){navigator.clipboard.writeText(num).then(function(){btn.textContent='Copied ✓';setTimeout(function(){btn.textContent='Copy'},1800)})};
function formMsg(id){return '<div class="msg" id="'+id+'"></div>'}
window.submitForm=function(ev,url,msgId){ev.preventDefault();var f=ev.target,b={};new FormData(f).forEach(function(v,k){b[k]=v});
 fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  var m=document.getElementById(msgId);m.className='msg '+(d.ok?'ok':'err');m.textContent=d.message||d.error||'সমস্যা হয়েছে';if(d.ok)f.reset();
 }).catch(function(){var m=document.getElementById(msgId);m.className='msg err';m.textContent='নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।'});return false};
function render(){
 var path=location.pathname.replace(/\/$/,'')||'/';
 document.querySelectorAll('.menu a').forEach(function(a){a.classList.toggle('on',a.getAttribute('href')===path)});
 if(path==='/admin')return adminPage();
 if(!D){app.innerHTML='<section><div class="wrap"><div class="grid"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div></section>';return}
 var parts=path.split('/').filter(Boolean),h='';
 if(path==='/')h=home();
 else if(path==='/about')h=simplePage('আমাদের সম্পর্কে','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে','<div class="card"><p style="font-size:18px">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) দিনাজপুর জেলার বিরল উপজেলার কামদেবপুরভিত্তিক একটি শিক্ষা, গবেষণা, দাওয়াহ ও সমাজ-সংস্কারমূলক ধর্মীয় প্রতিষ্ঠান।</p><p>আমাদের মূল লক্ষ্য <b>অহিভিত্তিক জীবন ও সমাজ গড়া</b>। পবিত্র কুরআন ও সহীহ হাদীসের বিশুদ্ধ জ্ঞান মানুষের কাছে পৌঁছে দেওয়া, সঠিক আকীদা ও আমলের প্রতি সচেতনতা তৈরি করা, যুব ও ছাত্রসমাজকে উত্তম চরিত্রে গড়ে তোলা এবং অসহায় মানুষের সেবা করাই আমাদের কাজের প্রধান দিক।</p><p>প্রতিষ্ঠানটি বই প্রকাশ ও বিনামূল্যে বিতরণ, শিক্ষামূলক ক্লাস ও কুইজ প্রতিযোগিতা, ইসলামি সম্মেলনে সহযোগিতা, অনলাইন দাওয়াহ এবং শীতবস্ত্র বিতরণের মতো মানবিক কার্যক্রম পরিচালনা করে আসছে।</p><div class="tableWrap"><table><tr><th>বিষয়</th><th>তথ্য</th></tr><tr><td>ঠিকানা</td><td>কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর</td></tr><tr><td>প্রতিষ্ঠাতা ও পরিচালক</td><td>এম ওমর ফারুক</td></tr><tr><td>মোবাইল / WhatsApp</td><td>01744-976077</td></tr><tr><td>প্রতিষ্ঠার সাল</td><td>২০২২ <span class="badge">ডেমো</span></td></tr><tr><td>নিবন্ধন</td><td>DINAJPUR-0000/2022 <span class="badge">ডেমো — আসল নম্বর বসাতে হবে</span></td></tr><tr><td>অফিস সময়</td><td>শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা <span class="badge">ডেমো</span></td></tr></table></div><p style="margin-top:20px"><a class="btn" href="/goals">লক্ষ্য ও উদ্দেশ্য</a> <a class="btn ghost" href="/committee">কমিটি দেখুন</a></p></div>');
 else if(path==='/goals')h=simplePage('লক্ষ্য ও উদ্দেশ্য','অহিভিত্তিক জীবন ও সমাজ গঠনের মাধ্যমে আল্লাহভীরু, জ্ঞানী ও চরিত্রবান প্রজন্ম তৈরি করা।','<div class="grid">'+GOALS.map(function(g,i){return '<div class="card"><div class="icon">'+(i+1)+'</div><p style="font-size:18px">'+g+'</p></div>'}).join('')+'</div>');
 else if(path==='/director')h=simplePage('পরিচালকের বাণী','','<div class="two"><div class="portrait"><div class="face">👤</div><h3 style="color:#f5d67b">এম ওমর ফারুক</h3><p>প্রতিষ্ঠাতা ও পরিচালক<br>কামিল মাস্টার্স (প্রথম শ্রেণি), হাদীস বিভাগ<br>ইসলামি আরবি বিশ্ববিদ্যালয়, ঢাকা<br>ডিপ্লোমা ইন লাইব্রেরি অ্যান্ড সায়েন্স</p></div><div><p class="quote">“আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা। জ্ঞান, আমল, চরিত্র ও মানবসেবার সমন্বয়ে একটি আল্লাহভীরু প্রজন্ম তৈরি করাই আমাদের প্রচেষ্টা। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা আমাদের এই পথচলাকে এগিয়ে নেবে, ইনশাআল্লাহ।”</p><p>যোগাযোগ: 01744-976077</p></div></div>');
 else if(path==='/committee')h=head('কমিটি ও দায়িত্বশীল','<span class="badge">ডেমো তথ্য</span> ডেমো নামগুলো আসল নাম পেলে বদলে দেওয়া হবে।')+sec('পরিচালনা কমিটি','','<div class="grid">'+D.committee.map(function(c){return '<div class="card" style="text-align:center"><div style="font-size:52px">👤</div><h3>'+esc(c.name)+'</h3><p><b style="color:#92700c">'+esc(c.designation)+'</b><br>'+esc(c.duty||'')+(c.phone?'<br>'+esc(c.phone):'')+'</p></div>'}).join('')+'</div>');
 else if(path==='/departments')h=head('বিভাগসমূহ','')+sec('আমাদের বিভাগ','','<div class="grid">'+[['🎓','শিক্ষা বিভাগ','ক্লাস, কোচিং, কুইজ প্রতিযোগিতা ও ভবিষ্যৎ স্কুল/মাদ্রাসা পরিকল্পনা।'],['🕌','দাওয়াহ বিভাগ','সম্মেলন, আলোচনা সভা, লিফলেট ও অনলাইন দাওয়াহ।'],['🔎','গবেষণা বিভাগ','কুরআন-হাদীস গবেষণা, অনুবাদ ও ব্যাখ্যার প্রস্তুতি।'],['📚','প্রকাশনা বিভাগ','দারুল হাদীছ প্রকাশনী — বই প্রকাশ ও বিনামূল্যে বিতরণ।'],['🤲','মানবিক সেবা বিভাগ','শীতবস্ত্র ও অসহায় মানুষের সেবা।'],['🎥','মিডিয়া বিভাগ','Darul Hadith Media / Darul Hadeeth TV।'],['📖','পাঠাগার বিভাগ','কামদেবপুর যুব কল্যাণ সমিতি ও পাঠাগার [ডেমো সম্পর্ক]।'],['💰','অর্থ ও অনুদান বিভাগ','দাতা ব্যবস্থাপনা, রসিদ ও প্রকল্প প্রতিবেদন।']].map(function(a){return '<div class="card"><div class="icon">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'}).join('')+'</div>');
 else if(path==='/activities')h=head('কার্যক্রম','শিক্ষা, দাওয়াহ, প্রকাশনা, মানবিক সেবা ও মিডিয়া।')+sec('আমাদের কার্যক্রম','','<div class="grid">'+AREAS.map(function(a){return '<div class="card"><div class="icon">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'}).join('')+'</div>')+sec('বার্ষিক কর্মসূচি','<span class="badge">ডেমো পরিকল্পনা</span>','<div class="tableWrap"><table><tr><th>সময়</th><th>কর্মসূচি</th></tr>'+[['রমজান','ইফতার ও খাদ্য সহযোগিতা, কুরআন বিতরণ [ডেমো]'],['ঈদুল ফিতর','ঈদ উপহার বিতরণ [ডেমো]'],['ঈদুল আজহা','কুরবানির গোশত বিতরণ [ডেমো]'],['সারা বছর','বিনামূল্যে বই বিতরণ ও অনলাইন দাওয়াহ'],['অক্টোবর–নভেম্বর','ইসলামী মহাসম্মেলন'],['নভেম্বর–ডিসেম্বর','শীতবস্ত্র বিতরণ']].map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'}).join('')+'</table></div>',1);
 else if(path==='/projects')h=head('প্রকল্প','চলমান ও পরিকল্পনাধীন প্রকল্পসমূহ। অগ্রগতির সংখ্যা ডেমো।')+sec('সব প্রকল্প','','<div class="grid">'+D.projects.map(projCard).join('')+'</div>');
 else if(parts[0]==='projects'&&parts[1]){var p=D.projects.find(function(x){return x.slug===parts[1]});h=p?simplePage(esc(p.title),esc(p.status),'<div class="card"><p style="font-size:19px">'+esc(p.description)+'</p><p><b>লক্ষ্য:</b> '+esc(p.goal_label||'')+'<br><b>বাজেট:</b> ৳'+bn(p.goal_amount)+' <span class="badge">ডেমো</span><br><b>সংগৃহীত:</b> ৳'+bn(p.collected_amount)+' <span class="badge">ডেমো</span></p><div class="bar"><i style="width:'+pct(p)+'%"></i></div><p>'+bn(pct(p))+'% সম্পন্ন [ডেমো]</p><a class="btn gold" href="/donate">এই প্রকল্পে অনুদান করুন</a></div>'):simplePage('পাওয়া যায়নি','','<p>প্রকল্পটি পাওয়া যায়নি। <a href="/projects">সব প্রকল্প</a></p>')}
 else if(path==='/publications')h=head('প্রকাশনা','দারুল হাদীছ প্রকাশনী')+sec('আমাদের বই','','<div class="grid">'+D.publications.map(bookCard).join('')+'</div>');
 else if(parts[0]==='publications'&&parts[1]){var b=D.publications.find(function(x){return x.slug===parts[1]});h=b?simplePage(esc(b.title),esc(b.status),'<div class="card" style="text-align:center"><div style="font-size:90px">📖</div><p style="font-size:18px">'+esc(b.description)+'</p><p><b>লেখক/প্রকাশক:</b> '+esc(b.author)+'<br><b>পৃষ্ঠা:</b> '+esc(b.pages)+'<br><b>মূল্য:</b> '+esc(b.price)+'</p><a class="btn" href="/contact">বই পেতে যোগাযোগ করুন</a></div>'):simplePage('পাওয়া যায়নি','','<p><a href="/publications">সব বই</a></p>')}
 else if(path==='/education')h=simplePage('শিক্ষা কার্যক্রম','আল-ফালাহ মাদ্রাসা কোচিং সেন্টার ও ভবিষ্যৎ শিক্ষা প্রতিষ্ঠান।','<div class="grid"><div class="card"><h3>আল-ফালাহ মাদ্রাসা কোচিং সেন্টার</h3><p>স্থান: কামদেবপুর, বিরল, দিনাজপুর<br>শিক্ষক: এম ওমর ফারুক<br>শ্রেণি: ষষ্ঠ থেকে দাখিল <span class="badge">ডেমো</span><br>বিষয়: আরবি, কুরআন, হাদীস, ফিকহ, বাংলা, ইংরেজি, গণিত <span class="badge">ডেমো</span><br>সময়: বিকাল ৩টা – সন্ধ্যা ৭টা <span class="badge">ডেমো</span><br>মাসিক বেতন: ৫০০ টাকা <span class="badge">ডেমো</span></p><a class="btn" href="/contact">ভর্তির জন্য যোগাযোগ</a></div><div class="card"><h3>Darul Hadith Ideal School</h3><p>Knowledge, Discipline, Excellence — জ্ঞান, শৃঙ্খলা, উৎকর্ষ। বাংলা, ইংরেজি ও আরবি সমন্বয়ে আধুনিক মাদ্রাসা/স্কুল গড়ার পরিকল্পনা।</p><span class="badge">পরিকল্পনাধীন — ভর্তি শুরু হয়নি</span></div><div class="card"><h3>কুইজ প্রতিযোগিতা</h3><p>ষষ্ঠ থেকে দশম শ্রেণির শিক্ষার্থীদের জন্য কুরআন, হাদীস, সীরাত ও ইসলামি ইতিহাস বিষয়ে প্রতিযোগিতা <span class="badge">ডেমো নিয়ম</span>। পুরস্কার: বই, সনদ ও ক্রেস্ট।</p></div></div>');
 else if(path==='/library')h=simplePage('পাঠাগার','কামদেবপুর যুব কল্যাণ সমিতি ও পাঠাগার','<div class="card"><p><span class="badge">ডেমো তথ্য</span></p><p style="font-size:18px">বই সংখ্যা: ১,০০০+ [ডেমো]<br>বিভাগ: কুরআন-হাদীস, ফিকহ, সীরাত, ইতিহাস, সাধারণ জ্ঞান, শিশু বই [ডেমো]<br>খোলার সময়: বিকাল ৩টা – রাত ৮টা [ডেমো]<br>সদস্য ফি: মাসে ৫০ টাকা [ডেমো]<br>বই ধার: ৭ দিনের জন্য ২টি বই [ডেমো]</p></div>');
 else if(path==='/news')h=head('খবর ও অনুষ্ঠান','')+sec('সর্বশেষ খবর','','<div class="grid">'+D.news.map(newsCard).join('')+'</div>');
 else if(parts[0]==='news'&&parts[1]){var n=D.news.find(function(x){return x.slug===parts[1]});h=n?simplePage(esc(n.title),esc(n.category)+' • '+esc(n.date),'<div class="card"><p style="font-size:19px">'+esc(n.content)+'</p><p><a class="btn ghost" href="/news">সব খবর</a></p></div>'):simplePage('পাওয়া যায়নি','','<p><a href="/news">সব খবর</a></p>')}
 else if(path==='/gallery')h=head('গ্যালারি','কার্যক্রমের অ্যালবাম — আসল ছবি পরে যোগ করা হবে।')+sec('ছবির অ্যালবাম','','<div class="grid">'+D.gallery.map(function(g){return '<div class="tile reveal"><span>🖼️</span><small>'+esc(g.album)+'</small><h3 style="color:#fff">'+esc(g.title)+'</h3><p>'+esc(g.description||'')+'</p></div>'}).join('')+'</div>');
 else if(path==='/video')h=head('ভিডিও','Darul Hadith Media / Darul Hadeeth TV')+sec('ভিডিও ও মিডিয়া','','<div class="grid">'+[['▶️','দাওয়াহ ভিডিও','Facebook পেজে দেখুন','https://www.facebook.com/dhifb'],['▶️','Darul Hadeeth TV','Instagram-এ দেখুন','https://www.instagram.com/darulhadeethtv'],['🎙️','ইসলামি আলোচনা','সম্মেলন ও আলোচনার ভিডিও শীঘ্রই যোগ হবে [ডেমো]','/news']].map(function(v){return '<div class="card" style="text-align:center"><div style="font-size:56px">'+v[0]+'</div><h3>'+v[1]+'</h3><p>'+v[2]+'</p><a class="btn" href="'+v[3]+'" target="_blank" rel="noopener">দেখুন</a></div>'}).join('')+'</div>');
 else if(path==='/donate'||path==='/monthly-donor'){
  var monthly=path==='/monthly-donor';
  h=head(monthly?'মাসিক দাতা হোন':'অনুদান করুন',monthly?'মাসে মাত্র ১০০ টাকা থেকে শুরু করে নিয়মিত সহযোগিতা করুন।':'আপনার সাদাকাহ হতে পারে সাদাকায়ে জারিয়া।')
  +'<section><div class="wrap"><div class="two" style="align-items:start"><div class="card"><h3>অনুদান পাঠানোর নম্বর</h3>'
  +payRow('বিকাশ (পার্সোনাল)','01730-590728','')+payRow('রকেট (পার্সোনাল)','01748-304274+1','')+payRow('নগদ (পার্সোনাল)','01744-976077','ডেমো — আসল নম্বর বসাতে হবে')
  +'<p><b>ব্যাংক:</b> ইসলামী ব্যাংক বাংলাদেশ, বিরল শাখা <span class="badge">ডেমো</span><br>অ্যাকাউন্ট: 2050-XXXX-XXXX-XXXX <span class="badge">ডেমো — আসল নম্বর ছাড়া পাঠাবেন না</span></p>'
  +'<h3>নির্দেশনা</h3><ol><li>পছন্দের মাধ্যমে টাকা পাঠান।</li><li>রেফারেন্সে খাত লিখুন: WINTER / BOOK / MONTHLY / GENERAL</li><li>স্ক্রিনশটসহ WhatsApp-এ জানান: 01744-976077</li><li>রসিদ/নিশ্চিতকরণ চেয়ে নিন।</li></ol><p><span class="badge">সতর্কতা</span> টাকা পাঠানোর আগে নম্বর নিশ্চিত করে নিন।</p></div>'
  +'<form class="form" onsubmit="return submitForm(event,\'/api/donation\',\'dmsg\')"><h3>'+(monthly?'মাসিক দাতার তথ্য দিন':'অনুদানের তথ্য জানান')+'</h3>'+formMsg('dmsg')
  +'<label>আপনার নাম</label><input name="donor_name" placeholder="নাম প্রকাশে অনিচ্ছুক হলে খালি রাখুন">'
  +'<label>মোবাইল নম্বর *</label><input name="phone" required placeholder="01XXXXXXXXX">'
  +'<label>অনুদানের পরিমাণ (টাকা) *</label><input name="amount" type="number" min="1" required value="'+(monthly?'100':'')+'">'
  +'<label>মাধ্যম</label><select name="method"><option>বিকাশ</option><option>রকেট</option><option>নগদ</option><option>ব্যাংক</option><option>নগদ অর্থ</option></select>'
  +'<label>খাত / প্রকল্প</label><select name="project"><option>'+(monthly?'মাসিক অনুদান':'সাধারণ অনুদান')+'</option>'+D.projects.map(function(p){return '<option>'+esc(p.title)+'</option>'}).join('')+'</select>'
  +'<label>রেফারেন্স / TrxID</label><input name="reference" placeholder="WINTER / BOOK / MONTHLY">'
  +'<p><button class="btn gold" style="width:100%">তথ্য জমা দিন</button></p></form></div></div></section>';
 }
 else if(path==='/volunteer')h=simplePage('আমাদের সঙ্গে যুক্ত হোন','সময়, শ্রম, দক্ষতা ও দোয়ার মাধ্যমে অংশ নিন।','<form class="form" onsubmit="return submitForm(event,\'/api/volunteer\',\'vmsg\')">'+formMsg('vmsg')+'<label>নাম *</label><input name="name" required><label>মোবাইল *</label><input name="phone" required><label>ঠিকানা / জেলা</label><input name="address"><label>কোন কাজে যুক্ত হতে চান</label><select name="interest"><option>বই বিতরণ</option><option>শীতবস্ত্র বিতরণ</option><option>কুইজ প্রতিযোগিতা</option><option>ছবি, ভিডিও ও ডিজাইন</option><option>লেখালেখি ও অনুবাদ</option><option>দাওয়াহ কার্যক্রম</option><option>মাসিক দাতা</option></select><label>বার্তা</label><textarea name="message" rows="4"></textarea><p><button class="btn" style="width:100%">জমা দিন</button></p></form>');
 else if(path==='/faq')h=simplePage('সাধারণ প্রশ্ন','','<div>'+[['দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ কোথায় অবস্থিত?','দিনাজপুর জেলার বিরল উপজেলার কামদেবপুর (বানুপাড়া) এলাকায়।'],['এটি কি সরকারি ইসলামিক ফাউন্ডেশন?','না। এটি সরকারি ইসলামিক ফাউন্ডেশন বাংলাদেশ থেকে আলাদা একটি প্রতিষ্ঠান।'],['প্রতিষ্ঠানটির মূল লক্ষ্য কী?','অহিভিত্তিক জীবন ও সমাজ গড়া — কুরআন ও সহীহ হাদীসের আলোকে শিক্ষা, দাওয়াহ, প্রকাশনা ও মানবিক সেবা।'],['কীভাবে অনুদান দিতে পারি?','অনুদান পেজে দেওয়া বিকাশ/রকেট নম্বরে টাকা পাঠিয়ে WhatsApp-এ জানাতে হবে। টাকা পাঠানোর আগে নম্বর নিশ্চিত করে নিন।'],['মাসিক অনুদান দেওয়া যায় কি?','হ্যাঁ, মাসে মাত্র ১০০ টাকা থেকেও মাসিক সহযোগিতা করা যায়।'],['বিনামূল্যে বই কীভাবে পাব?','01744-976077 নম্বরে কল বা WhatsApp করে বই পাওয়া যাবে কিনা জেনে নিন।'],['স্কুল/মাদ্রাসায় ভর্তি কবে?','শিক্ষা প্রতিষ্ঠানটি এখনো পরিকল্পনাধীন। ভর্তির তথ্য নিশ্চিত হলে ওয়েবসাইটে প্রকাশ করা হবে।'],['স্বেচ্ছাসেবী হিসেবে কীভাবে যুক্ত হব?','“যুক্ত হোন” পেজের ফরম পূরণ করুন অথবা WhatsApp-এ মেসেজ করুন।']].map(function(f){return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'}).join('')+'</div>');
 else if(path==='/contact')h=head('যোগাযোগ করুন','')+'<section><div class="wrap"><div class="two" style="align-items:start"><div class="card"><h3>যোগাযোগের তথ্য</h3><p style="font-size:18px">📍 কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর<br>📞 মোবাইল / WhatsApp: <a href="tel:+8801744976077"><b>01744-976077</b></a><br>✉️ ইমেইল: info@darulhadeethbd.com <span class="badge">ডেমো</span><br>🕘 অফিস সময়: শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা <span class="badge">ডেমো</span></p><p><a class="btn" href="https://wa.me/8801744976077" target="_blank" rel="noopener">WhatsApp-এ মেসেজ করুন</a></p><p><a href="https://www.facebook.com/dhifb" target="_blank" rel="noopener">Facebook</a> • <a href="https://www.instagram.com/darulhadeethtv" target="_blank" rel="noopener">Instagram</a></p></div><form class="form" onsubmit="return submitForm(event,\'/api/contact\',\'cmsg\')"><h3>বার্তা পাঠান</h3>'+formMsg('cmsg')+'<label>আপনার নাম *</label><input name="name" required><label>মোবাইল নম্বর *</label><input name="phone" required><label>বিষয়</label><input name="subject"><label>বার্তা *</label><textarea name="message" rows="5" required></textarea><p><button class="btn" style="width:100%">পাঠান</button></p></form></div></div></section>';
 else if(path==='/privacy')h=simplePage('গোপনীয়তা নীতি','','<div class="card"><p>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ ওয়েবসাইট ব্যবহারকারীদের ব্যক্তিগত তথ্যের গোপনীয়তাকে সম্মান করে। যোগাযোগ, অনুদান ও স্বেচ্ছাসেবী ফরমে দেওয়া তথ্য শুধুমাত্র প্রতিষ্ঠানের কাজে ব্যবহার করা হবে এবং তৃতীয় পক্ষের কাছে বিক্রি বা হস্তান্তর করা হবে না।</p></div>');
 else if(path==='/terms')h=simplePage('শর্তাবলি','','<div class="card"><p>এই ওয়েবসাইটের লেখা, ছবি ও প্রকাশনা প্রতিষ্ঠানের অনুমতি ছাড়া বাণিজ্যিক কাজে ব্যবহার করা যাবে না। দ্বীনি প্রচারের উদ্দেশ্যে সূত্র উল্লেখ করে শেয়ার করা যাবে।</p><h3>অনুদান ফেরত নীতি [ডেমো]</h3><p>ভুলবশত অনুদান পাঠালে ৭ দিনের মধ্যে প্রমাণসহ যোগাযোগ করলে যাচাই সাপেক্ষে ফেরতের ব্যবস্থা করা হবে।</p></div>');
 else h=simplePage('পেজ পাওয়া যায়নি (404)','','<div class="card" style="text-align:center"><div style="font-size:64px">🕌</div><p>আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।</p><a class="btn" href="/">হোমে ফিরুন</a></div>');
 app.innerHTML=h;
}
var ADMIN_TABLES={news:['title','slug','category','image','summary','content','date','status'],projects:['title','slug','image','description','goal_amount','collected_amount','goal_label','status','serial'],publications:['title','slug','author','cover','pages','price','description','status'],gallery:['title','album','image','description'],committee:['name','designation','photo','phone','duty','serial']};
var adminTab='news',adminRows=[];
function adminPage(){
 app.innerHTML=head('অ্যাডমিন প্যানেল','খবর, প্রকল্প, বই, গ্যালারি, কমিটি ও বার্তা পরিচালনা করুন।')+'<section><div class="wrap" id="adminBox"><div class="skel"></div></div></section>';
 fetch('/api/admin/status').then(function(r){return r.json()}).then(function(s){
  var box=document.getElementById('adminBox');if(!box)return;
  if(s.needsSetup){box.innerHTML='<form class="form" style="max-width:480px;margin:auto" onsubmit="return adminAuth(event,\'/api/admin/setup\')"><h3>প্রথমবার অ্যাডমিন তৈরি করুন</h3><p>নিজের ইউজারনেম ও শক্তিশালী পাসওয়ার্ড সেট করুন। এই পাসওয়ার্ড কারও সঙ্গে শেয়ার করবেন না।</p><div class="msg" id="amsg"></div><label>ইউজারনেম</label><input name="username" required><label>পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</label><input name="password" type="password" required minlength="8"><p><button class="btn" style="width:100%">অ্যাডমিন তৈরি করুন</button></p></form>';return}
  if(!s.loggedIn){box.innerHTML='<form class="form" style="max-width:480px;margin:auto" onsubmit="return adminAuth(event,\'/api/admin/login\')"><h3>অ্যাডমিন লগইন</h3><div class="msg" id="amsg"></div><label>ইউজারনেম</label><input name="username" required><label>পাসওয়ার্ড</label><input name="password" type="password" required><p><button class="btn" style="width:100%">লগইন করুন</button></p></form>';return}
  var tabs=[['news','📰 খবর'],['projects','🎯 প্রকল্প'],['publications','📚 প্রকাশনা'],['gallery','🖼️ গ্যালারি'],['committee','👥 কমিটি'],['messages','✉️ বার্তা'],['volunteers','🙋 স্বেচ্ছাসেবী'],['donations','🤲 অনুদান'],['settings','⚙️ সেটিংস']];
  box.innerHTML='<div class="adminGrid"><aside class="side"><p>স্বাগতম, <b>'+esc(s.username)+'</b></p>'+tabs.map(function(t){return '<button data-tab="'+t[0]+'" onclick="adminLoad(\''+t[0]+'\')">'+t[1]+'</button>'}).join('')+'<button onclick="adminLogout()">🚪 লগআউট</button></aside><div id="adminMain"><div class="skel"></div></div></div>';
  adminLoad('news');
 });
}
window.adminAuth=function(ev,url){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  if(d.ok){adminPage()}else{var m=document.getElementById('amsg');m.className='msg err';m.textContent=d.error||'সমস্যা হয়েছে'}});return false};
window.adminLogout=function(){fetch('/api/admin/logout',{method:'POST'}).then(adminPage)};
window.adminLoad=function(tab){adminTab=tab;document.querySelectorAll('.side button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===tab)});
 var main=document.getElementById('adminMain');main.innerHTML='<div class="skel"></div>';
 fetch('/api/admin/'+tab).then(function(r){return r.json()}).then(function(d){
  adminRows=d.rows||[];
  if(tab==='settings'){main.innerHTML='<form class="form" onsubmit="return saveSettings(event)"><h3>ওয়েবসাইট সেটিংস</h3><div class="msg" id="smsg"></div>'+adminRows.map(function(r){return '<label>'+esc(r.key)+'</label><input name="'+esc(r.key)+'" value="'+esc(r.value)+'">'}).join('')+'<p><button class="btn">সংরক্ষণ করুন</button></p></form>';return}
  var cols=ADMIN_TABLES[tab];
  var formHtml=cols?'<form class="form" id="crudForm" onsubmit="return saveRow(event)"><h3 id="crudTitle">নতুন যোগ করুন</h3><input type="hidden" name="id"><div class="msg" id="crudMsg"></div>'+cols.map(function(c){return '<label>'+c+'</label>'+(c==='description'||c==='content'||c==='summary'?'<textarea name="'+c+'" rows="3"></textarea>':'<input name="'+c+'">')}).join('')+'<p><button class="btn">সংরক্ষণ করুন</button> <button type="button" class="btn ghost" onclick="document.getElementById(\'crudForm\').reset();document.getElementById(\'crudTitle\').textContent=\'নতুন যোগ করুন\'">পরিষ্কার করুন</button></p></form>':'';
  var keys=adminRows.length?Object.keys(adminRows[0]):['id'];
  main.innerHTML=formHtml+'<div class="tableWrap" style="margin-top:22px"><table><tr>'+keys.map(function(k){return '<th>'+k+'</th>'}).join('')+'<th>কাজ</th></tr>'
   +adminRows.map(function(r){return '<tr>'+keys.map(function(k){return '<td>'+esc(String(r[k]==null?'':r[k]).slice(0,80))+'</td>'}).join('')+'<td style="white-space:nowrap">'+(cols?'<button class="copy" onclick="editRow('+r.id+')">Edit</button> ':'')+'<button class="copy" style="background:#991b1b" onclick="delRow('+r.id+')">Delete</button></td></tr>'}).join('')
   +'</table></div>'+(adminRows.length?'':'<p>কোনো তথ্য নেই।</p>');
 });
};
window.editRow=function(id){var r=adminRows.find(function(x){return x.id===id});var f=document.getElementById('crudForm');if(!r||!f)return;
 Object.keys(r).forEach(function(k){if(f.elements[k])f.elements[k].value=r[k]==null?'':r[k]});
 document.getElementById('crudTitle').textContent='সম্পাদনা করুন (ID '+id+')';f.scrollIntoView({behavior:'smooth'})};
window.saveRow=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){if(v!=='')b[k]=v});
 var id=b.id;delete b.id;
 fetch('/api/admin/'+adminTab+(id?'/'+id:''),{method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 .then(function(r){return r.json()}).then(function(d){if(d.ok){adminLoad(adminTab);loadData()}else{var m=document.getElementById('crudMsg');m.className='msg err';m.textContent=d.error||'সমস্যা'}});return false};
window.delRow=function(id){if(!confirm('নিশ্চিতভাবে মুছে ফেলবেন?'))return;fetch('/api/admin/'+adminTab+'/'+id,{method:'DELETE'}).then(function(){adminLoad(adminTab);loadData()})};
window.saveSettings=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 fetch('/api/admin/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  var m=document.getElementById('smsg');m.className='msg '+(d.ok?'ok':'err');m.textContent=d.ok?'সংরক্ষণ হয়েছে ✓':(d.error||'সমস্যা');loadData()});return false};
function loadData(){return fetch('/api/bootstrap').then(function(r){return r.json()}).then(function(d){D=d;if(location.pathname!=='/admin')render()}).catch(function(){app.innerHTML='<section><div class="wrap"><div class="card">তথ্য লোড করা যায়নি। পেজটি রিফ্রেশ করুন।</div></div></section>'})}
render();loadData();
</script></body></html>`;
