"use client";
/* Header / footer / marquee / bottom bar — same markup & classes as the approved design */
export function TopBar() {
  const items = (
    <>
      <span>📍 কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০</span>
      <span>🕌 অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</span>
      <span>📞 মোবাইল: <a href="tel:+8801744976077">০১৭৪৪-৯৭৬০৭৭</a>; <a href="tel:+8801944976077">০১৯৪৪-৯৭৬০৭৭</a></span>
      <span>🎥 দারুল হাদীছ মিডিয়া: <a href="tel:+8801730905928">০১৭৩০-৯০৫৯২৮</a></span>
      <span>🔹 সত্য প্রকাশে ও প্রতিষ্ঠায় সর্বদা অবিচল থাকুন</span>
      <span>🤲 শীতবস্ত্র বিতরণ কর্মসূচি-২০২৬ চলমান — আসুন শীতার্তদের পাশে দাঁড়াই</span>
      <span>📚 বিনামূল্যে বই বিতরণ চলছে</span>
      <span>💚 মাসে মাত্র ১০০ টাকায় মাসিক দাতা হোন</span>
      <span><a href="/admin">অ্যাডমিন লগইন</a></span>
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
  return (
    <>
      <header>
        <div className="wrap nav">
          <a className="logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logoImg" src="/img/logo-192.webp" alt="দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশের লোগো" width={58} height={58} />
            <span className="logoText"><b><span>দারুল হাদীছ</span><span>ইসলামিক ফাউন্ডেশন</span></b></span>
          </a>
          <button className="burger" id="burgerBtn" onClick={() => (window as any).toggleMenu?.()} aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="menu">
            <span className="lines"><i /><i /><i /></span>
          </button>
          <nav className="menu" id="menu">
            <a href="/">হোম</a><a href="/about">আমাদের সম্পর্কে</a><a href="/activities">কার্যক্রম</a>
            <a href="/projects">প্রকল্প</a><a href="/publications">প্রকাশনা</a><a href="/news">খবর</a>
            <a href="/gallery">গ্যালারি</a><a href="/contact">যোগাযোগ</a>
            <a className="btn gold" style={{ padding: "10px 18px" }} href="/donate">অনুদান করুন</a>
          </nav>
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
        <div className="wrap">
          <div className="footGrid">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="footLogo" src="/img/logo-192.webp" alt="DHIFB লোগো" loading="lazy" width={92} height={92} />
              <h3 id="footName">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</h3>
              <p id="footAbout">অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।</p>
              <div className="socialRow">
                <a href="https://www.facebook.com/dhifb" target="_blank" rel="noopener">📘 Facebook</a>
                <a href="https://www.instagram.com/darulhadeethtv" target="_blank" rel="noopener">📸 Instagram</a>
                <a href="https://wa.me/8801744976077" target="_blank" rel="noopener">💬 WhatsApp</a>
              </div>
            </div>
            <div>
              <h3>দ্রুত লিংক</h3>
              <div className="footLinks">
                <a href="/about">আমাদের সম্পর্কে</a><a href="/goals">লক্ষ্য ও উদ্দেশ্য</a><a href="/departments">সেবা সমূহ</a><a href="/activities">কার্যক্রম</a><a href="/committee">কমিটি</a>
                <a href="/projects">প্রকল্প</a><a href="/publications">প্রকাশনা</a><a href="/news">খবর</a>
                <a href="/gallery">গ্যালারি</a><a href="/volunteer">স্বেচ্ছাসেবী হোন</a><a href="/faq">সাধারণ প্রশ্ন</a>
              </div>
            </div>
            <div>
              <h3>অনুদান পাঠান</h3>
              <div id="footPay" />
              <p style={{ fontSize: 14 }}>টাকা পাঠিয়ে স্ক্রিনশটসহ WhatsApp-এ জানান।</p>
            </div>
            <div>
              <h3>যোগাযোগ</h3>
              <p id="footContact">📍 কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০<br />📞 মোবাইল: ০১৭৪৪-৯৭৬০৭৭; ০১৯৪৪-৯৭৬০৭৭<br />🎥 দারুল হাদীছ মিডিয়া: ০১৭৩০-৯০৫৯২৮</p>
              <div className="footLinks">
                <a href="/contact">যোগাযোগ করুন</a><a href="/donate">অনুদান করুন</a><a href="/monthly-donor">মাসিক দাতা হোন</a>
                <a href="/privacy">গোপনীয়তা নীতি</a><a href="/terms">শর্তাবলি</a><a href="/admin">অ্যাডমিন লগইন</a>
              </div>
            </div>
          </div>
        </div>
        <div className="footBottom">
          <div className="wrap">© ২০২৬ <span id="footName2">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</span>। সর্বস্বত্ব সংরক্ষিত।<br />
            <small>🕌 অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</small>
          </div>
        </div>
      </footer>
      <nav className="bottomBar">
        <a href="tel:+8801744976077">📞 কল করুন</a>
        <a href="https://wa.me/8801744976077" target="_blank" rel="noopener">💬 WhatsApp</a>
        <a href="/donate">🤲 অনুদান করুন</a>
      </nav>
    </>
  );
}
