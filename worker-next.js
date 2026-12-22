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
const SEC_HEADERS={
 "Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' wss: https:; media-src 'self' blob: data:; worker-src 'self' blob:; frame-src 'self' https://www.facebook.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
 "X-Frame-Options":"SAMEORIGIN","X-Content-Type-Options":"nosniff",
 "Referrer-Policy":"strict-origin-when-cross-origin",
 "Strict-Transport-Security":"max-age=31536000; includeSubDomains",
 "Permissions-Policy":"camera=(), microphone=(), geolocation=(), payment=()",
 "Cross-Origin-Opener-Policy":"same-origin-allow-popups"};
function withSec(res){if(!res||res.status===101)return res;try{const h=new Headers(res.headers);
 for(const k in SEC_HEADERS)h.set(k,SEC_HEADERS[k]);
 return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h})}catch(e){return res}}
function json(o,s=200,extra={}){return new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...SEC_HEADERS,...extra}})}
function clean(v,max){return String(v==null?"":v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,"").trim().slice(0,max||3000)}
function eq(a,b){a=String(a||"");b=String(b||"");if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
/* Passwords: PBKDF2-SHA256 for new hashes; legacy salted SHA-256 still verifies
   and is upgraded transparently on next successful login. */
async function makePw(password){const salt="pbkdf2$100000$"+rnd(16);return{salt,hash:await pwHash(salt,password)}}
async function pwHash(salt,password){
 const m=String(salt).match(/^pbkdf2\$(\d+)\$(.+)$/);
 if(m){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode(m[2]),iterations:parseInt(m[1])||100000},key,256);
  return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,"0")).join("")}
 return sha(salt+":"+password)}
async function verifyPw(row,password){if(!row||!row.salt||!row.password_hash)return false;
 return eq(await pwHash(row.salt,String(password||"")),row.password_hash)}
/* Rate limiting / anti-bot (D1 counter, no extra service) */
async function ensureCached(key,fn){try{const c=caches.default;const k=new Request("https://dhifb.internal/ensure/"+key);
 if(await c.match(k))return;await fn();await c.put(k,new Response("1",{headers:{"Cache-Control":"max-age=86400"}}))}catch(e){await fn()}}
let secReady=null;
function ensureSec(env){if(!secReady)secReady=ensureCached('sec',async()=>{
 await env.DB.batch([env.DB.prepare("CREATE TABLE IF NOT EXISTS sec_attempts(id INTEGER PRIMARY KEY AUTOINCREMENT,kind TEXT,ip TEXT,phone TEXT,ok INTEGER,created_at INTEGER)"),
  env.DB.prepare("CREATE INDEX IF NOT EXISTS sec_attempts_idx ON sec_attempts(kind,ip,created_at)"),
  env.DB.prepare("DELETE FROM sec_attempts WHERE created_at<?").bind(Date.now()-7*864e5)]);
}).catch(e=>{secReady=null});return secReady}
async function rateCount(env,kind,ip,windowMs,phone){
 await ensureSec(env);
 const q=phone?"SELECT COUNT(*) c FROM sec_attempts WHERE kind=? AND (ip=? OR phone=?) AND created_at>?"
              :"SELECT COUNT(*) c FROM sec_attempts WHERE kind=? AND ip=? AND created_at>?";
 const binds=phone?[kind,ip,phone,Date.now()-windowMs]:[kind,ip,Date.now()-windowMs];
 const r=await env.DB.prepare(q).bind(...binds).first();return r?r.c:0}
async function rateHit(env,kind,ip,phone,ok){try{await ensureSec(env);
 await env.DB.prepare("INSERT INTO sec_attempts(kind,ip,phone,ok,created_at) VALUES(?,?,?,?,?)")
  .bind(kind,ip||"unknown",phone||"",ok?1:0,Date.now()).run()}catch(e){}}
function botCheck(b){ // honeypot filled => bot; submitted implausibly fast => bot
 if(b&&(b._hp||b.website||b.company_website))return "honeypot";
 const t=parseInt(b&&b._t)||0;
 if(t&&Date.now()-t<1200&&Date.now()-t>-60000)return "too-fast";
 return ""}
async function sha(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function rnd(n=32){const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function body(req){try{return await req.json()}catch{return{}}}
async function auth(req,env){
  const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_session=([a-f0-9]+)/);if(!m)return null;
  const r=await env.DB.prepare("SELECT s.token,s.expires_at,s.admin_id,a.username FROM sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token=? AND s.expires_at>?").bind(m[1],Date.now()).first();
  return r||null;
}
async function audit(env,username,action,detail){
  try{
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,action TEXT,detail TEXT,created_at INTEGER)").run();
    await env.DB.prepare("INSERT INTO audit_log(username,action,detail,created_at) VALUES(?,?,?,?)").bind(username||"",action,String(detail||"").slice(0,300),Date.now()).run();
  }catch(e){}
}

/* ===== Realtime (WebSocket hub worker, hibernation) — only 1-3:
   donation status -> member, incoming -> admin, profile/history -> admin ===== */
async function rtPublish(env,target,memberId,type,data){
  try{
    if(!env.RT||!env.RT_SECRET)return;
    await env.RT.fetch("https://rt/publish",{method:"POST",
      headers:{"Content-Type":"application/json","x-rt-secret":env.RT_SECRET},
      body:JSON.stringify({target,memberId:memberId||null,type,data:data||{}})});
  }catch(e){}
}
/* ===== Members (book readers) + SMS OTP device =====
   OTP is ONLY for password recovery (never signup verification).
   SMS is sent by the admin's own Android phone (DHIFB SMS OTP app)
   from their personal SIM — sender number is visible, no masking. */
const MEMBER_DAYS=180;
const ADMIN_DAYS=180;
function adminCookie(token){return "dhifb_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+(ADMIN_DAYS*86400)}
let memberTablesReady=null;
function ensureMemberTables(env){
  if(!memberTablesReady)memberTablesReady=ensureCached('member-pairhint',async()=>{
    const stmts=[
      "CREATE TABLE IF NOT EXISTS members(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,phone TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,salt TEXT NOT NULL,blocked INTEGER NOT NULL DEFAULT 0,created_at INTEGER NOT NULL,last_login_at INTEGER)",
      "CREATE TABLE IF NOT EXISTS member_sessions(token TEXT PRIMARY KEY,member_id INTEGER NOT NULL,expires_at INTEGER NOT NULL,created_at INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS otp_codes(id INTEGER PRIMARY KEY AUTOINCREMENT,phone TEXT NOT NULL,code_hash TEXT NOT NULL,salt TEXT NOT NULL,purpose TEXT NOT NULL DEFAULT 'recovery',attempts INTEGER NOT NULL DEFAULT 0,used INTEGER NOT NULL DEFAULT 0,expires_at INTEGER NOT NULL,created_at INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS sms_queue(id INTEGER PRIMARY KEY AUTOINCREMENT,phone TEXT NOT NULL,message TEXT NOT NULL,kind TEXT NOT NULL DEFAULT 'otp',status TEXT NOT NULL DEFAULT 'pending',error TEXT,check_token_hash TEXT,claimed_at INTEGER,created_at INTEGER NOT NULL,sent_at INTEGER)",
      "CREATE TABLE IF NOT EXISTS sms_device(id INTEGER PRIMARY KEY CHECK(id=1),token_hash TEXT,pairing_code_hash TEXT,pairing_expires INTEGER,pair_attempts INTEGER NOT NULL DEFAULT 0,device_name TEXT,sim_info TEXT,app_version TEXT,last_heartbeat INTEGER,paired_at INTEGER)",
      "CREATE TABLE IF NOT EXISTS member_attempts(id INTEGER PRIMARY KEY AUTOINCREMENT,phone TEXT,ip TEXT,kind TEXT,ok INTEGER,created_at INTEGER)",
      "CREATE TABLE IF NOT EXISTS sms_config(id INTEGER PRIMARY KEY CHECK(id=1),provider TEXT NOT NULL DEFAULT 'phone-app',api_key TEXT,api_url TEXT,sender_id TEXT NOT NULL DEFAULT 'DHIFB')",
      "CREATE TABLE IF NOT EXISTS reading_history(member_id INTEGER NOT NULL,slug TEXT NOT NULL,title TEXT,cover TEXT,page INTEGER NOT NULL DEFAULT 1,total INTEGER NOT NULL DEFAULT 0,updated_at INTEGER NOT NULL,PRIMARY KEY(member_id,slug))",
      "INSERT OR IGNORE INTO sms_device(id) VALUES(1)",
      "INSERT OR IGNORE INTO sms_config(id,provider,sender_id) VALUES(1,'phone-app','DHIFB')"
    ];
    await env.DB.batch(stmts.map(sql=>env.DB.prepare(sql)));
    await Promise.all([
      ...["verified_at INTEGER","reset_token_hash TEXT"].map(col=>env.DB.prepare("ALTER TABLE otp_codes ADD COLUMN "+col).run().catch(()=>{})),
      ...["photo TEXT","address TEXT","district TEXT","occupation TEXT","about TEXT"].map(col=>env.DB.prepare("ALTER TABLE members ADD COLUMN "+col).run().catch(()=>{})),
      env.DB.prepare("ALTER TABLE donations ADD COLUMN member_id INTEGER").run().catch(()=>{}),
      env.DB.prepare("ALTER TABLE sms_device ADD COLUMN pairing_hint TEXT").run().catch(()=>{})
    ]);
  }).catch(e=>{memberTablesReady=null;throw e});
  return memberTablesReady;
}
function normPhone(v){
  let d=String(v||"").replace(/[০-৯]/g,c=>"০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/\D/g,"");
  if(d.startsWith("880"))d="0"+d.slice(3);
  else if(d.startsWith("88")&&d.length===13)d="0"+d.slice(2);
  return /^01[3-9]\d{8}$/.test(d)?d:"";
}
const PROFILE_FIELDS=["photo","name","phone","address","district","occupation","about"];
function profileCompleteness(m){if(!m)return 0;const done=PROFILE_FIELDS.filter(k=>String(m[k]||"").trim()).length;return Math.round(done/PROFILE_FIELDS.length*100)}
function memberPublic(m){if(!m)return null;const out={id:m.id,name:m.name||"",phone:m.phone||"",photo:m.photo||"",address:m.address||"",district:m.district||"",occupation:m.occupation||"",about:m.about||""};out.completeness=profileCompleteness(out);out.profileComplete=out.completeness>=100;return out}
function memberCookie(token){return "dhifb_member="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+(MEMBER_DAYS*86400)}
async function memberAuth(req,env){
  const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_member=([a-f0-9]+)/);if(!m)return null;
  const r=await env.DB.prepare("SELECT s.token,s.expires_at,mb.id,mb.name,mb.phone,mb.blocked,mb.photo,mb.address,mb.district,mb.occupation,mb.about FROM member_sessions s JOIN members mb ON mb.id=s.member_id WHERE s.token=? AND s.expires_at>?").bind(m[1],Date.now()).first();
  if(!r||r.blocked)return null;
  return r;
}
async function memberSession(env,memberId){
  const token=rnd(32);
  await env.DB.batch([env.DB.prepare("INSERT INTO member_sessions(token,member_id,expires_at,created_at) VALUES(?,?,?,?)").bind(token,memberId,Date.now()+MEMBER_DAYS*864e5,Date.now()),
   env.DB.prepare("UPDATE members SET last_login_at=? WHERE id=?").bind(Date.now(),memberId)]);
  return token;
}
async function smsDevice(env){
  return await env.DB.prepare("SELECT * FROM sms_device WHERE id=1").first();
}
function deviceOnline(dev){return !!(dev&&dev.token_hash&&dev.last_heartbeat&&Date.now()-dev.last_heartbeat<180000)}
async function deviceAuth(req,env){
  const h=req.headers.get("Authorization")||"";const m=h.match(/^Bearer\s+(.+)$/);if(!m)return null;
  const dev=await smsDevice(env);
  if(!dev||!dev.token_hash)return null;
  return (await sha(m[1].trim()))===dev.token_hash?dev:null;
}
/* ===== Book PDFs in private GitHub repo (developer-faisal06/dhifb-books) =====
   Admin upload -> GitHub Contents API -> path saved as "github:books/<slug>.pdf".
   Reader streams through this worker, so the direct GitHub link stays hidden.
   Needs Pages secret env.GITHUB_BOOKS_TOKEN (fine-grained, dhifb-books only,
   Contents read/write). The token lives only in Cloudflare secrets, never code. */
const BOOKS_REPO="developer-faisal06/dhifb-books";
const BOOK_PDF_MAX=25*1024*1024; // practical limit; GitHub hard limit 100MB/file
function ghHeaders(env,accept){
  return {"Authorization":"Bearer "+env.GITHUB_BOOKS_TOKEN,
    "Accept":accept||"application/vnd.github+json",
    "X-GitHub-Api-Version":"2022-11-28","User-Agent":"dhifb-books-worker"};
}
function bookPathSlug(v){
  const s=String(v||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80);
  return s||("book-"+Date.now().toString(36));
}
async function ghBookMeta(env,path){
  const r=await fetch("https://api.github.com/repos/"+BOOKS_REPO+"/contents/"+path,
    {headers:ghHeaders(env)});
  if(r.status===404)return null;
  if(!r.ok)throw new Error("github meta "+r.status);
  return await r.json();
}
async function ghDeleteBook(env,pdfValue){
  const m=String(pdfValue||"").match(/^(?:github:)?(books\/[A-Za-z0-9._-]+\.pdf)$/);
  if(!m||!env.GITHUB_BOOKS_TOKEN)return false;
  try{
    const meta=await ghBookMeta(env,m[1]);
    if(!meta||!meta.sha)return false;
    const del=await fetch("https://api.github.com/repos/"+BOOKS_REPO+"/contents/"+m[1],
      {method:"DELETE",headers:{...ghHeaders(env),"Content-Type":"application/json"},
       body:JSON.stringify({message:"Remove book PDF "+m[1],branch:"main",sha:meta.sha})});
    return del.ok;
  }catch(e){return false}
}
function b64encodeBytes(bytes){
  let bin="";const CH=0x8000;
  for(let i=0;i<bytes.length;i+=CH)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH));
  return btoa(bin);
}
async function queueSms(env,phone,message,kind){
  const check=rnd(16);
  const ins=await env.DB.prepare("INSERT INTO sms_queue(phone,message,kind,status,check_token_hash,created_at) VALUES(?,?,?,'pending',?,?)")
    .bind(phone,message,kind,await sha(check),Date.now()).run();
  return {id:ins.meta.last_row_id,check};
}

