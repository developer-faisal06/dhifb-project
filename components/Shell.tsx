"use client";
import { useEffect, useRef, useState } from "react";
/* Header / footer / marquee / bottom bar — same markup & classes as the approved design */
/* Panels mutually exclusive: opening one (hamburger/user/bottom sheet) closes all others */
function announcePanel(name: string) {
  window.dispatchEvent(new CustomEvent("dhifb:panel", { detail: name }));
  if (name !== "menu") (window as any).closeMenu?.();
}
/* Notification unread badge: one count shared by header + bottom bar.
   Server (push_reads) is source of truth; events keep both badges in sync live. */
function bnNum(n: number) { return n > 9 ? "৯+" : String(n).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]); }
function broadcastNotifCount(n: number) { try { window.dispatchEvent(new CustomEvent("dhifb:notif-count", { detail: n })); } catch {} }
async function fetchNotifList() {
  const r = await fetch("/api/push/list", { credentials: "same-origin", cache: "no-store" });
  const x = await r.json();
  const items = x && x.items ? x.items : [];
  const unread = x && typeof x.unread === "number" ? x.unread : items.filter((i: any) => !i.read).length;
  broadcastNotifCount(unread);
  return { items, unread };
}
export function TopBar() {
  const items = (
    <>
      <span>🧣 শীতবস্ত্র বিতরণ কর্মসূচি-২০২৬ চলমান — আসুন শীতার্তদের পাশে দাঁড়াই</span>
      <span>💚 মাসে মাত্র ১০০ টাকায় মাসিক দাতা হোন</span>
      <span>📚 বিনামূল্যে বই বিতরণ চলছে</span>
      <span>🏆 দারুল হাদীছ কুইজ প্রতিযোগিতা — শিক্ষার্থীদের অংশগ্রহণ আহ্বান</span>
      <span>🕌 বার্ষিক ইসলামী মাহফিল ও প্রশ্নোত্তর অনুষ্ঠান</span>
      <span>🔹 সত্য প্রকাশে ও প্রতিষ্ঠায় সর্বদা অবিচল থাকুন</span>
    </>
  );
  return (
    <div className="topbar">
      <div className="marquee" aria-label="ঘোষণা">
        <div className="marqueeTrack">{items}{items}</div>
      </div>
    </div>
  );
}

