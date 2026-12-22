"use client";
import { useEffect, useState } from "react";
/* Header / footer / marquee / bottom bar — same markup & classes as the approved design */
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
  const checkMember = () => {
    fetch("/api/member/me", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { const n = d && d.loggedIn && d.member ? String(d.member.name || "") : ""; setMemberName(n); setMemberPhoto(n ? String(d.member.photo || "") : "");
        if (n) fetch("/api/push/list", { credentials: "same-origin" }).then((r) => r.json()).then((x) => setNotifCount(x && x.items ? x.items.length : 0)).catch(() => {});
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
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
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
          <button className="burger" id="burgerBtn" onClick={() => { checkAdmin(); (window as any).toggleMenu?.(); }} aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="menu">
            <span className="lines"><i /><i /><i /></span>
          </button>
          <nav className="menu" id="menu">
            <a href="/">হোম</a><a href="/about">আমাদের সম্পর্কে</a><a href="/activities">কার্যক্রম</a>
            <a href="/projects">প্রকল্প</a><a href="/publications">দাওয়াহ প্রকাশনা</a><a href="/news">খবর</a>
            <a href="/gallery">গ্যালারি</a><a href="/contact">যোগাযোগ</a>
            {isAdmin && <a className="adminPanelLink" href="/admin">🛠 Admin Panel</a>}
          </nav>
            {memberName ? (
              <a className="btn headUserBtn headUserDark" href="/account" aria-label="ইউজার অ্যাকাউন্ট ও নোটিফিকেশন">
                <span className="headBell" aria-label={notifCount ? notifCount + "টি নোটিফিকেশন" : "নোটিফিকেশন"}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.6 3.2H4.4L6 16Z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></svg>
                  {notifCount > 0 && <span className="headBellCount">{notifCount > 9 ? "৯+" : String(notifCount).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])}</span>}
                </span>
                <span className="headUserTxt"><b className="headUserName">{memberName.split(" ")[0]}</b><small>সদস্য</small></span>
                {memberPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="headAvatar" src={memberPhoto} alt="" width={38} height={38} />
                ) : (
                  <span className="headAvatar headAvatarInit" aria-hidden="true">{memberName.trim().charAt(0)}</span>
                )}
              </a>
            ) : (
              <a className="btn headUserBtn headUserDark headGuestBtn" href="/account" aria-label="লগইন করুন">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5" /></svg>
                <span className="headUserName">লগইন</span>
              </a>
            )}
        </div>
      </header>
      <div id="menuBackdrop" onClick={() => (window as any).closeMenu?.()} />
    </>
  );
}

export function Footer() {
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
      <div id="sheetBackdrop" onClick={() => (window as any).closeBottomSheet?.()} />
      <div id="bottomSheet" role="dialog" aria-label="মেনু">
        <div className="sheetHandle" aria-hidden="true" />
        <nav className="sheetLinks">
          <a href="/">🏠 হোম</a><a href="/about">🕌 আমাদের সম্পর্কে</a><a href="/activities">🎓 কার্যক্রম</a>
          <a href="/projects">🎯 প্রকল্প</a><a href="/publications">📚 দাওয়াহ প্রকাশনা</a><a href="/news">📰 খবর</a>
          <a href="/gallery">🖼️ গ্যালারি</a><a href="/contact">✉️ যোগাযোগ</a><a href="/account">👤 লগইন / অ্যাকাউন্ট</a>
        </nav>
      </div>
      <nav className="bottomBar" aria-label="নিচের নেভিগেশন">
        <button type="button" className="bbBtn" id="bbMenu" onClick={() => (window as any).toggleBottomSheet?.()} aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="bottomSheet">
          <span className="bbIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg></span>
          <span className="bbLbl">মেনু</span>
        </button>
        <a className="bbBtn bbMid" id="bbHistory" href="/history" aria-label="আমার পড়া বইয়ের হিস্টোরি">
          <span className="bbIco bbMidIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 12a8.5 8.5 0 1 1 2.5 6" /><path d="M3.5 12H7M3.5 12l2.2-3.4" /><path d="M12 8v4.2l3 1.8" /></svg></span>
          <span className="bbLbl">হিস্টোরি</span>
        </a>
        <a className="bbBtn" id="bbUser" href="/account" aria-label="ইউজার অ্যাকাউন্ট">
          <span className="bbIco" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5" /></svg></span>
          <span className="bbLbl" id="bbUserLbl">ইউজার</span>
        </a>
      </nav>
    </>
  );
}