/* ===== Self-built Web Push (VAPID, no third party) TTL 48h ===== */
const PUSH_TTL=172800; // 2 days
let pushTablesReady=null;
function ensurePushTables(env){
  if(!pushTablesReady)pushTablesReady=ensureCached('push',async()=>{
    const stmts=[
      "CREATE TABLE IF NOT EXISTS push_subscriptions(id INTEGER PRIMARY KEY AUTOINCREMENT,endpoint TEXT NOT NULL UNIQUE,p256dh TEXT NOT NULL,auth TEXT NOT NULL,member_id INTEGER,phone TEXT,ua TEXT,created_at INTEGER NOT NULL,last_seen INTEGER)",
      "CREATE TABLE IF NOT EXISTS push_notifications(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,body TEXT,url TEXT,audience TEXT,sent INTEGER DEFAULT 0,accepted INTEGER DEFAULT 0,failed INTEGER DEFAULT 0,clicked INTEGER DEFAULT 0,created_at INTEGER NOT NULL,created_by TEXT)",
      "CREATE TABLE IF NOT EXISTS push_clicks(notification_id INTEGER NOT NULL,endpoint_hash TEXT NOT NULL,created_at INTEGER,PRIMARY KEY(notification_id,endpoint_hash))",
      "CREATE TABLE IF NOT EXISTS push_reads(member_id INTEGER NOT NULL,notification_id INTEGER NOT NULL,read_at INTEGER NOT NULL,PRIMARY KEY(member_id,notification_id))"
    ];
    await env.DB.batch(stmts.map(sql=>env.DB.prepare(sql)));
    await env.DB.prepare("ALTER TABLE push_notifications ADD COLUMN member_id INTEGER").run().catch(()=>{});
  }).catch(e=>{pushTablesReady=null;throw e});
  return pushTablesReady;
}
function b64uToBytes(s){s=String(s||"").replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a}
function bytesToB64u(a){let bin="";new Uint8Array(a).forEach(b=>bin+=String.fromCharCode(b));return btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
async function hkdf(salt,ikm,info,len){
  const key=await crypto.subtle.importKey("raw",ikm,{name:"HKDF"},false,["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info},key,len*8));
}
async function vapidJwt(env,endpoint){
  const aud=new URL(endpoint).origin;
  const enc=o=>bytesToB64u(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned=enc({typ:"JWT",alg:"ES256"})+"."+enc({aud,exp:Math.floor(Date.now()/1000)+12*3600,sub:"mailto:info@darulhadeethbd.com"});
  const jwk=JSON.parse(env.VAPID_PRIVATE_JWK);
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
  const sig=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,new TextEncoder().encode(unsigned));
  return unsigned+"."+bytesToB64u(sig);
}
async function encryptPush(sub,payload){
  const uaPub=b64uToBytes(sub.p256dh),auth=b64uToBytes(sub.auth);
  const eph=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
  const serverPub=new Uint8Array(await crypto.subtle.exportKey("raw",eph.publicKey));
  const uaKey=await crypto.subtle.importKey("raw",uaPub,{name:"ECDH",namedCurve:"P-256"},false,[]);
  const shared=new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:uaKey},eph.privateKey,256));
  const enc=new TextEncoder();
  const prkInfo=new Uint8Array([...enc.encode("WebPush: info"),0,...uaPub,...serverPub]);
  const ikm=await hkdf(auth,shared,prkInfo,32);
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const cek=await hkdf(salt,ikm,new Uint8Array([...enc.encode("Content-Encoding: aes128gcm"),0]),16);
  const nonce=await hkdf(salt,ikm,new Uint8Array([...enc.encode("Content-Encoding: nonce"),0]),12);
  const plain=new Uint8Array([...enc.encode(payload),2]);
  const aesKey=await crypto.subtle.importKey("raw",cek,{name:"AES-GCM"},false,["encrypt"]);
  const cipher=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce},aesKey,plain));
  const header=new Uint8Array(16+4+1+serverPub.length);
  header.set(salt,0);new DataView(header.buffer).setUint32(16,4096);header[20]=serverPub.length;header.set(serverPub,21);
  const out=new Uint8Array(header.length+cipher.length);out.set(header,0);out.set(cipher,header.length);
  return out;
}
async function sendOnePush(env,sub,payload){
  const bodyBytes=await encryptPush(sub,payload);
  const jwt=await vapidJwt(env,sub.endpoint);
  const r=await fetch(sub.endpoint,{method:"POST",headers:{
    "Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream",
    "TTL":String(PUSH_TTL),"Urgency":"normal",
    "Authorization":"vapid t="+jwt+", k="+env.VAPID_PUBLIC_KEY},body:bodyBytes});
  return r.status;
}
async function sendPush(env,{title,body,url,audience,memberId,createdBy}){
  await ensurePushTables(env);
  if(!env.VAPID_PRIVATE_JWK||!env.VAPID_PUBLIC_KEY)return{ok:false,error:"VAPID সেট করা নেই"};
  let q="SELECT * FROM push_subscriptions",binds=[];
  if(audience==="members"){q+=" WHERE member_id IS NOT NULL"}
  else if(audience==="member"&&memberId){q+=" WHERE member_id=?";binds=[memberId]}
  else if(audience==="latest"){q+=" ORDER BY id DESC LIMIT 1"}
  const subs=(await env.DB.prepare(q).bind(...binds).all()).results||[];
  const ins=await env.DB.prepare("INSERT INTO push_notifications(title,body,url,audience,sent,created_at,created_by,member_id) VALUES(?,?,?,?,?,?,?,?)")
    .bind(String(title||"").slice(0,160),String(body||"").slice(0,400),String(url||"/").slice(0,300),audience||"all",subs.length,Date.now(),createdBy||"",audience==="member"&&memberId?memberId:null).run();
  const nid=ins.meta.last_row_id;
  const payload=JSON.stringify({id:nid,title,body,url:url||"/",ts:Date.now()});
  let accepted=0,failed=0;
  for(const sub of subs){
    try{
      const st=await sendOnePush(env,sub,payload);
      if(st>=200&&st<300)accepted++;
      else{failed++;if(st===404||st===410)await env.DB.prepare("DELETE FROM push_subscriptions WHERE id=?").bind(sub.id).run()}
    }catch(e){failed++}
  }
  await env.DB.prepare("UPDATE push_notifications SET accepted=?,failed=? WHERE id=?").bind(accepted,failed,nid).run();
  try{
    if(audience==="member"&&memberId)await rtPublish(env,"member",memberId,"notification-new",{id:nid});
    else if(audience==="all"||audience==="members")await rtPublish(env,"members",null,"notification-new",{id:nid});
  }catch(e){}
  return{ok:true,id:nid,sent:subs.length,accepted,failed};
}
function pushExpired(createdAt){return Date.now()-createdAt>PUSH_TTL*1000}