export function Header() {
  // Admin Panel menu link: only when an admin session is verified
  // (starts hidden, so guests never see a flash of it).
  const [isAdmin, setIsAdmin] = useState(false);
  const [memberName, setMemberName] = useState(() => { try { const m = JSON.parse(localStorage.getItem("dhifb-member") || "null"); return m && m.name ? String(m.name) : ""; } catch { return ""; } });
  const [memberPhoto, setMemberPhoto] = useState(() => { try { const m = JSON.parse(localStorage.getItem("dhifb-member") || "null"); return m && m.photo ? String(m.photo) : ""; } catch { return ""; } });
  const [notifCount, setNotifCount] = useState(0);
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const close=(e:MouseEvent)=>{if(userRef.current&&!userRef.current.contains(e.target as Node))setUserOpen(false)}; const esc=(e:KeyboardEvent)=>{if(e.key==="Escape")setUserOpen(false)}; const panel=(e:Event)=>{if((e as CustomEvent).detail!=="user")setUserOpen(false)}; document.addEventListener("mousedown",close); document.addEventListener("keydown",esc); window.addEventListener("dhifb:panel",panel); return ()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",esc);window.removeEventListener("dhifb:panel",panel)}; }, []);
  const logout=async()=>{setUserOpen(false);if(!confirm("লগআউট করতে চাচ্ছেন কি?"))return;try{localStorage.removeItem("dhifb-member")}catch{} try{await fetch("/api/member/logout",{method:"POST",credentials:"same-origin"})}catch{} location.href="/";};
  /* Guest dropdown: close immediately; on /account switch tab directly
     (Next router hash-only push does not fire hashchange/re-render). */
  const goAuthTab=(tab:"login"|"register")=>(e:any)=>{setUserOpen(false);announcePanel("none");
    if(location.pathname.replace(/\/$/,"")==="/account"){e.preventDefault();try{history.pushState(null,"","#"+tab)}catch{} (window as any).acctTab?.(tab);window.scrollTo(0,0);}};
  const checkMember = () => {
    fetch("/api/member/me", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { const n = d && d.loggedIn && d.member ? String(d.member.name || "") : ""; setMemberName(n); setMemberPhoto(n ? String(d.member.photo || "") : "");
        if (n) fetchNotifList().then((x) => setNotifCount(x.unread)).catch(() => {}); else setNotifCount(0);
        try { if (n) localStorage.setItem("dhifb-member", JSON.stringify({ name: n, phone: d.member.phone || "", photo: d.member.photo || "" })); else localStorage.removeItem("dhifb-member"); } catch {} })
      .catch(() => setMemberName(""));
  };
  const checkAdmin = () => {
    fetch("/api/admin/status", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => setIsAdmin(!!d.loggedIn))
      .catch(() => setIsAdmin(false));
  };
  useEffect(() => {
    checkAdmin(); checkMember();
    const onVis = () => { if (!document.hidden) { checkAdmin(); checkMember(); } };
    const onCount = (e: Event) => setNotifCount(Number((e as CustomEvent).detail) || 0);
    const onRefresh = () => { fetchNotifList().then((x) => setNotifCount(x.unread)).catch(() => {}); };
    const onSw = (e: MessageEvent) => { if (e.data && e.data.type === "dhifb-push") onRefresh(); };
    const poll = setInterval(() => { if (!document.hidden) onRefresh(); }, 30000);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("dhifb:notif-count", onCount);
    window.addEventListener("dhifb:notif-refresh", onRefresh);
    try { navigator.serviceWorker?.addEventListener("message", onSw); } catch {}
    return () => { document.removeEventListener("visibilitychange", onVis); window.removeEventListener("dhifb:notif-count", onCount); window.removeEventListener("dhifb:notif-refresh", onRefresh); try { navigator.serviceWorker?.removeEventListener("message", onSw); } catch {} clearInterval(poll); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <header>
        <div className="wrap nav">
          <a className="logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logoImg" src="/img/logo-192.webp" alt="দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশের লোগো" width={58} height={58} />
            <span className="logoText"><b><span>দারুল হাদীছ</span><span>ইসলামিক ফাউন্ডেশন</span></b></span>
          </a>
          <button className="burger" id="burgerBtn" onClick={() => { checkAdmin(); const m=document.getElementById("menu"); if(m&&!m.classList.contains("open"))announcePanel("menu"); (window as any).toggleMenu?.(); }} aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="menu">
            <span className="lines"><i /><i /><i /></span>
          </button>
          <nav className="menu" id="menu">
            <a href="/">হোম</a><a href="/about">আমাদের সম্পর্কে</a><a href="/activities">কার্যক্রম</a>
            <a href="/projects">প্রকল্প</a><a href="/publications">দাওয়াহ প্রকাশনা</a><a href="/news">খবর</a>
            <a href="/gallery">গ্যালারি</a><a href="/contact">যোগাযোগ</a>
            {isAdmin && <a className="adminPanelLink" href="/admin">🛠 Admin Panel</a>}
          </nav>
            <div className="headUserWrap" ref={userRef}>
              <button type="button" className="headUserIcon" onClick={() => { if(!userOpen)announcePanel("user"); setUserOpen(!userOpen); }} aria-label="ইউজার অ্যাকাউন্ট" aria-haspopup="menu" aria-expanded={userOpen}>
                {memberName && memberPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="headAvatar" src={memberPhoto} alt="" width={38} height={38} />
                ) : memberName ? (
                  <span className="headAvatar headAvatarInit" aria-hidden="true">{memberName.trim().charAt(0)}</span>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5" /></svg>
                )}
                {memberName && notifCount > 0 && <span className="headBellCount" aria-label={bnNum(notifCount) + "টি নতুন নোটিফিকেশন"}>{bnNum(notifCount)}</span>}
              </button>
              {userOpen && (
                <div className="headUserDrop" role="menu">
                  {memberName ? (<>
                    <div className="headDropHead"><b>{memberName}</b><small>সদস্য</small></div>
                    <a href="/account" role="menuitem" onClick={()=>setUserOpen(false)}>👤 আমার অ্যাকাউন্ট</a>
                    <a href="/history" role="menuitem" onClick={()=>setUserOpen(false)}>🕘 হিস্টোরি</a>
                    <button type="button" role="menuitem" onClick={logout}>🚪 লগআউট</button>
                  </>) : (<>
                    <a href="/account#login" role="menuitem" onClick={goAuthTab("login")}>🔐 লগইন করুন</a>
                    <a href="/account#register" role="menuitem" onClick={goAuthTab("register")}>📝 নতুন অ্যাকাউন্ট খুলুন</a>
                  </>)}
                </div>
              )}
            </div>
        </div>
      </header>
      <div id="menuBackdrop" onClick={() => (window as any).closeMenu?.()} />
    </>
  );
}

export function Footer() {
  const [member, setMember] = useState<any>(null);
  useEffect(() => { const sync=()=>{try{setMember(JSON.parse(localStorage.getItem("dhifb-member")||"null"))}catch{setMember(null)}}; sync(); window.addEventListener("dhifb:member",sync); window.addEventListener("storage",sync); document.addEventListener("visibilitychange",sync); return ()=>{window.removeEventListener("dhifb:member",sync);window.removeEventListener("storage",sync);document.removeEventListener("visibilitychange",sync)}; }, []);
  const [sheet, setSheet] = useState<"" | "dash" | "notif">("");
  const [notifs, setNotifs] = useState<any[]>([]);
  const [notifLoaded, setNotifLoaded] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  useEffect(() => {
    const onCount = (e: Event) => setNotifCount(Number((e as CustomEvent).detail) || 0);
    window.addEventListener("dhifb:notif-count", onCount);
    if (member) fetchNotifList().then((x) => setNotifCount(x.unread)).catch(() => {});
    else setNotifCount(0);
    return () => window.removeEventListener("dhifb:notif-count", onCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!member]);
  useEffect(() => { const panel=(e:Event)=>{const d=(e as CustomEvent).detail; if(d!=="sheet-dash"&&d!=="sheet-notif"){setSheet("");document.body.classList.remove("sheetOpen");}}; window.addEventListener("dhifb:panel",panel); return ()=>window.removeEventListener("dhifb:panel",panel); }, []);
  const openSheet = (m: "dash" | "notif") => {
    const next = sheet === m ? "" : m; if(next)announcePanel("sheet-"+next); setSheet(next);
    document.body.classList.toggle("sheetOpen", !!next);
    if (next === "notif") {
      fetchNotifList().then((x) => { setNotifs(x.items); setNotifLoaded(true); }).catch(() => setNotifLoaded(true));
      /* Opening the sheet = reading: mark all read, badge clears everywhere */
      fetch("/api/push/read", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) })
        .then((r) => r.json()).then((x) => { const u = x && typeof x.unread === "number" ? x.unread : 0; setNotifCount(u); broadcastNotifCount(u); setNotifs((prev) => prev.map((n: any) => ({ ...n, read: true }))); })
        .catch(() => {});
    }
  };
  const closeSheet = () => { setSheet(""); document.body.classList.remove("sheetOpen"); };
  const goSec = (sec: string) => (e: any) => { announcePanel("none"); closeSheet(); try { localStorage.setItem("dhifb-acct-sec", sec); } catch {} if (location.pathname.replace(/\/$/, "") === "/account") { e.preventDefault(); (window as any).acctGo?.(sec); window.scrollTo(0, 0); } };
  const logout = async () => { if(!confirm("লগআউট করতে চাচ্ছেন কি?"))return; try { localStorage.removeItem("dhifb-member"); } catch {} try { await fetch("/api/member/logout", { method: "POST", credentials: "same-origin" }); } catch {} location.href = "/"; };
  return (
    <>
      <footer>
        <div className="footArch" aria-hidden="true"><span>✦</span></div>
        <div className="wrap">
          <div className="footCta">
            <div>
              <h3>🤲 মাসিক দাতা হয়ে দ্বীনি কাজের অংশীদার হোন</h3>
              <p>মাসে মাত্র ১০০ টাকা থেকে শুরু — আপনার নিয়মিত সহযোগিতায় চলবে দাওয়াহ, বই বিতরণ ও মানবিক সেবা, ইনশাআল্লাহ।</p>
            </div>
            <div className="footCtaBtns">
              <a className="btn gold" href="/monthly-donor">মাসিক দাতা হোন</a>
              <a className="btn footGhost" href="/donate">অনুদান করুন</a>
            </div>
          </div>
          <div className="footGrid">
            <div className="footBrand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="footLogo" src="/img/logo-192.webp" alt="DHIFB লোগো" loading="lazy" width={92} height={92} />
              <h3 id="footName">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</h3>
              <span className="footSlogan" id="footSlogan">🕌 অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</span>
              <p id="footAbout">অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।</p>
              <div className="socialRow" id="socialRow">
                <a id="socFb" className="socPill fb" href="https://www.facebook.com/dhifb" target="_blank" rel="noopener" aria-label="Facebook পেজ"><span className="socIco">f</span>Facebook</a>
                <a id="socIg" className="socPill ig" href="https://www.instagram.com/darulhadeethtv" target="_blank" rel="noopener" aria-label="Instagram"><span className="socIco">◎</span>Instagram</a>
                <a id="socYt" className="socPill yt" href="/video" aria-label="YouTube — Darul Hadeeth TV"><span className="socIco">▶</span>YouTube</a>
                <a id="socWa" className="socPill wa" href="https://wa.me/8801744976077" target="_blank" rel="noopener" aria-label="WhatsApp"><span className="socIco">💬</span>WhatsApp</a>
              </div>
            </div>
            <div>
              <h3>দ্রুত লিংক</h3>
              <div className="footLinks">
                <a href="/about">আমাদের সম্পর্কে</a><a href="/goals">লক্ষ্য ও উদ্দেশ্য</a><a href="/activities">কার্যক্রম</a><a href="/committee">কমিটি</a>
                <a href="/projects">প্রকল্প</a><a href="/publications">দাওয়াহ প্রকাশনা</a><a href="/news">খবর</a>
                <a href="/gallery">গ্যালারি</a><a href="/volunteer">স্বেচ্ছাসেবী হোন</a><a href="/faq">সাধারণ প্রশ্ন</a>
              </div>
            </div>
            <div>
              <h3>আমাদের সেবা</h3>
              <div className="footLinks">
                <a href="/departments">সেবা সমূহ</a><a href="/education">প্রাইভেট ও কোচিং সেন্টার</a><a href="/library">দারুল হাদীছ লাইব্রেরী</a>
                <a href="/video">দারুল হাদীছ মিডিয়া</a><a href="/publications">দাওয়াহ প্রকাশনা</a><a href="/contact">ফৎওয়া হটলাইন</a>
                <a href="/education">কুইজ প্রতিযোগিতা</a><a href="/projects">ভবিষ্যৎ পরিকল্পনা</a>
              </div>
            </div>
            <div>
              <h3>যোগাযোগ</h3>
              <div id="footContact" className="footContact">
                <span className="footCRow"><span className="footCIco" aria-hidden="true">📍</span><span className="footCTxt">কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০</span></span>
                <span className="footCRow"><span className="footCIco" aria-hidden="true">📞</span><span className="footCTxt">মোবাইল: <a href="tel:+8801744976077">০১৭৪৪-৯৭৬০৭৭</a><br /><a href="tel:+8801944976077">০১৯৪৪-৯৭৬০৭৭</a></span></span>
                <span className="footCRow"><span className="footCIco" aria-hidden="true">🎥</span><span className="footCTxt">দারুল হাদীছ মিডিয়া:<br /><a href="tel:+8801730905928">০১৭৩০-৯০৫৯২৮</a></span></span>
              </div>
              <div className="footLinks">
                <a href="/contact">যোগাযোগ করুন</a><a href="/donate">অনুদান করুন</a><a href="/monthly-donor">মাসিক দাতা হোন</a>
                <a href="/privacy">গোপনীয়তা নীতি</a><a href="/terms">শর্তাবলি</a><a href="/admin">অ্যাডমিন লগইন</a>
              </div>
            </div>
          </div>
        </div>
        <div className="footBottom">
          <div className="wrap"><span id="footCopyright">© ২০২৬</span> <span id="footName2">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</span>। সর্বস্বত্ব সংরক্ষিত।<br />
            <small>🕌 অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</small>
          </div>
        </div>
      </footer>
      <div id="sheetBackdrop" className={sheet ? "on" : ""} onClick={closeSheet} />
      <div id="bottomSheet" className={sheet ? "open" : ""} role="dialog" aria-label={sheet === "notif" ? "নোটিফিকেশন" : "ইউজার ড্যাশবোর্ড মেনু"}>
        <div className="sheetHandle" aria-hidden="true" />
        {sheet === "notif" ? (
          <div className="notifList">
            <h3>🔔 নোটিফিকেশন</h3>
            {!notifLoaded ? <p className="notifEmpty">লোড হচ্ছে…</p> : notifs.length ? notifs.map((n: any) => (
              <a key={n.id} className={"notifItem" + (n.read ? "" : " unread")} href={n.url || "/"} onClick={() => { try { fetch("/api/push/read", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [n.id] }), keepalive: true }).catch(() => {}); } catch {} }}><b>{n.title}{n.read ? null : <span className="notifDot" aria-label="নতুন" />}</b>{n.body ? <small>{n.body}</small> : null}</a>
            )) : <p className="notifEmpty">এখনো কোনো নোটিফিকেশন নেই।</p>}
          </div>
        ) : (
          <nav className="sheetLinks" aria-label="ইউজার ড্যাশবোর্ড">
            <a href="/account#books" onClick={goSec("books")}>📖 বই পড়ুন</a>
            <a href="/account#history" onClick={goSec("history")}>🕘 আমার পড়া বই</a>
            <a href="/account#continue" onClick={goSec("continue")}>▶️ পড়া চালিয়ে যান</a>
            <a href="/account#donate" onClick={goSec("donate")}>🤲 অনুদান করুন</a>
            <a href="/account#donhist" onClick={goSec("donhist")}>🧾 অনুদানের হিস্টোরি</a>
            <a href="/account#profile" onClick={goSec("profile")}>👤 প্রোফাইল এডিট</a>
            <a href="/account#password" onClick={goSec("password")}>🔑 পাসওয়ার্ড পরিবর্তন</a>
            <button type="button" className="sheetLogout" onClick={logout}>🚪 লগআউট</button>
          </nav>
        )}
      </div>
      <nav className="bottomBar" aria-label="নিচের নেভিগেশন">
        <a className="bbBtn" id="bbUser" href="/account#dashboard" onClick={goSec("dashboard")} aria-label="ইউজার অ্যাকাউন্ট">
          <span className="bbIco bbUserIco" aria-hidden="true">{member && member.photo ? <img className="bbAvatar" src={member.photo} alt="" width={34} height={34} /> : member && member.name ? <span className="bbAvatar bbAvatarInit">{String(member.name).trim().charAt(0)}</span> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5" /></svg>}</span>
          <span className="bbLbl" id="bbUserLbl">ইউজার</span>
        </a>
        <button type="button" className="bbBtn" id="bbNotif" onClick={() => openSheet("notif")} aria-label="নোটিফিকেশন" aria-expanded={sheet === "notif"}>
          <span className="bbIco bbNotifIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.6 3.2H4.4L6 16Z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></svg>{member && notifCount > 0 && <span className="bbBadge">{bnNum(notifCount)}</span>}</span>
          <span className="bbLbl">নোটিফিকেশন</span>
        </button>
        <a className="bbBtn bbDash" id="bbDashboard" href="/account#dashboard" onClick={goSec("dashboard")} aria-label="ড্যাশবোর্ড">
          <span className="bbIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.8" /></svg></span>
          <span className="bbLbl">ড্যাশবোর্ড</span>
        </a>
        <a className="bbBtn" id="bbHistory" href="/history" onClick={()=>{announcePanel("none");closeSheet();}} aria-label="বই পড়ার হিস্টোরি">
          <span className="bbIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 12a8.5 8.5 0 1 1 2.5 6" /><path d="M3.5 12H7M3.5 12l2.2-3.4" /><path d="M12 8v4.2l3 1.8" /></svg></span>
          <span className="bbLbl">হিস্টোরি</span>
        </a>
        <button type="button" className="bbBtn" id="bbMenu" onClick={() => openSheet("dash")} aria-label="ড্যাশবোর্ড মেনু" aria-expanded={sheet === "dash"}>
          <span className="bbIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg></span>
          <span className="bbLbl">মেনু</span>
        </button>
      </nav>
    </>
  );
}
