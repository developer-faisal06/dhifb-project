const ROOT_HTML=/*ROOT_HTML*/"";
// DHIFB — Darul Hadeeth Islamic Foundation Bangladesh
// API for the Next.js site (Pages advanced mode _worker.js). No secrets in code.
const TABLES = {
  services:["title","description","content","icon","link","serial","image"],
  activities:["title","description","content","icon","link","serial"],
  goals:["title","serial"],
  news:["title","slug","category","image","summary","content","date","status"],
  projects:["title","slug","image","description","content","goal_amount","collected_amount","goal_label","status","serial"],
  publications:["title","slug","author","cover","pages","price","description","content","pdf","status"],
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
async function audit(env,username,action,detail){
  try{
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,action TEXT,detail TEXT,created_at INTEGER)").run();
    await env.DB.prepare("INSERT INTO audit_log(username,action,detail,created_at) VALUES(?,?,?,?)").bind(username||"",action,String(detail||"").slice(0,300),Date.now()).run();
  }catch(e){}
}
async function api(req,env,url){
  const p=url.pathname;
  if(p==="/api/health"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM projects").first();return json({ok:true,service:"dhifb-project",projects:r.c,time:new Date().toISOString()})}
  if(p==="/api/bootstrap"){
    const q=async(sql)=>{const r=await env.DB.prepare(sql).all();return r.results};
    const safe=async(sql)=>{try{return await q(sql)}catch(e){return[]}};
    const [settings,projects,news,publications,gallery,committee,services,activities,goals]=await Promise.all([
      q("SELECT key,value FROM settings"),q("SELECT * FROM projects ORDER BY serial,id"),
      q("SELECT * FROM news WHERE status='published' ORDER BY date DESC,id DESC"),
      q("SELECT * FROM publications ORDER BY id"),q("SELECT * FROM gallery ORDER BY id"+(url.searchParams.get("lite")?" LIMIT 12":"")),
      q("SELECT * FROM committee ORDER BY serial,id"),
      safe("SELECT * FROM services ORDER BY serial,id"),safe("SELECT * FROM activities ORDER BY serial,id"),
      safe("SELECT * FROM goals ORDER BY serial,id")]);
    const S={};settings.forEach(r=>S[r.key]=r.value);
    return json({settings:S,projects,news,publications,gallery,committee,services,activities,goals},200,{"Cache-Control":"public, max-age=30, s-maxage=120, stale-while-revalidate=600"});
  }
  if(req.method==="POST"&&p==="/api/contact"){const b=await body(req);if(!b.name||!b.phone||!b.message)return json({error:"নাম, মোবাইল ও বার্তা আবশ্যক"},400);
    await env.DB.prepare("INSERT INTO messages(name,phone,subject,message) VALUES(?,?,?,?)").bind(String(b.name).slice(0,120),String(b.phone).slice(0,30),String(b.subject||"").slice(0,200),String(b.message).slice(0,3000)).run();return json({ok:true,message:"আপনার বার্তা পৌঁছেছে, ধন্যবাদ।"})}
  if(req.method==="POST"&&p==="/api/volunteer"){const b=await body(req);if(!b.name||!b.phone)return json({error:"নাম ও মোবাইল আবশ্যক"},400);
    await env.DB.prepare("INSERT INTO volunteers(name,phone,address,interest,message) VALUES(?,?,?,?,?)").bind(String(b.name).slice(0,120),String(b.phone).slice(0,30),String(b.address||"").slice(0,300),String(b.interest||"").slice(0,200),String(b.message||"").slice(0,3000)).run();return json({ok:true,message:"স্বেচ্ছাসেবী হিসেবে আপনার তথ্য জমা হয়েছে।"})}
  if(req.method==="POST"&&p==="/api/donation"){const b=await body(req);if(!b.phone||!b.amount)return json({error:"মোবাইল ও অনুদানের পরিমাণ আবশ্যক"},400);
    await env.DB.prepare("INSERT INTO donations(donor_name,phone,amount,method,reference,project) VALUES(?,?,?,?,?,?)").bind(String(b.donor_name||"নাম প্রকাশে অনিচ্ছুক").slice(0,120),String(b.phone).slice(0,30),parseInt(b.amount)||0,String(b.method||"").slice(0,40),String(b.reference||"").slice(0,60),String(b.project||"সাধারণ অনুদান").slice(0,200)).run();return json({ok:true,message:"অনুদানের তথ্য জমা হয়েছে। যাচাই করে রসিদ/নিশ্চিতকরণ দেওয়া হবে, ইনশাআল্লাহ।"})}
  if(req.method==="GET"&&p.startsWith("/api/media/")){
    const mid=p.split("/")[3];
    if(!/^\d+$/.test(mid||""))return json({error:"Not found"},404);
    const r=await env.DB.prepare("SELECT mime,data FROM media WHERE id=?").bind(mid).first();
    if(!r)return json({error:"Not found"},404);
    const bin=atob(r.data);const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return new Response(bytes,{headers:{"Content-Type":r.mime,"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});
  }
  if(p==="/api/admin/status"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM admins").first();const a=await auth(req,env);return json({needsSetup:r.c===0,loggedIn:!!a,username:a?a.username:null})}
  if(req.method==="POST"&&p==="/api/admin/setup"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM admins").first();if(r.c>0)return json({error:"অ্যাডমিন ইতিমধ্যে তৈরি হয়েছে"},400);
    const b=await body(req);if(!b.username||!b.password||String(b.password).length<8)return json({error:"ইউজারনেম ও কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন"},400);
    const salt=rnd(16);const hash=await sha(salt+":"+b.password);
    const ins=await env.DB.prepare("INSERT INTO admins(username,password_hash,salt) VALUES(?,?,?)").bind(String(b.username).slice(0,60),hash,salt).run();
    const token=rnd(32);await env.DB.prepare("INSERT INTO sessions(token,admin_id,expires_at) VALUES(?,?,?)").bind(token,ins.meta.last_row_id,Date.now()+7*864e5).run();
    return json({ok:true},200,{"Set-Cookie":"dhifb_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800"})}
  if(req.method==="POST"&&p==="/api/admin/login"){const b=await body(req);
    const ip=req.headers.get("CF-Connecting-IP")||"unknown";
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS login_attempts(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,ip TEXT,ok INTEGER,created_at INTEGER)").run();
    const fails=await env.DB.prepare("SELECT COUNT(*) c FROM login_attempts WHERE ip=? AND ok=0 AND created_at>?").bind(ip,Date.now()-15*60000).first();
    if(fails.c>=8)return json({error:"অনেকবার ভুল চেষ্টা হয়েছে — ১৫ মিনিট পর আবার চেষ্টা করুন"},429);
    const a=await env.DB.prepare("SELECT * FROM admins WHERE username=?").bind(String(b.username||"")).first();
    if(!a||await sha(a.salt+":"+String(b.password||""))!==a.password_hash){
      await env.DB.prepare("INSERT INTO login_attempts(username,ip,ok,created_at) VALUES(?,?,0,?)").bind(String(b.username||"").slice(0,60),ip,Date.now()).run();
      await audit(env,String(b.username||""),"login_failed","ভুল লগইন চেষ্টা");
      return json({error:"ইউজারনেম বা পাসওয়ার্ড ভুল"},401);}
    await env.DB.prepare("INSERT INTO login_attempts(username,ip,ok,created_at) VALUES(?,?,1,?)").bind(a.username,ip,Date.now()).run();
    await audit(env,a.username,"login","অ্যাডমিন লগইন");
    const token=rnd(32);await env.DB.prepare("INSERT INTO sessions(token,admin_id,expires_at) VALUES(?,?,?)").bind(token,a.id,Date.now()+7*864e5).run();
    return json({ok:true,username:a.username},200,{"Set-Cookie":"dhifb_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800"})}
  if(req.method==="POST"&&p==="/api/admin/logout"){const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_session=([a-f0-9]+)/);if(m)await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(m[1]).run();
    return json({ok:true},200,{"Set-Cookie":"dhifb_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"})}
  if(p.startsWith("/api/admin/")){
    const a=await auth(req,env);if(!a)return json({error:"লগইন প্রয়োজন"},401);
    const parts=p.split("/").filter(Boolean); // api,admin,table,id?
    const table=parts[2],id=parts[3];
    if(table==="profile"&&req.method==="GET"){
      const r=await env.DB.prepare("SELECT id,username,name,email,photo FROM admins WHERE id=?").bind(a.admin_id).first();
      return json({ok:true,profile:r});}
    if(table==="profile"&&!id&&(req.method==="PUT"||req.method==="POST")){
      const b=await body(req);
      const email=String(b.email||"").slice(0,160);
      if(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return json({error:"সঠিক ইমেইল দিন"},400);
      await env.DB.prepare("UPDATE admins SET name=?,email=?,photo=? WHERE id=?").bind(String(b.name||"").slice(0,120),email,String(b.photo||"").slice(0,500),a.admin_id).run();
      await audit(env,a.username,"profile","প্রোফাইল আপডেট");return json({ok:true});}
    if(table==="profile"&&id==="password"&&req.method==="POST"){
      const b=await body(req);
      if(!b.current||!b.next||String(b.next).length<8)return json({error:"নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষর হতে হবে"},400);
      const adm=await env.DB.prepare("SELECT * FROM admins WHERE id=?").bind(a.admin_id).first();
      if(!adm||await sha(adm.salt+":"+String(b.current))!==adm.password_hash)return json({error:"বর্তমান পাসওয়ার্ড ভুল"},401);
      const salt=rnd(16);const hash=await sha(salt+":"+String(b.next));
      await env.DB.prepare("UPDATE admins SET password_hash=?,salt=? WHERE id=?").bind(hash,salt,a.admin_id).run();
      const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_session=([a-f0-9]+)/);
      if(m)await env.DB.prepare("DELETE FROM sessions WHERE admin_id=? AND token<>?").bind(a.admin_id,m[1]).run();
      await audit(env,a.username,"password","পাসওয়ার্ড পরিবর্তন");return json({ok:true});}
    if(table==="audit"&&req.method==="GET"){
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,action TEXT,detail TEXT,created_at INTEGER)").run();
      const r=await env.DB.prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT 30").all();return json({rows:r.results});
    }
    if(table==="upload"&&req.method==="POST"){
      const b=await body(req);const m=String(b.dataUrl||"").match(/^data:(image\/(?:jpeg|png|webp|gif)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
      if(!m)return json({error:"শুধু JPG, PNG, WebP, GIF ছবি বা PDF দেওয়া যাবে"},400);
      const approx=Math.floor(m[2].length*3/4);
      if(approx>950000)return json({error:"ফাইল অনেক বড় — ৯৫০KB-এর নিচে দিন"},400);
      let bin;try{bin=atob(m[2])}catch(e){return json({error:"ছবির ডেটা ঠিক নেই"},400)}
      const magic=[...bin.slice(0,12)].map(c=>c.charCodeAt(0));
      const okMagic=(m[1]==="application/pdf"&&bin.startsWith("%PDF"))||(m[1]==="image/jpeg"&&magic[0]===0xff&&magic[1]===0xd8)||(m[1]==="image/png"&&magic[0]===0x89&&magic[1]===0x50)||(m[1]==="image/gif"&&bin.startsWith("GIF8"))||(m[1]==="image/webp"&&bin.startsWith("RIFF")&&bin.slice(8,12)==="WEBP");
      if(!okMagic)return json({error:"ফাইলটি আসল ছবি/PDF নয়"},400);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS media(id INTEGER PRIMARY KEY AUTOINCREMENT,mime TEXT NOT NULL,data TEXT NOT NULL,size INTEGER NOT NULL,created_at INTEGER NOT NULL)").run();
      const ins=await env.DB.prepare("INSERT INTO media(mime,data,size,created_at) VALUES(?,?,?,?)").bind(m[1],m[2],bin.length,Date.now()).run();
      await audit(env,a.username,"upload","ছবি আপলোড /api/media/"+ins.meta.last_row_id);return json({ok:true,id:ins.meta.last_row_id,url:"/api/media/"+ins.meta.last_row_id,size:bin.length});
    }
    if(table==="media"&&req.method==="DELETE"&&id){
      await env.DB.prepare("DELETE FROM media WHERE id=?").bind(id).run();return json({ok:true});
    }
    if(table==="settings"&&req.method==="GET"){const r=await env.DB.prepare("SELECT key,value FROM settings").all();return json({rows:r.results})}
    if(table==="settings"&&req.method==="POST"){const b=await body(req);for(const k of Object.keys(b))await env.DB.prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)").bind(k,String(b[k])).run();await audit(env,a.username,"settings","সেটিংস আপডেট: "+Object.keys(b).slice(0,8).join(", "));return json({ok:true})}
    if(READ_TABLES.includes(table)&&req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM "+table+" ORDER BY id DESC LIMIT 200").all();return json({rows:r.results})}
    if(READ_TABLES.includes(table)&&req.method==="DELETE"&&id){await env.DB.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();return json({ok:true})}
    if(!TABLES[table])return json({error:"অজানা টেবিল"},404);
    if(req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM "+table+" ORDER BY id DESC").all();return json({rows:r.results})}
    const b=await body(req);const cols=TABLES[table].filter(c=>b[c]!==undefined);
    for(const c of ["content","description","summary"])if(b[c]!=null&&String(b[c]).length>200000)return json({error:"লেখা অনেক বড় — সর্বোচ্চ প্রায় ৭,০০০ শব্দ"},400);
    if(req.method==="POST"&&!id){if(!cols.length)return json({error:"তথ্য নেই"},400);
      if(b.title&&cols.includes("slug")&&!b.slug)b.slug=String(b.title).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36),cols.push("slug");
      const ins=await env.DB.prepare("INSERT INTO "+table+"("+cols.join(",")+") VALUES("+cols.map(()=>"?").join(",")+")").bind(...cols.map(c=>b[c])).run();await audit(env,a.username,"create",table+" #"+ins.meta.last_row_id+" "+(b.title||b.name||""));return json({ok:true,id:ins.meta.last_row_id})}
    if((req.method==="PUT"||req.method==="POST")&&id){if(!cols.length)return json({error:"তথ্য নেই"},400);
      await env.DB.prepare("UPDATE "+table+" SET "+cols.map(c=>c+"=?").join(",")+" WHERE id=?").bind(...cols.map(c=>b[c]),id).run();await audit(env,a.username,"update",table+" #"+id+" "+(b.title||b.name||""));return json({ok:true})}
    if(req.method==="DELETE"&&id){await env.DB.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();await audit(env,a.username,"delete",table+" #"+id);return json({ok:true})}
  }
  return json({error:"Not found"},404);
}
export default{async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")){try{return await api(req,env,url)}catch(e){return json({error:"সার্ভার সমস্যা",detail:String(e).slice(0,200)},500)}}
  if(url.pathname==="/robots.txt")return new Response("User-agent: *\nAllow: /\n",{headers:{"Content-Type":"text/plain"}});
  let res;
  if(url.pathname==="/")return new Response(ROOT_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"}});
  else res=await env.ASSETS.fetch(req);
  if(res.status===404&&!url.pathname.includes(".")){
    const u2=new URL(req.url);u2.pathname=url.pathname.replace(/\/$/,"")+"/index.html";
    res=await env.ASSETS.fetch(new Request(u2,req));
  }
  if(res.ok&&(url.pathname.startsWith("/_next/static/")||url.pathname.startsWith("/img/"))){const h=new Headers(res.headers);h.set("Cache-Control","public, max-age=31536000, immutable");return new Response(res.body,{status:res.status,headers:h})}
  return res;
}};