async function api(req,env,url){
  const p=url.pathname;
  const ip=req.headers.get("CF-Connecting-IP")||"unknown";
  if(["POST","PUT","DELETE","PATCH"].includes(req.method)){
    const cl=parseInt(req.headers.get("Content-Length")||"0")||0;
    const maxBody=p==="/api/admin/book-pdf"?26*1024*1024:2*1024*1024;
    if(cl>maxBody)return json({error:"তথ্য অনেক বড় — ছোট করে আবার চেষ্টা করুন"},413);
    if(!p.startsWith("/api/sms/")){
      const origin=req.headers.get("Origin");
      if(origin){try{if(new URL(origin).host!==url.host)return json({error:"অনুরোধ গ্রহণ করা যায়নি"},403)}catch(e){return json({error:"অনুরোধ গ্রহণ করা যায়নি"},403)}}
      const sfs=req.headers.get("Sec-Fetch-Site");
      if(sfs==="cross-site")return json({error:"অনুরোধ গ্রহণ করা যায়নি"},403);
    }
  }
  if(p==="/api/realtime/ws"){
    if(req.headers.get("Upgrade")!=="websocket")return json({error:"websocket প্রয়োজন"},426);
    if(!env.RT||!env.RT_SECRET)return json({error:"realtime এখনো চালু নয়"},503);
    let role="",mid="";
    const adm=await auth(req,env);
    if(adm){role="admin"}
    else{try{await ensureMemberTables(env);const mb=await memberAuth(req,env);if(mb){role="member";mid=String(mb.id)}}catch(e){}}
    if(!role)return json({error:"লগইন প্রয়োজন"},401);
    const h=new Headers(req.headers);
    h.set("x-rt-secret",env.RT_SECRET);h.set("x-rt-role",role);h.set("x-rt-member",mid);
    return env.RT.fetch(new Request("https://rt/ws",{method:"GET",headers:h}));
  }
  if(p==="/api/health"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM projects").first();return json({ok:true,service:"dhifb-project",projects:r.c,time:new Date().toISOString()})}
  if(p.startsWith("/api/push/")){
    await ensurePushTables(env);
    if(p==="/api/push/key")return json({ok:true,publicKey:env.VAPID_PUBLIC_KEY||"",ttl:PUSH_TTL});
    if(req.method==="POST"&&p==="/api/push/subscribe"){
      if(await rateCount(env,"push-sub",ip,3600e3)>=30)return json({error:"অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন"},429);
      await rateHit(env,"push-sub",ip,"",1);
      const b=await body(req);const sub=b.subscription||b;
      const endpoint=String(sub.endpoint||"");const keys=sub.keys||{};
      if(!/^https:\/\//.test(endpoint)||!keys.p256dh||!keys.auth)return json({error:"সাবস্ক্রিপশন তথ্য ঠিক নেই"},400);
      let mb=null;try{await ensureMemberTables(env);mb=await memberAuth(req,env)}catch(e){}
      await env.DB.prepare(`INSERT INTO push_subscriptions(endpoint,p256dh,auth,member_id,phone,ua,created_at,last_seen) VALUES(?,?,?,?,?,?,?,?)
        ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth,member_id=COALESCE(excluded.member_id,push_subscriptions.member_id),phone=COALESCE(excluded.phone,push_subscriptions.phone),ua=excluded.ua,last_seen=excluded.last_seen`)
        .bind(endpoint.slice(0,1000),String(keys.p256dh).slice(0,300),String(keys.auth).slice(0,200),mb?mb.id:null,mb?mb.phone:null,String(req.headers.get("User-Agent")||"").slice(0,300),Date.now(),Date.now()).run();
      const c=await env.DB.prepare("SELECT COUNT(*) c FROM push_subscriptions").first();
      return json({ok:true,subscribers:c.c,message:"নোটিফিকেশন চালু হয়েছে ✓"});
    }
    if(req.method==="POST"&&p==="/api/push/unsubscribe"){
      const b=await body(req);const endpoint=String(b.endpoint||"");
      if(endpoint)await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint=?").bind(endpoint).run();
      return json({ok:true,message:"নোটিফিকেশন বন্ধ হয়েছে"});
    }
    if(req.method==="POST"&&p==="/api/push/click"){
      const b=await body(req);const id=parseInt(b.id)||0;const endpoint=String(b.endpoint||"");
      if(!id)return json({error:"id নেই"},400);
      const notif=await env.DB.prepare("SELECT created_at FROM push_notifications WHERE id=?").bind(id).first();
      if(!notif)return json({error:"পাওয়া যায়নি"},404);
      if(pushExpired(notif.created_at))return json({ok:true,expired:true});
      const hash=await sha(endpoint||req.headers.get("User-Agent")||"");
      const ins=await env.DB.prepare("INSERT OR IGNORE INTO push_clicks(notification_id,endpoint_hash,created_at) VALUES(?,?,?)").bind(id,hash,Date.now()).run();
      if(ins.meta&&ins.meta.changes)await env.DB.prepare("UPDATE push_notifications SET clicked=clicked+1 WHERE id=?").bind(id).run();
      try{await ensureMemberTables(env);const mb=await memberAuth(req,env);
        if(mb)await env.DB.prepare("INSERT OR IGNORE INTO push_reads(member_id,notification_id,read_at) VALUES(?,?,?)").bind(mb.id,id,Date.now()).run();
      }catch(e){}
      return json({ok:true});
    }
    if(p==="/api/push/list"||(req.method==="POST"&&p==="/api/push/read")){
      let mb=null;try{await ensureMemberTables(env);mb=await memberAuth(req,env)}catch(e){}
      if(req.method==="POST"){
        if(!mb)return json({error:"লগইন প্রয়োজন"},401);
        const b=await body(req);
        const cutoff0=Date.now()-PUSH_TTL*1000;
        if(b.all){
          await env.DB.prepare(`INSERT OR IGNORE INTO push_reads(member_id,notification_id,read_at)
            SELECT ?,id,? FROM push_notifications WHERE created_at>=?
            AND (audience IN ('all','members') OR (audience='member' AND member_id=?))`)
            .bind(mb.id,Date.now(),cutoff0,mb.id).run();
        }else{
          const ids=(Array.isArray(b.ids)?b.ids:[b.id]).map(x=>parseInt(x)||0).filter(x=>x>0).slice(0,50);
          if(ids.length)await env.DB.batch(ids.map(id=>env.DB.prepare("INSERT OR IGNORE INTO push_reads(member_id,notification_id,read_at) VALUES(?,?,?)").bind(mb.id,id,Date.now())));
        }
      }
      const cutoff=Date.now()-PUSH_TTL*1000;
      let joined=0;
      if(mb){const mr=await env.DB.prepare("SELECT created_at FROM members WHERE id=?").bind(mb.id).first().catch(()=>null);joined=mr?mr.created_at||0:0}
      const since=Math.max(cutoff,joined);
      const vis=mb?"(n.audience IN ('all','members') OR (n.audience='member' AND n.member_id=?))":"n.audience='all'";

      const r=await env.DB.prepare(`SELECT n.id,n.title,n.body,n.url,n.created_at,
        CASE WHEN ? IS NULL OR n.created_at<? THEN 1 WHEN pr.notification_id IS NULL THEN 0 ELSE 1 END AS is_read
        FROM push_notifications n LEFT JOIN push_reads pr ON pr.notification_id=n.id AND pr.member_id=?
        WHERE n.created_at>=? AND ${vis} ORDER BY n.id DESC LIMIT 20`)
        .bind(mb?mb.id:null,since,mb?mb.id:null,cutoff,...(mb?[mb.id]:[])).all();
      const items=(r.results||[]).map(x=>({...x,read:!!x.is_read}));
      const unread=mb?items.filter(x=>!x.read).length:0;
      return json({ok:true,items,unread});
    }
    return json({error:"Not found"},404);
  }
  if(p==="/api/site-data"||p==="/api/bootstrap"){
    const cacheKey=new Request("https://dhifb.internal/site-data?lite="+(url.searchParams.get("lite")?1:0));
    if(!url.searchParams.has("t")){try{const hit=await caches.default.match(cacheKey);if(hit)return hit;}catch(e){}}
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
    const pubs=publications.map(b=>{const{pdf,...rest}=b;return{...rest,has_pdf:pdf?1:0}});
    const res=json({settings:S,projects,news,publications:pubs,gallery,committee,services,activities,goals},200,{"Cache-Control":"public, max-age=30, s-maxage=60, stale-while-revalidate=600"});
    try{await caches.default.put(cacheKey,res.clone());}catch(e){}
    return res;
  }
  if(req.method==="POST"&&(p==="/api/contact"||p==="/api/volunteer")){
    const b=await body(req);
    if(botCheck(b))return json({ok:true,message:"আপনার বার্তা পৌঁছেছে, ধন্যবাদ।"}); // silent drop for bots
    const name=clean(b.name,120),phone=normPhone(b.phone),subject=clean(b.subject,200),message=clean(b.message,3000);
    const volunteer=p==="/api/volunteer"||b.volunteer===true||b.volunteer==="1"||b.volunteer==="on"||b.volunteer===1;
    if(name.length<2)return json({error:"আপনার নাম লিখুন"},400);
    if(!phone)return json({error:"সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
    if(message.length<3)return json({error:"বার্তা লিখুন"},400);
    if(await rateCount(env,"contact",ip,3600e3,phone)>=5)
      return json({error:"অনেকবার পাঠানো হয়েছে — এক ঘণ্টা পর আবার চেষ্টা করুন, অথবা সরাসরি কল/WhatsApp করুন"},429);
    if(volunteer){
      const address=clean(b.address,300),district=clean(b.district,80),interest=clean(b.interest,200);
      const INTERESTS=["বই বিতরণ","শীতবস্ত্র বিতরণ","কুইজ প্রতিযোগিতা","ছবি, ভিডিও ও ডিজাইন","লেখালেখি ও অনুবাদ","দাওয়াহ কার্যক্রম","মাসিক দাতা","অন্যান্য"];
      if(!address)return json({error:"আপনার ঠিকানা লিখুন"},400);
      if(!district)return json({error:"জেলা বেছে নিন"},400);
      if(!INTERESTS.includes(interest))return json({error:"কোন কাজে যুক্ত হতে চান, বেছে নিন"},400);
      await rateHit(env,"contact",ip,phone,1);
      await env.DB.prepare("INSERT INTO volunteers(name,phone,address,interest,message) VALUES(?,?,?,?,?)")
        .bind(name,phone,address+" • জেলা: "+district,interest,(subject?"বিষয়: "+subject+"\n":"")+message).run();
      await rtPublish(env,"admin",null,"volunteer-new",{name:name.slice(0,60)});
      return json({ok:true,volunteer:true,message:"স্বেচ্ছাসেবী হিসেবে আপনার তথ্য জমা হয়েছে, আলহামদুলিল্লাহ। শীঘ্রই যোগাযোগ করা হবে, ইনশাআল্লাহ।"});
    }
    await rateHit(env,"contact",ip,phone,1);
    await env.DB.prepare("INSERT INTO messages(name,phone,subject,message) VALUES(?,?,?,?)")
      .bind(name,phone,subject,message).run();
    await rtPublish(env,"admin",null,"message-new",{name:name.slice(0,60)});
    return json({ok:true,message:"আপনার বার্তা পৌঁছেছে, ধন্যবাদ।"});
  }
  if(req.method==="POST"&&p==="/api/donation"){const b=await body(req);
    if(botCheck(b))return json({ok:true,message:"অনুদানের তথ্য জমা হয়েছে।"});
    let mb=null;try{await ensureMemberTables(env);mb=await memberAuth(req,env)}catch(e){}
    const phone=normPhone(b.phone||(mb?mb.phone:""));
    const amount=parseInt(String(b.amount||"").replace(/[০-৯]/g,c=>"০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/[^0-9]/g,""))||0;
    if(!phone)return json({error:"সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
    if(!amount||amount>10000000)return json({error:"সঠিক অনুদানের পরিমাণ দিন"},400);
    if(await rateCount(env,"donation",ip,3600e3,phone)>=10)
      return json({error:"অনেকবার জমা দেওয়া হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন"},429);
    const METHODS=["বিকাশ","রকেট","নগদ","ব্যাংক","নগদ অর্থ","bKash","Nagad","Rocket"];
    const method=METHODS.includes(clean(b.method,40))?clean(b.method,40):"বিকাশ";
    await rateHit(env,"donation",ip,phone,1);
    const r=await env.DB.prepare("INSERT INTO donations(donor_name,phone,amount,method,reference,project,member_id,status) VALUES(?,?,?,?,?,?,?,'pending')")
      .bind(clean(b.donor_name||(mb?mb.name:"নাম প্রকাশে অনিচ্ছুক"),120)||"নাম প্রকাশে অনিচ্ছুক",phone,amount,method,clean(b.reference,60),clean(b.project,200)||"সাধারণ অনুদান",mb?mb.id:null).run();
    await rtPublish(env,"admin",null,"donation-new",{amount,project:(clean(b.project,200)||"সাধারণ অনুদান").slice(0,80)});
    return json({ok:true,id:r.meta?r.meta.last_row_id:null,message:"অনুদানের তথ্য জমা হয়েছে। যাচাই করে রসিদ/নিশ্চিতকরণ দেওয়া হবে, ইনশাআল্লাহ।"})}
  if(req.method==="GET"&&p.startsWith("/api/media/")){
    const mid=p.split("/")[3];
    if(!/^\d+$/.test(mid||""))return json({error:"Not found"},404);
    const r=await env.DB.prepare("SELECT mime,data FROM media WHERE id=?").bind(mid).first();
    if(!r)return json({error:"Not found"},404);
    if(r.mime==="application/pdf")return json({error:"এই বই পড়তে সদস্য লগইন প্রয়োজন"},403);
    const bin=atob(r.data);const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return new Response(bytes,{headers:{"Content-Type":r.mime,"Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});
  }

  /* ----- member accounts: name + phone + password, free, NO email, NO signup OTP ----- */
  if(p.startsWith("/api/member/")||p.startsWith("/api/sms/")){
    await ensureMemberTables(env);
    const ip=req.headers.get("CF-Connecting-IP")||"unknown";
    if(req.method==="POST"&&p==="/api/member/signup"){
      const b=await body(req);if(b._hp)return json({error:"অনুরোধ গ্রহণ করা যায়নি"},400);
      const name=clean(b.name,120);
      const phone=normPhone(b.phone);const password=String(b.password||"");
      if(!name)return json({error:"আপনার নাম লিখুন"},400);
      if(!phone)return json({error:"সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
      if(password.length<6)return json({error:"পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে"},400);
      if(b.confirm!==undefined&&String(b.confirm)!==password)return json({error:"পাসওয়ার্ড দুইবার এক হয়নি"},400);
      const exists=await env.DB.prepare("SELECT id FROM members WHERE phone=?").bind(phone).first();
      if(exists)return json({error:"এই নম্বরে ইতিমধ্যে অ্যাকাউন্ট আছে — লগইন করুন"},409);
      const recent=await env.DB.prepare("SELECT COUNT(*) c FROM member_attempts WHERE ip=? AND kind='signup' AND ok=0 AND created_at>?").bind(ip,Date.now()-3600e3).first();
      if(recent.c>=30)return json({error:"অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন"},429);
      const att=await env.DB.prepare("INSERT INTO member_attempts(phone,ip,kind,ok,created_at) VALUES(?,?,'signup',0,?)").bind(phone,ip,Date.now()).run();
      const {salt,hash}=await makePw(password);
      let ins;
      try{ins=await env.DB.prepare("INSERT INTO members(name,phone,password_hash,salt,created_at) VALUES(?,?,?,?,?)").bind(name,phone,hash,salt,Date.now()).run();}
      catch(e){if(String(e).toLowerCase().includes("unique"))return json({error:"এই নম্বরে ইতিমধ্যে অ্যাকাউন্ট আছে — লগইন করুন"},409);throw e}
      try{await env.DB.prepare("UPDATE member_attempts SET ok=1 WHERE id=?").bind(att.meta.last_row_id).run();}catch(e){}
      const token=await memberSession(env,ins.meta.last_row_id);
      return json({ok:true,member:memberPublic({id:ins.meta.last_row_id,name,phone}),message:"অ্যাকাউন্ট তৈরি হয়েছে — এখন সব বই ফ্রিতে পড়তে পারবেন, ইনশাআল্লাহ।"},200,{"Set-Cookie":memberCookie(token)});
    }
    if(req.method==="POST"&&p==="/api/member/login"){
      const b=await body(req);const phone=normPhone(b.phone);const password=String(b.password||"");
      if(!phone||!password)return json({error:"মোবাইল নম্বর ও পাসওয়ার্ড দিন"},400);
      const mb=await env.DB.prepare("SELECT * FROM members WHERE phone=?").bind(phone).first();
      if(!mb||!await verifyPw(mb,password)){
        const fails=await env.DB.prepare("SELECT COUNT(*) c FROM member_attempts WHERE phone=? AND kind='login' AND ok=0 AND created_at>?").bind(phone,Date.now()-15*60000).first();
        const ipFails=await rateCount(env,"member-login-fail",ip,15*60000);
        if(fails.c>=8||ipFails>=30)return json({error:"অনেকবার ভুল চেষ্টা হয়েছে — ১৫ মিনিট পর আবার চেষ্টা করুন"},429);
        await rateHit(env,"member-login-fail",ip,phone,0);
        await env.DB.prepare("INSERT INTO member_attempts(phone,ip,kind,ok,created_at) VALUES(?,?,'login',0,?)").bind(phone,ip,Date.now()).run();
        return json({error:"মোবাইল নম্বর বা পাসওয়ার্ড ভুল"},401);
      }
      try{await env.DB.prepare("DELETE FROM member_attempts WHERE phone=? AND kind='login' AND ok=0").bind(phone).run()}catch(e){}
      if(!String(mb.salt).startsWith("pbkdf2$")){try{const up=await makePw(password);
        await env.DB.prepare("UPDATE members SET password_hash=?,salt=? WHERE id=?").bind(up.hash,up.salt,mb.id).run()}catch(e){}}
      if(mb.blocked)return json({error:"আপনার অ্যাকাউন্ট বন্ধ করা হয়েছে — অ্যাডমিনের সঙ্গে যোগাযোগ করুন"},403);
      try{await env.DB.prepare("INSERT INTO member_attempts(phone,ip,kind,ok,created_at) VALUES(?,?,'login',1,?)").bind(phone,ip,Date.now()).run()}catch(e){}
      const token=await memberSession(env,mb.id);
      return json({ok:true,member:memberPublic(mb)},200,{"Set-Cookie":memberCookie(token)});
    }
    if(req.method==="POST"&&p==="/api/member/logout"){
      const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_member=([a-f0-9]+)/);
      if(m)await env.DB.prepare("DELETE FROM member_sessions WHERE token=?").bind(m[1]).run();
      return json({ok:true},200,{"Set-Cookie":"dhifb_member=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"});
    }
    if(p==="/api/member/me"){
      const mb=await memberAuth(req,env);
      if(!mb)return json({loggedIn:false});
      // sliding 6-month login: renew when less than 90 days remain
      let extra={};
      if(mb.expires_at-Date.now()<90*864e5){
        await env.DB.prepare("UPDATE member_sessions SET expires_at=? WHERE token=?").bind(Date.now()+MEMBER_DAYS*864e5,mb.token).run();
        extra={"Set-Cookie":memberCookie(mb.token)};
      }
      return json({loggedIn:true,member:memberPublic(mb)},200,extra);
    }
    /* ----- password recovery: the ONLY place OTP is used ----- */
    if(req.method==="POST"&&p==="/api/member/forgot"){
      const b=await body(req);const phone=normPhone(b.phone);
      if(!phone)return json({error:"সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
      if(await rateCount(env,"forgot",ip,864e5)>=15)return json({error:"অনেকবার চেষ্টা হয়েছে — কাল আবার চেষ্টা করুন, অথবা WhatsApp-এ মেসেজ করুন",offline:true},429);
      await rateHit(env,"forgot",ip,phone,1);
      const mb=await env.DB.prepare("SELECT id,blocked FROM members WHERE phone=?").bind(phone).first();
      if(!mb)return json({error:"এই নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি"},404);
      if(mb.blocked)return json({error:"আপনার অ্যাকাউন্ট বন্ধ করা হয়েছে — অ্যাডমিনের সঙ্গে যোগাযোগ করুন"},403);
      const dayStart=Date.now()-((Date.now()+6*3600e3)%864e5); // Dhaka midnight
      const today=await env.DB.prepare("SELECT COUNT(*) c,MAX(created_at) last FROM otp_codes WHERE phone=? AND created_at>=?").bind(phone,dayStart).first();
      if(today.c>=3)return json({error:"আজ এই নম্বরে সর্বোচ্চ ৩ বার OTP পাঠানো হয়েছে — WhatsApp-এ মেসেজ করুন",offline:true},429);
      if(today.last&&Date.now()-today.last<60000)return json({error:"একটু অপেক্ষা করুন — ৬০ সেকেন্ড পর আবার OTP চাইতে পারবেন"},429);
      const dev=await smsDevice(env);
      if(!deviceOnline(dev)){
        return json({ok:false,offline:true,error:"OTP যাচ্ছে না, দয়া করে WhatsApp-এ মেসেজ করুন"});
      }
      const code=String(Math.floor(100000+Math.random()*900000));
      const salt=rnd(8);
      await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE phone=? AND used=0").bind(phone).run();
      await env.DB.prepare("INSERT INTO otp_codes(phone,code_hash,salt,purpose,expires_at,created_at) VALUES(?,?,?,'recovery',?,?)")
        .bind(phone,await sha(salt+":"+code),salt,Date.now()+5*60000,Date.now()).run();
      const msg="DHIFB (দারুল হাদীছ ইসলামিক ফাউন্ডেশন): আপনার পাসওয়ার্ড রিসেট OTP কোড: "+code+"। কোডটি ৫ মিনিট পর্যন্ত কার্যকর। কারও সঙ্গে শেয়ার করবেন না।";
      const q=await queueSms(env,phone,msg,"otp");
      return json({ok:true,queueId:q.id,check:q.check,message:"আপনার মোবাইলে OTP পাঠানো হচ্ছে…"});
    }
    if(p==="/api/member/forgot/status"){
      const qid=url.searchParams.get("id"),check=url.searchParams.get("check")||"";
      if(!/^\d+$/.test(qid||""))return json({error:"Not found"},404);
      const row=await env.DB.prepare("SELECT status,check_token_hash,created_at FROM sms_queue WHERE id=?").bind(qid).first();
      if(!row||await sha(check)!==row.check_token_hash)return json({error:"Not found"},404);
      const stale=(row.status==="pending"||row.status==="sending")&&Date.now()-row.created_at>60000;
      return json({ok:true,status:stale?"offline":row.status,
        message:stale?"OTP যাচ্ছে না, দয়া করে WhatsApp-এ মেসেজ করুন":undefined});
    }
    if(req.method==="POST"&&p==="/api/member/verify-otp"){
      const b=await body(req);const phone=normPhone(b.phone);
      const code=String(b.code||"").replace(/[০-৯]/g,c=>"০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/\D/g,"");
      if(!phone||code.length!==6)return json({error:"মোবাইল নম্বর ও ৬ সংখ্যার OTP কোড দিন"},400);
      const otp=await env.DB.prepare("SELECT * FROM otp_codes WHERE phone=? AND used=0 ORDER BY id DESC LIMIT 1").bind(phone).first();
      if(!otp)return json({error:"OTP পাওয়া যায়নি — আবার OTP চান"},400);
      if(Date.now()>otp.expires_at){await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE id=?").bind(otp.id).run();
        return json({error:"OTP-র মেয়াদ শেষ (৫ মিনিট) — আবার OTP চান"},400);}
      if(await sha(otp.salt+":"+code)!==otp.code_hash){
        const attempts=(otp.attempts||0)+1;
        await env.DB.prepare("UPDATE otp_codes SET attempts=?,used=? WHERE id=?").bind(attempts,attempts>=5?1:0,otp.id).run();
        return json({error:attempts>=5?"৫ বার ভুল OTP — এই কোড বাতিল হয়েছে, আবার OTP চান":"ভুল OTP কোড — আবার দেখে লিখুন"},401);
      }
      const resetToken=rnd(24);
      await env.DB.prepare("UPDATE otp_codes SET verified_at=?,reset_token_hash=?,expires_at=? WHERE id=?")
        .bind(Date.now(),await sha(resetToken),Date.now()+10*60000,otp.id).run();
      return json({ok:true,resetToken,message:"OTP যাচাই হয়েছে ✓"});
    }
    if(req.method==="POST"&&p==="/api/member/reset"){
      const b=await body(req);const phone=normPhone(b.phone);
      const code=String(b.code||"").replace(/[০-৯]/g,c=>"০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/\D/g,"");
      const password=String(b.password||"");
      if(!phone||(!b.resetToken&&code.length!==6))return json({error:"মোবাইল নম্বর ও ৬ সংখ্যার OTP কোড দিন"},400);
      if(password.length<6)return json({error:"নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে"},400);
      const otp=await env.DB.prepare("SELECT * FROM otp_codes WHERE phone=? AND used=0 ORDER BY id DESC LIMIT 1").bind(phone).first();
      if(!otp)return json({error:"OTP পাওয়া যায়নি — আবার OTP চান"},400);
      if(Date.now()>otp.expires_at){await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE id=?").bind(otp.id).run();
        return json({error:"OTP-র মেয়াদ শেষ — আবার OTP চান"},400);}
      if(b.resetToken){
        if(!otp.verified_at||!otp.reset_token_hash||await sha(String(b.resetToken))!==otp.reset_token_hash)
          return json({error:"যাচাইকরণের মেয়াদ শেষ — আবার OTP চান"},401);
      }else if(await sha(otp.salt+":"+code)!==otp.code_hash){
        const attempts=(otp.attempts||0)+1;
        await env.DB.prepare("UPDATE otp_codes SET attempts=?,used=? WHERE id=?").bind(attempts,attempts>=5?1:0,otp.id).run();
        return json({error:attempts>=5?"৫ বার ভুল OTP — এই কোড বাতিল হয়েছে, আবার OTP চান":"ভুল OTP কোড — আবার দেখে লিখুন"},401);
      }
      const mb=await env.DB.prepare("SELECT * FROM members WHERE phone=?").bind(phone).first();
      if(!mb||mb.blocked)return json({error:"অ্যাকাউন্ট পাওয়া যায়নি"},404);
      const np=await makePw(password);
      await env.DB.prepare("UPDATE members SET password_hash=?,salt=? WHERE id=?").bind(np.hash,np.salt,mb.id).run();
      await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE id=?").bind(otp.id).run();
      await env.DB.prepare("DELETE FROM member_sessions WHERE member_id=?").bind(mb.id).run();
      const token=await memberSession(env,mb.id);
      return json({ok:true,member:memberPublic(mb),message:"পাসওয়ার্ড বদলানো হয়েছে — লগইন করা হয়েছে।"},200,{"Set-Cookie":memberCookie(token)});
    }
    /* ----- reading history (recently read books, per member) ----- */
    if(p==="/api/member/history"||p.startsWith("/api/member/history/")){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"লগইন প্রয়োজন",needLogin:true},401);
      if(req.method==="GET"&&p==="/api/member/history"){
        const r=await env.DB.prepare("SELECT slug,title,cover,page,total,updated_at FROM reading_history WHERE member_id=? ORDER BY updated_at DESC LIMIT 50").bind(mb.id).all();
        return json({ok:true,items:r.results||[]});
      }
      if(req.method==="POST"&&p==="/api/member/history"){
        const b=await body(req);const slug=String(b.slug||"").slice(0,120);
        const book=await env.DB.prepare("SELECT title,slug,cover FROM publications WHERE slug=?").bind(slug).first();
        if(!book)return json({error:"বইটি পাওয়া যায়নি"},404);
        const total=Math.max(0,Math.min(100000,parseInt(b.total)||0));
        const page=Math.max(1,Math.min(total||100000,parseInt(b.page)||1));
        await env.DB.prepare("INSERT INTO reading_history(member_id,slug,title,cover,page,total,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(member_id,slug) DO UPDATE SET title=excluded.title,cover=excluded.cover,page=excluded.page,total=excluded.total,updated_at=excluded.updated_at")
          .bind(mb.id,book.slug,book.title,book.cover||"",page,total,Date.now()).run();
        await rtPublish(env,"admin",null,"member-updated",{memberId:mb.id,kind:"history"});
        return json({ok:true});
      }
      if(req.method==="DELETE"&&p==="/api/member/history"){
        await env.DB.prepare("DELETE FROM reading_history WHERE member_id=?").bind(mb.id).run();
        return json({ok:true});
      }
      if(req.method==="DELETE"&&p.startsWith("/api/member/history/")){
        const slug=decodeURIComponent(p.slice("/api/member/history/".length));
        await env.DB.prepare("DELETE FROM reading_history WHERE member_id=? AND slug=?").bind(mb.id,slug).run();
        return json({ok:true});
      }
      return json({error:"Not found"},404);
    }
    if(req.method==="GET"&&p==="/api/member/donations"){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"লগইন প্রয়োজন",needLogin:true},401);
      const r=await env.DB.prepare("SELECT id,amount,method,reference,project,date,status FROM donations WHERE member_id=? OR phone=? ORDER BY id DESC LIMIT 100").bind(mb.id,mb.phone).all();
      const items=r.results||[];const total=items.filter(x=>String(x.status||'pending').toLowerCase()==='approved').reduce((a,x)=>a+(parseInt(x.amount)||0),0);
      return json({ok:true,items,total});
    }

    /* ----- member profile edit ----- */
    if(req.method==="POST"&&p==="/api/member/profile/photo"){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"লগইন প্রয়োজন",needLogin:true},401);
      const b=await body(req);const m=String(b.dataUrl||"").match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
      if(!m)return json({error:"শুধু JPG, PNG, WebP বা GIF ছবি দেওয়া যাবে"},400);
      if(Math.floor(m[2].length*3/4)>950000)return json({error:"ছবি অনেক বড় — ছোট ছবি দিন"},400);
      let bin;try{bin=atob(m[2])}catch(e){return json({error:"ছবির ডেটা ঠিক নেই"},400)}
      const magic=[...bin.slice(0,12)].map(c=>c.charCodeAt(0));
      const okMagic=(m[1]==="image/jpeg"&&magic[0]===0xff&&magic[1]===0xd8)||(m[1]==="image/png"&&magic[0]===0x89&&magic[1]===0x50)||(m[1]==="image/gif"&&bin.startsWith("GIF8"))||(m[1]==="image/webp"&&bin.startsWith("RIFF")&&bin.slice(8,12)==="WEBP");
      if(!okMagic)return json({error:"ফাইলটি আসল ছবি নয়"},400);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS media(id INTEGER PRIMARY KEY AUTOINCREMENT,mime TEXT NOT NULL,data TEXT NOT NULL,size INTEGER NOT NULL,created_at INTEGER NOT NULL)").run();
      const ins=await env.DB.prepare("INSERT INTO media(mime,data,size,created_at) VALUES(?,?,?,?)").bind(m[1],m[2],bin.length,Date.now()).run();
      return json({ok:true,url:"/api/media/"+ins.meta.last_row_id,message:"ছবি আপলোড হয়েছে ✓"});
    }
    if(req.method==="POST"&&p==="/api/member/profile/phone-otp"){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"লগইন প্রয়োজন",needLogin:true},401);
      const b=await body(req);const phone=normPhone(b.phone);
      if(!phone)return json({error:"সঠিক নতুন মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
      if(phone===mb.phone)return json({error:"এটাই আপনার বর্তমান নম্বর"},400);
      const exists=await env.DB.prepare("SELECT id FROM members WHERE phone=? AND id<>?").bind(phone,mb.id).first();
      if(exists)return json({error:"এই নম্বরে ইতিমধ্যে অন্য অ্যাকাউন্ট আছে"},409);
      const today=await env.DB.prepare("SELECT COUNT(*) c,MAX(created_at) last FROM otp_codes WHERE phone=? AND purpose='phone-change' AND created_at>=?").bind(phone,Date.now()-864e5).first();
      if(today.c>=3)return json({error:"আজ এই নম্বরে সর্বোচ্চ ৩ বার OTP পাঠানো হয়েছে — WhatsApp-এ মেসেজ করুন",offline:true},429);
      if(today.last&&Date.now()-today.last<60000)return json({error:"একটু অপেক্ষা করুন — ৬০ সেকেন্ড পর আবার OTP চাইতে পারবেন"},429);
      const dev=await smsDevice(env);
      if(!deviceOnline(dev))return json({ok:false,offline:true,error:"OTP যাচ্ছে না, দয়া করে WhatsApp-এ মেসেজ করুন"});
      const code=String(Math.floor(100000+Math.random()*900000));const salt=rnd(8);
      await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE phone=? AND purpose='phone-change' AND used=0").bind(phone).run();
      await env.DB.prepare("INSERT INTO otp_codes(phone,code_hash,salt,purpose,expires_at,created_at) VALUES(?,?,?,'phone-change',?,?)")
        .bind(phone,await sha(salt+":"+code),salt,Date.now()+5*60000,Date.now()).run();
      const q=await queueSms(env,phone,"DHIFB (দারুল হাদীছ ইসলামিক ফাউন্ডেশন): মোবাইল নম্বর বদলের OTP কোড: "+code+"। কোডটি ৫ মিনিট পর্যন্ত কার্যকর। কারও সঙ্গে শেয়ার করবেন না।","otp");
      return json({ok:true,queueId:q.id,check:q.check,message:"নতুন নম্বরে OTP পাঠানো হচ্ছে…"});
    }
    if(req.method==="POST"&&p==="/api/member/profile"){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"লগইন প্রয়োজন",needLogin:true},401);
      const b=await body(req);
      const name=String(b.name||"").trim().slice(0,120);
      const phone=normPhone(b.phone||mb.phone);
      const photo=String(b.photo||"").trim().slice(0,300);
      const address=String(b.address||"").trim().slice(0,500);
      const district=String(b.district||"").trim().slice(0,80);
      const occupation=String(b.occupation||"").trim().slice(0,160);
      const about=String(b.about||"").trim().slice(0,2000);
      if(!name)return json({error:"আপনার নাম লিখুন"},400);
      if(!phone)return json({error:"সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
      if(photo&&!/^\/api\/media\/\d+$/.test(photo))return json({error:"প্রোফাইল ছবি ঠিক নেই — আবার আপলোড করুন"},400);
      if(phone!==mb.phone){
        const exists=await env.DB.prepare("SELECT id FROM members WHERE phone=? AND id<>?").bind(phone,mb.id).first();
        if(exists)return json({error:"এই নম্বরে ইতিমধ্যে অন্য অ্যাকাউন্ট আছে"},409);
        const code=String(b.otpCode||"").replace(/[০-৯]/g,c=>"০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/\D/g,"");
        if(code.length!==6)return json({error:"নতুন নম্বরে পাঠানো ৬ সংখ্যার OTP কোড দিন",needOtp:true},400);
        const otp=await env.DB.prepare("SELECT * FROM otp_codes WHERE phone=? AND purpose='phone-change' AND used=0 ORDER BY id DESC LIMIT 1").bind(phone).first();
        if(!otp)return json({error:"OTP পাওয়া যায়নি — আগে OTP পাঠান বাটনে চাপুন",needOtp:true},400);
        if(Date.now()>otp.expires_at){await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE id=?").bind(otp.id).run();
          return json({error:"OTP-র মেয়াদ শেষ (৫ মিনিট) — আবার OTP চান",needOtp:true},400);}
        if(await sha(otp.salt+":"+code)!==otp.code_hash){
          const attempts=(otp.attempts||0)+1;
          await env.DB.prepare("UPDATE otp_codes SET attempts=?,used=? WHERE id=?").bind(attempts,attempts>=5?1:0,otp.id).run();
          return json({error:attempts>=5?"৫ বার ভুল OTP — এই কোড বাতিল হয়েছে, আবার OTP চান":"ভুল OTP কোড — আবার দেখে লিখুন"},401);
        }
        await env.DB.prepare("UPDATE otp_codes SET used=1 WHERE id=?").bind(otp.id).run();
      }
      await env.DB.prepare("UPDATE members SET name=?,phone=?,photo=?,address=?,district=?,occupation=?,about=? WHERE id=?")
        .bind(name,phone,photo,address,district,occupation,about,mb.id).run();
      await rtPublish(env,"admin",null,"member-updated",{memberId:mb.id,kind:"profile"});
      const row=await env.DB.prepare("SELECT id,name,phone,photo,address,district,occupation,about FROM members WHERE id=?").bind(mb.id).first();
      return json({ok:true,member:memberPublic(row),message:memberPublic(row).profileComplete?"প্রোফাইল সম্পূর্ণ হয়েছে ✓ আলহামদুলিল্লাহ":"প্রোফাইল সেভ হয়েছে ✓"});
    }

    if(req.method==="POST"&&p==="/api/member/change-password"){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"লগইন প্রয়োজন",needLogin:true},401);
      const b=await body(req);const current=String(b.current||"");const password=String(b.password||"");
      if(password.length<6)return json({error:"নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে"},400);
      const row=await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(mb.id).first();
      if(!row||!await verifyPw(row,current))return json({error:"বর্তমান পাসওয়ার্ড ভুল"},401);
      const np2=await makePw(password); // already np from earlier replace, rename
      await env.DB.prepare("UPDATE members SET password_hash=?,salt=? WHERE id=?").bind(np2.hash,np2.salt,mb.id).run();
      await env.DB.prepare("DELETE FROM member_sessions WHERE member_id=? AND token<>?").bind(mb.id,mb.token).run();
      return json({ok:true,message:"পাসওয়ার্ড পরিবর্তন হয়েছে ✓"});
    }
    /* ----- gated book reader ----- */
    if(p.startsWith("/api/member/read/")||p.startsWith("/api/member/pdf/")){
      const mb=await memberAuth(req,env);
      if(!mb)return json({error:"বই পড়তে সদস্য লগইন প্রয়োজন",needLogin:true},401);
      const slug=decodeURIComponent(p.split("/")[4]||"");
      const book=await env.DB.prepare("SELECT id,title,slug,author,cover,pdf FROM publications WHERE slug=?").bind(slug).first();
      if(!book)return json({error:"বইটি পাওয়া যায়নি"},404);
      if(!book.pdf)return json({error:"এই বইয়ের PDF এখনো যোগ করা হয়নি"},404);
      if(p.startsWith("/api/member/read/")){
        return json({ok:true,book:{title:book.title,slug:book.slug,author:book.author,cover:book.cover||""},
          pdfUrl:"/api/member/pdf/"+encodeURIComponent(book.slug),member:{name:mb.name}});
      }
      const gm=String(book.pdf).match(/^github:(books\/[A-Za-z0-9._-]+\.pdf)$/);
      if(gm){
        if(!env.GITHUB_BOOKS_TOKEN)return json({error:"বইয়ের সার্ভার এখনো সেট করা হয়নি — অ্যাডমিনের সঙ্গে যোগাযোগ করুন"},503);
        const gh=ghHeaders(env,"application/vnd.github.raw");
        const range=req.headers.get("Range");if(range)gh["Range"]=range;
        const up=await fetch("https://api.github.com/repos/"+BOOKS_REPO+"/contents/"+gm[1],{headers:gh});
        if(!up.ok)return json({error:"PDF লোড করা যায়নি"},502);
        const h={"Content-Type":"application/pdf","Content-Disposition":"inline",
          "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Accept-Ranges":"bytes"};
        const cl=up.headers.get("Content-Length");if(cl)h["Content-Length"]=cl;
        const cr=up.headers.get("Content-Range");if(cr)h["Content-Range"]=cr;
        return new Response(up.body,{status:up.status,headers:h});
      }
      const mm=String(book.pdf).match(/^\/api\/media\/(\d+)$/);
      if(mm){
        const r=await env.DB.prepare("SELECT mime,data FROM media WHERE id=?").bind(mm[1]).first();
        if(!r)return json({error:"PDF পাওয়া যায়নি"},404);
        const bin=atob(r.data);const bytes=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        return new Response(bytes,{headers:{"Content-Type":"application/pdf","Content-Disposition":"inline","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
      }
      if(/^https:\/\//.test(book.pdf)){
        let bh="";try{bh=new URL(book.pdf).hostname.toLowerCase()}catch(e){}
        if(!bh||bh==="localhost"||bh.endsWith(".local")||bh.endsWith(".internal")||/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(bh))
          return json({error:"PDF লিংক ঠিক নেই"},400);
        const up=await fetch(book.pdf);
        if(!up.ok)return json({error:"PDF লোড করা যায়নি"},502);
        return new Response(up.body,{headers:{"Content-Type":"application/pdf","Content-Disposition":"inline","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
      }
      return json({error:"PDF লিংক ঠিক নেই"},400);
    }
    /* ----- SMS device (Android app) ----- */
    if(p==="/api/sms/app-version"){
      // Manual update check only: the app asks here when the user taps Update.
      return json({versionCode:4,versionName:"1.3",
        apkUrl:"https://dhifb.pages.dev/app/dhifb-sms-otp.apk?v=4",
        notes:"পেয়ার থাকলে কোডের প্রথম-শেষ অক্ষর দেখাবে (মাঝখান ঢাকা), ফিল্ড বন্ধ থাকবে, নিচে Unpair বাটন থাকবে।"});
    }
    if(req.method==="POST"&&p==="/api/sms/pair"){
      const b=await body(req);const code=String(b.code||"").replace(/\D/g,"");
      const dev=await smsDevice(env);
      if(!dev||!dev.pairing_code_hash||Date.now()>(dev.pairing_expires||0))
        return json({error:"পেয়ারিং কোডের মেয়াদ শেষ — অ্যাডমিন প্যানেল থেকে নতুন কোড নিন"},400);
      if((dev.pair_attempts||0)>=5)return json({error:"অনেকবার ভুল কোড — অ্যাডমিন প্যানেল থেকে নতুন কোড নিন"},429);
      if(await sha(code+":dhifb-pair")!==dev.pairing_code_hash){
        await env.DB.prepare("UPDATE sms_device SET pair_attempts=pair_attempts+1 WHERE id=1").run();
        return json({error:"ভুল পেয়ারিং কোড"},401);
      }
      const token=rnd(32);
      await env.DB.prepare("UPDATE sms_device SET token_hash=?,pairing_code_hash=NULL,pairing_expires=NULL,pair_attempts=0,device_name=?,last_heartbeat=?,paired_at=? WHERE id=1")
        .bind(await sha(token),String(b.deviceName||"Android ফোন").slice(0,120),Date.now(),Date.now()).run();
      return json({ok:true,token,pairingHint:dev.pairing_hint||null});
    }
    if(p.startsWith("/api/sms/")){
      const dev=await deviceAuth(req,env);
      if(!dev)return json({error:"ডিভাইস পেয়ার করা নেই"},401);
      if(req.method==="POST"&&p==="/api/sms/unpair"){
        await env.DB.prepare("UPDATE sms_device SET token_hash=NULL,pairing_hint=NULL,device_name=NULL,last_heartbeat=NULL,paired_at=NULL WHERE id=1").run();
        return json({ok:true,unpaired:true});
      }
      if(req.method==="POST"&&p==="/api/sms/heartbeat"){
        const b=await body(req);
        const simInfo=JSON.stringify({smsPermission:b.smsPermission===true,
          batteryExempt:b.batteryExempt===true,versionCode:parseInt(b.versionCode)||null});
        await env.DB.prepare("UPDATE sms_device SET last_heartbeat=?,app_version=?,sim_info=? WHERE id=1")
          .bind(Date.now(),String(b.appVersion||"").slice(0,30),simInfo).run();
        return json({ok:true,online:true,serverTime:Date.now()});
      }
      if(p==="/api/sms/queue"){
        await env.DB.prepare("UPDATE sms_device SET last_heartbeat=? WHERE id=1").bind(Date.now()).run();
        await env.DB.prepare("UPDATE sms_queue SET status='pending',claimed_at=NULL WHERE status='sending' AND claimed_at<?").bind(Date.now()-120000).run();
        const r=await env.DB.prepare("SELECT id,phone,message FROM sms_queue WHERE status='pending' ORDER BY id LIMIT 5").all();
        for(const item of r.results)
          await env.DB.prepare("UPDATE sms_queue SET status='sending',claimed_at=? WHERE id=? AND status='pending'").bind(Date.now(),item.id).run();
        return json({ok:true,items:r.results});
      }
      if(req.method==="POST"&&p==="/api/sms/report"){
        const b=await body(req);const id=parseInt(b.id)||0;
        const status=b.status==="sent"?"sent":"failed";
        await env.DB.prepare("UPDATE sms_queue SET status=?,error=?,sent_at=? WHERE id=?")
          .bind(status,String(b.error||"").slice(0,200),status==="sent"?Date.now():null,id).run();
        await env.DB.prepare("UPDATE sms_device SET last_heartbeat=? WHERE id=1").bind(Date.now()).run();
        return json({ok:true});
      }
    }
    return json({error:"Not found"},404);
  }
  if(p==="/api/admin/status"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM admins").first();const a=await auth(req,env);let extra={};if(a&&a.expires_at-Date.now()<90*864e5){await env.DB.prepare("UPDATE sessions SET expires_at=? WHERE token=?").bind(Date.now()+ADMIN_DAYS*864e5,a.token).run();extra={"Set-Cookie":adminCookie(a.token)}}return json({needsSetup:r.c===0,loggedIn:!!a,username:a?a.username:null},200,extra)}
  if(req.method==="POST"&&p==="/api/admin/setup"){const r=await env.DB.prepare("SELECT COUNT(*) c FROM admins").first();if(r.c>0)return json({error:"অ্যাডমিন ইতিমধ্যে তৈরি হয়েছে"},400);
    const b=await body(req);if(!b.username||!b.password||String(b.password).length<8)return json({error:"ইউজারনেম ও কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন"},400);
    const ap=await makePw(String(b.password));
    const ins=await env.DB.prepare("INSERT INTO admins(username,password_hash,salt) VALUES(?,?,?)").bind(clean(b.username,60),ap.hash,ap.salt).run();
    const token=rnd(32);await env.DB.prepare("INSERT INTO sessions(token,admin_id,expires_at) VALUES(?,?,?)").bind(token,ins.meta.last_row_id,Date.now()+ADMIN_DAYS*864e5).run();
    return json({ok:true},200,{"Set-Cookie":adminCookie(token)})}
  if(req.method==="POST"&&p==="/api/admin/login"){const b=await body(req);if(b._hp)return json({error:"অনুরোধ গ্রহণ করা যায়নি"},400);
    const ip=req.headers.get("CF-Connecting-IP")||"unknown";
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS login_attempts(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,ip TEXT,ok INTEGER,created_at INTEGER)").run();
    const a=await env.DB.prepare("SELECT * FROM admins WHERE username=?").bind(String(b.username||"")).first();
    if(!a||!await verifyPw(a,String(b.password||""))){
      const fails=await env.DB.prepare("SELECT COUNT(*) c FROM login_attempts WHERE (ip=? OR username=?) AND ok=0 AND created_at>?").bind(ip,String(b.username||"").slice(0,60),Date.now()-15*60000).first();
      if(fails.c>=8)return json({error:"অনেকবার ভুল চেষ্টা হয়েছে — ১৫ মিনিট পর আবার চেষ্টা করুন"},429);
      await env.DB.prepare("INSERT INTO login_attempts(username,ip,ok,created_at) VALUES(?,?,0,?)").bind(String(b.username||"").slice(0,60),ip,Date.now()).run();
      await audit(env,String(b.username||""),"login_failed","ভুল লগইন চেষ্টা");
      return json({error:"ইউজারনেম বা পাসওয়ার্ড ভুল"},401);}
    await env.DB.prepare("DELETE FROM login_attempts WHERE ip=? AND ok=0").bind(ip).run();
    if(!String(a.salt).startsWith("pbkdf2$")){try{const up=await makePw(String(b.password||""));
      await env.DB.prepare("UPDATE admins SET password_hash=?,salt=? WHERE id=?").bind(up.hash,up.salt,a.id).run()}catch(e){}}
    await env.DB.prepare("INSERT INTO login_attempts(username,ip,ok,created_at) VALUES(?,?,1,?)").bind(a.username,ip,Date.now()).run();
    await audit(env,a.username,"login","অ্যাডমিন লগইন");
    const token=rnd(32);await env.DB.prepare("INSERT INTO sessions(token,admin_id,expires_at) VALUES(?,?,?)").bind(token,a.id,Date.now()+ADMIN_DAYS*864e5).run();
    return json({ok:true,username:a.username},200,{"Set-Cookie":adminCookie(token)})}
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
      if(!adm||!await verifyPw(adm,String(b.current)))return json({error:"বর্তমান পাসওয়ার্ড ভুল"},401);
      const ap2=await makePw(String(b.next));
      await env.DB.prepare("UPDATE admins SET password_hash=?,salt=? WHERE id=?").bind(ap2.hash,ap2.salt,a.admin_id).run();
      const c=req.headers.get("Cookie")||"";const m=c.match(/dhifb_session=([a-f0-9]+)/);
      if(m)await env.DB.prepare("DELETE FROM sessions WHERE admin_id=? AND token<>?").bind(a.admin_id,m[1]).run();
      await audit(env,a.username,"password","পাসওয়ার্ড পরিবর্তন");return json({ok:true});}
    if(table==="audit"&&req.method==="GET"){
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT,action TEXT,detail TEXT,created_at INTEGER)").run();
      const r=await env.DB.prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT 30").all();return json({rows:r.results});
    }
    if(table==="book-pdf"&&req.method==="GET"){
      return json({ok:true,configured:!!env.GITHUB_BOOKS_TOKEN,repo:BOOKS_REPO,
        repoUrl:"https://github.com/"+BOOKS_REPO,maxMB:25});
    }
    if(table==="book-pdf"&&req.method==="POST"){
      if(!env.GITHUB_BOOKS_TOKEN)return json({error:"GitHub টোকেন এখনো সেট করা হয়নি — Cloudflare Pages সেটিংসে GITHUB_BOOKS_TOKEN সিক্রেট বসাতে হবে",code:"token_missing"},503);
      const slug=bookPathSlug(url.searchParams.get("slug")||req.headers.get("X-Book-Slug"));
      const path="books/"+slug+".pdf";
      const buf=new Uint8Array(await req.arrayBuffer());
      if(!buf.length)return json({error:"PDF ফাইল পাওয়া যায়নি"},400);
      if(buf.length>BOOK_PDF_MAX)return json({error:"PDF অনেক বড় — সর্বোচ্চ ২৫MB দেওয়া যাবে (GitHub-এর সীমা ১০০MB, কিন্তু বড় ফাইল আপলোডে সমস্যা হয়)"},400);
      if(!(buf[0]===0x25&&buf[1]===0x50&&buf[2]===0x44&&buf[3]===0x46))
        return json({error:"ফাইলটি আসল PDF নয়"},400);
      let meta=null;try{meta=await ghBookMeta(env,path)}catch(e){return json({error:"GitHub-এ যোগাযোগ করা যায়নি, আবার চেষ্টা করুন"},502)}
      const payload={message:(meta?"Replace":"Upload")+" book PDF "+path,branch:"main",
        content:b64encodeBytes(buf)};
      if(meta&&meta.sha)payload.sha=meta.sha;
      const up=await fetch("https://api.github.com/repos/"+BOOKS_REPO+"/contents/"+path,
        {method:"PUT",headers:{...ghHeaders(env),"Content-Type":"application/json"},
         body:JSON.stringify(payload)});
      if(!up.ok){const t=await up.text().catch(()=>"");
        return json({error:"GitHub-এ আপলোড হয়নি ("+up.status+") — টোকেনের অনুমতি দেখুন"},502)}
      const d=await up.json().catch(()=>({}));
      const liveUrl=(d.content&&d.content.html_url)||("https://github.com/"+BOOKS_REPO+"/blob/main/"+path);
      await audit(env,a.username,"book_pdf_upload",path+" "+buf.length+" bytes");
      return json({ok:true,pdf:"github:"+path,path,size:buf.length,liveUrl,
        message:"✓ PDF GitHub-এ আপলোড হয়েছে — সেভ করলেই ওয়েবসাইটে অনলাইনে পড়ুন বাটন দেখাবে"});
    }
    if(table==="book-pdf"&&req.method==="DELETE"){
      const b=await body(req);
      const m=String(b.pdf||b.path||"").match(/^(?:github:)?(books\/[A-Za-z0-9._-]+\.pdf)$/);
      if(!m)return json({ok:true,note:"github path নয়"});
      if(!env.GITHUB_BOOKS_TOKEN)return json({error:"GitHub টোকেন সেট করা হয়নি",code:"token_missing"},503);
      const done=await ghDeleteBook(env,m[1]);
      if(!done)return json({ok:true,note:"repo-তে ফাইল নেই বা মুছতে পারা যায়নি"});
      await audit(env,a.username,"book_pdf_delete",m[1]);
      return json({ok:true});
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
    if(table==="settings"&&req.method==="POST"){const b=await body(req);for(const k of Object.keys(b)){if(!/^[a-z0-9_]{1,60}$/.test(k))continue;await env.DB.prepare("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)").bind(k,clean(b[k],20000)).run()}await audit(env,a.username,"settings","সেটিংস আপডেট: "+Object.keys(b).slice(0,8).join(", "));return json({ok:true})}
    if(table==="donations"&&req.method==="POST"&&id&&parts[4]==="status"){
      const b=await body(req);const st=String(b.status||"").toLowerCase();
      if(!["pending","approved","rejected"].includes(st))return json({error:"অবস্থা ঠিক নয়"},400);
      const row=await env.DB.prepare("SELECT id FROM donations WHERE id=?").bind(id).first();
      if(!row)return json({error:"অনুদানটি পাওয়া যায়নি"},404);
      const don=await env.DB.prepare("SELECT amount,member_id,phone,project FROM donations WHERE id=?").bind(id).first();
      await env.DB.prepare("UPDATE donations SET status=? WHERE id=?").bind(st,id).run();
      await audit(env,a.username,"donation_status","অনুদান #"+id+" → "+st);
      try{
        let mid=don?don.member_id:null;
        if(!mid&&don&&don.phone){const mm=await env.DB.prepare("SELECT id FROM members WHERE phone=?").bind(don.phone).first();if(mm)mid=mm.id}
        if(mid){
          await rtPublish(env,"member",mid,"donation-status",{id:Number(id),status:st,amount:don.amount||0});
          const label=st==="approved"?"✅ অনুমোদিত":st==="rejected"?"❌ প্রত্যাখ্যাত":"⏳ অপেক্ষমাণ";
          await sendPush(env,{title:"অনুদানের অবস্থা: "+label,body:"আপনার ৳ "+(don.amount||0)+" অনুদান ("+(don.project||"সাধারণ অনুদান")+") — "+label,url:"/account#donhist",audience:"member",memberId:mid,createdBy:"auto-donation"});
        }
      }catch(e){}
      return json({ok:true,status:st});
    }
    if(table==="push"){
      await ensurePushTables(env);
      if(req.method==="GET"&&!id){
        const subs=await env.DB.prepare("SELECT COUNT(*) c,COALESCE(SUM(member_id IS NOT NULL),0) members FROM push_subscriptions").first();
        const members=await env.DB.prepare("SELECT COUNT(*) c FROM members").first().catch(()=>({c:0}));
        const rows=(await env.DB.prepare("SELECT * FROM push_notifications ORDER BY id DESC LIMIT 50").all()).results||[];
        const items=rows.map(r=>({...r,expired:pushExpired(r.created_at),ctr:r.accepted?Math.round(r.clicked/r.accepted*1000)/10:0}));
        const totals=rows.reduce((t,r)=>{t.sent+=r.sent||0;t.accepted+=r.accepted||0;t.clicked+=r.clicked||0;t.failed+=r.failed||0;return t},{sent:0,accepted:0,clicked:0,failed:0});
        totals.ctr=totals.accepted?Math.round(totals.clicked/totals.accepted*1000)/10:0;
        return json({ok:true,subscribers:subs.c,memberSubscribers:subs.members,members:members.c,totals,items,ttlHours:48});
      }
      if(req.method==="POST"&&(id==="send"||id==="test")){
        const b=await body(req);
        const title=String(b.title||(id==="test"?"টেস্ট নোটিফিকেশন 🔔":"")).trim();
        if(!title)return json({error:"শিরোনাম লিখুন"},400);
        const audience=id==="test"?"latest":(["all","members"].includes(b.audience)?b.audience:"all");
        const out=await sendPush(env,{title,body:String(b.body||(id==="test"?"DHIFB নোটিফিকেশন ঠিকভাবে কাজ করছে, আলহামদুলিল্লাহ।":"")).slice(0,400),
          url:String(b.url||"/").slice(0,300),audience,createdBy:a.username});
        await audit(env,a.username,"push_send",title+" → "+out.sent+" জন, accepted "+out.accepted);
        return json({...out,message:"নোটিফিকেশন পাঠানো হয়েছে — "+out.accepted+"/"+out.sent+" গৃহীত"});
      }
      return json({error:"Not found"},404);
    }
    if(READ_TABLES.includes(table)&&req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM "+table+" ORDER BY id DESC LIMIT 200").all();return json({rows:r.results})}
    if(READ_TABLES.includes(table)&&req.method==="DELETE"&&id){await env.DB.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();return json({ok:true})}

    if(table==="members"){
      await ensureMemberTables(env);
      if(req.method==="GET"&&!id){
        const r=await env.DB.prepare(`SELECT mb.id,mb.name,mb.phone,mb.blocked,mb.created_at,mb.last_login_at,mb.photo,mb.address,mb.district,mb.occupation,mb.about,mb.photo,mb.address,mb.district,mb.occupation,mb.about,
          (SELECT COUNT(*) FROM reading_history rh WHERE rh.member_id=mb.id) reading_count,
          (SELECT MAX(updated_at) FROM reading_history rh WHERE rh.member_id=mb.id) last_read_at,
          (SELECT COUNT(*) FROM donations dn WHERE dn.member_id=mb.id OR dn.phone=mb.phone) donation_count,
          (SELECT COALESCE(SUM(amount),0) FROM donations dn WHERE (dn.member_id=mb.id OR dn.phone=mb.phone) AND lower(COALESCE(dn.status,'pending'))='approved') donation_approved_total,
          (SELECT COALESCE(SUM(amount),0) FROM donations dn WHERE (dn.member_id=mb.id OR dn.phone=mb.phone) AND lower(COALESCE(dn.status,'pending'))='pending') donation_pending_total
          FROM members mb ORDER BY mb.id DESC LIMIT 500`).all();
        return json({rows:(r.results||[]).map(x=>({...x,completeness:profileCompleteness(x),profileComplete:profileCompleteness(x)>=100}))});
      }
      if(req.method==="GET"&&id){
        const mb=await env.DB.prepare("SELECT id,name,phone,blocked,created_at,last_login_at,photo,address,district,occupation,about FROM members WHERE id=?").bind(id).first();
        if(!mb)return json({error:"সদস্য পাওয়া যায়নি"},404);
        const dons=await env.DB.prepare("SELECT id,amount,method,reference,project,date,status FROM donations WHERE member_id=? OR phone=? ORDER BY id DESC LIMIT 100").bind(mb.id,mb.phone).all();
        const hist=await env.DB.prepare("SELECT slug,title,cover,page,total,updated_at FROM reading_history WHERE member_id=? ORDER BY updated_at DESC LIMIT 50").bind(mb.id).all();
        return json({ok:true,member:{...mb,completeness:profileCompleteness(mb),profileComplete:profileCompleteness(mb)>=100},donations:dons.results||[],history:hist.results||[]});
      }
      if(req.method==="POST"&&id&&parts[4]==="block"){
        const b=await body(req);const blocked=b.blocked?1:0;
        await env.DB.prepare("UPDATE members SET blocked=? WHERE id=?").bind(blocked,id).run();
        if(blocked)await env.DB.prepare("DELETE FROM member_sessions WHERE member_id=?").bind(id).run();
        await audit(env,a.username,"member_block","সদস্য #"+id+(blocked?" ব্লক":" আনব্লক"));
        return json({ok:true,blocked});
      }
      if(req.method==="POST"&&id&&parts[4]==="reset-password"){
        const b=await body(req);
        let password=String(b.password||"");
        if(password&&password.length<6)return json({error:"পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে"},400);
        if(!password)password=String(Math.floor(10000000+Math.random()*90000000));
        const mb=await env.DB.prepare("SELECT id,name,phone FROM members WHERE id=?").bind(id).first();
        if(!mb)return json({error:"সদস্য পাওয়া যায়নি"},404);
        const mp=await makePw(password);
        await env.DB.prepare("UPDATE members SET password_hash=?,salt=? WHERE id=?").bind(mp.hash,mp.salt,id).run();
        await env.DB.prepare("DELETE FROM member_sessions WHERE member_id=?").bind(id).run();
        await audit(env,a.username,"member_reset","সদস্য #"+id+" পাসওয়ার্ড রিসেট");
        return json({ok:true,password,member:mb});
      }
      if(req.method==="DELETE"&&id){
        await env.DB.prepare("DELETE FROM member_sessions WHERE member_id=?").bind(id).run();
        try{await env.DB.prepare("DELETE FROM reading_history WHERE member_id=?").bind(id).run()}catch(e){}
        try{await env.DB.prepare("UPDATE push_subscriptions SET member_id=NULL WHERE member_id=?").bind(id).run()}catch(e){}
        await env.DB.prepare("DELETE FROM members WHERE id=?").bind(id).run();
        await audit(env,a.username,"member_delete","সদস্য #"+id+" মুছুন");
        return json({ok:true});
      }
      return json({error:"Not found"},404);
    }
    if(table==="sms"){
      await ensureMemberTables(env);
      if(req.method==="GET"&&!id){
        const dev=await smsDevice(env);
        const log=await env.DB.prepare("SELECT id,phone,kind,status,error,created_at,sent_at,message FROM sms_queue ORDER BY id DESC LIMIT 50").all();
        const rows=log.results.map(r=>({...r,message:String(r.message||"").replace(/\b\d{6}\b/g,"••••••")}));
        const cfg=await env.DB.prepare("SELECT provider,api_key,api_url,sender_id FROM sms_config WHERE id=1").first();
        return json({ok:true,config:{provider:(cfg&&cfg.provider)||"phone-app",apiKeySet:!!(cfg&&cfg.api_key),
          apiUrl:(cfg&&cfg.api_url)||"",senderId:(cfg&&cfg.sender_id)||"DHIFB"},
          device:{paired:!!(dev&&dev.token_hash),online:deviceOnline(dev),
          deviceName:dev?dev.device_name:null,appVersion:dev?dev.app_version:null,
          lastHeartbeat:dev?dev.last_heartbeat:null,pairedAt:dev?dev.paired_at:null,simInfo:dev?dev.sim_info:null,pairingHint:dev?dev.pairing_hint:null},rows});
      }
      if(req.method==="POST"&&id==="config"){
        const b=await body(req);
        const provider=b.provider==="bulk-api"?"bulk-api":"phone-app";
        const senderId=String(b.senderId||"DHIFB").trim().slice(0,30)||"DHIFB";
        const apiUrl=String(b.apiUrl||"").trim().slice(0,300);
        if(apiUrl&&!/^https:\/\//.test(apiUrl))return json({error:"API URL https:// দিয়ে শুরু হতে হবে"},400);
        const cur=await env.DB.prepare("SELECT api_key FROM sms_config WHERE id=1").first();
        const apiKey=b.apiKey?String(b.apiKey).slice(0,300):(cur?cur.api_key:null);
        await env.DB.prepare("INSERT OR REPLACE INTO sms_config(id,provider,api_key,api_url,sender_id) VALUES(1,?,?,?,?)")
          .bind(provider,apiKey,apiUrl,senderId).run();
        await audit(env,a.username,"sms_config","SMS provider সেটিংস: "+provider);
        return json({ok:true,provider,apiKeySet:!!apiKey,senderId,
          message:provider==="bulk-api"?"সেটিংস সেভ হয়েছে — bulk API এখনো চালু নয়, OTP এখনো ফোন অ্যাপ থেকেই যাবে":"সেটিংস সেভ হয়েছে — OTP ফোন অ্যাপ থেকে যাবে"});
      }
      if(req.method==="POST"&&id==="pairing-code"){
        const code=String(Math.floor(100000+Math.random()*900000));
        const hint=code[0]+"••••"+code[code.length-1];
        await env.DB.prepare("UPDATE sms_device SET pairing_code_hash=?,pairing_hint=?,pairing_expires=?,pair_attempts=0 WHERE id=1")
          .bind(await sha(code+":dhifb-pair"),hint,Date.now()+10*60000).run();
        await audit(env,a.username,"sms_pairing","SMS ডিভাইস পেয়ারিং কোড তৈরি");
        return json({ok:true,code,expiresInMinutes:10});
      }
      if(req.method==="POST"&&id==="test"){
        const b=await body(req);const phone=normPhone(b.phone);
        if(!phone)return json({error:"সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"},400);
        const dev=await smsDevice(env);
        if(!deviceOnline(dev))return json({error:"SMS ডিভাইস অফলাইন — ফোনে অ্যাপ চালু আছে কিনা দেখুন"},400);
        const q=await queueSms(env,phone,"DHIFB (দারুল হাদীছ ইসলামিক ফাউন্ডেশন): টেস্ট SMS — আপনার SMS ডিভাইস ঠিকভাবে কাজ করছে।","test");
        await audit(env,a.username,"sms_test","টেস্ট SMS "+phone);
        return json({ok:true,queueId:q.id,message:"টেস্ট SMS পাঠানো হচ্ছে…"});
      }
      if(req.method==="POST"&&id==="unpair"){
        await env.DB.prepare("UPDATE sms_device SET token_hash=NULL,pairing_hint=NULL,device_name=NULL,last_heartbeat=NULL,paired_at=NULL WHERE id=1").run();
        await audit(env,a.username,"sms_unpair","SMS ডিভাইস আনপেয়ার");
        return json({ok:true});
      }
      return json({error:"Not found"},404);
    }
    if(!TABLES[table])return json({error:"অজানা টেবিল"},404);
    if(req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM "+table+" ORDER BY id DESC").all();return json({rows:r.results})}
    const b=await body(req);const cols=TABLES[table].filter(c=>b[c]!==undefined);
    for(const c of ["content","description","summary"])if(b[c]!=null&&String(b[c]).length>200000)return json({error:"লেখা অনেক বড় — সর্বোচ্চ প্রায় ৭,০০০ শব্দ"},400);
    if(req.method==="POST"&&!id){if(!cols.length)return json({error:"তথ্য নেই"},400);
      if(b.title&&cols.includes("slug")&&!b.slug)b.slug=String(b.title).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36),cols.push("slug");
      const ins=await env.DB.prepare("INSERT INTO "+table+"("+cols.join(",")+") VALUES("+cols.map(()=>"?").join(",")+")").bind(...cols.map(c=>b[c])).run();await audit(env,a.username,"create",table+" #"+ins.meta.last_row_id+" "+(b.title||b.name||""));
      try{
        const pushMap={projects:["নতুন প্রকল্প","/projects/"],news:["সর্বশেষ খবর","/news/"],publications:["নতুন দাওয়াহ প্রকাশনা","/publications/"],gallery:["নতুন ছবি","/gallery"],services:["নতুন সেবা","/departments"],activities:["নতুন কার্যক্রম","/activities"]};
        if(pushMap[table]){
          const slug=b.slug||"";const link=pushMap[table][1]+(slug&&pushMap[table][1].endsWith("/")?slug:"");
          await sendPush(env,{title:pushMap[table][0]+": "+(b.title||""),body:String(b.description||b.summary||"বিস্তারিত দেখতে চাপ দিন।").slice(0,160),url:link,audience:"all",createdBy:"auto-"+table});
        }
      }catch(e){}
      return json({ok:true,id:ins.meta.last_row_id})}
    if((req.method==="PUT"||req.method==="POST")&&id){if(!cols.length)return json({error:"তথ্য নেই"},400);
      await env.DB.prepare("UPDATE "+table+" SET "+cols.map(c=>c+"=?").join(",")+" WHERE id=?").bind(...cols.map(c=>b[c]),id).run();await audit(env,a.username,"update",table+" #"+id+" "+(b.title||b.name||""));return json({ok:true})}
    if(req.method==="DELETE"&&id){
      if(table==="publications"){try{const row=await env.DB.prepare("SELECT pdf FROM publications WHERE id=?").bind(id).first();
        if(row&&row.pdf)await ghDeleteBook(env,row.pdf);}catch(e){}}
      await env.DB.prepare("DELETE FROM "+table+" WHERE id=?").bind(id).run();await audit(env,a.username,"delete",table+" #"+id);return json({ok:true})}
  }
  return json({error:"Not found"},404);
}
export default{async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")){try{return withSec(await api(req,env,url))}catch(e){return json({error:"সার্ভারে সাময়িক সমস্যা হয়েছে — একটু পর আবার চেষ্টা করুন"},500)}}
  if(url.pathname==="/robots.txt")return withSec(new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n",{headers:{"Content-Type":"text/plain"}}));
  let res;
  if(url.pathname==="/")return withSec(new Response(ROOT_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300, stale-while-revalidate=86400"}}));
  else res=await env.ASSETS.fetch(req);
  if(res.status===404&&!url.pathname.includes(".")){
    const u2=new URL(req.url);u2.pathname=url.pathname.replace(/\/$/,"")+"/index.html";
    res=await env.ASSETS.fetch(new Request(u2,req));
  }
  if(res.status===404){
    // Admin-added items (new book/project/news) have no prerendered page yet:
    // serve a known detail shell; the page renders from the URL slug + site-data.
    const dm=url.pathname.match(/^\/(publications|projects|news)\/[^/]+\/?$/);
    if(dm){
      const shell={publications:"/publications/salat-shikkha/",
        projects:"/projects/quiz-competition/",news:"/news/free-book/"}[dm[1]];
      const u3=new URL(req.url);u3.pathname=shell;
      const r3=await env.ASSETS.fetch(new Request(u3,req));
      if(r3.ok)res=r3;
    }
  }
  if(res.ok){const h=new Headers(res.headers);const pn=url.pathname;
    if(pn.startsWith("/_next/static/")||pn.startsWith("/img/"))h.set("Cache-Control","public, max-age=31536000, immutable");
    else if(pn==="/pdf.min.mjs"||pn==="/pdf.worker.min.mjs")h.set("Cache-Control","public, max-age=86400, stale-while-revalidate=604800");
    else if(pn.startsWith("/app/"))h.set("Cache-Control","no-cache");
    else if(pn.endsWith("/")||pn.endsWith(".html"))h.set("Cache-Control","public, max-age=300, stale-while-revalidate=86400");
    return withSec(new Response(res.body,{status:res.status,headers:h}))}
  return withSec(res);
}};
