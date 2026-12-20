#!/usr/bin/env python3
"""DHIFB update: gorgeous header/hamburger/buttons, mobile 2-col cards,
4:3 card covers, gorgeous footer + page titles, smooth reveal,
admin-editable demo/settings values. Idempotent via marker."""
import pathlib, re, sys
ROOT = pathlib.Path('/home/hatch/workspace/dhifb-project')
p = ROOT / 'worker.js'
s = p.read_text(encoding='utf-8')
MARK = '/* dhifb-header-v2 */'
if MARK in s:
    print('already patched'); sys.exit(0)

def rep(old, new, required=True):
    global s
    if old not in s:
        if required: raise SystemExit('NOT FOUND: ' + old[:120])
        print('skip:', old[:80]); return
    s = s.replace(old, new, 1)

CSS = MARK + r'''
html{scroll-padding-top:104px}
body{animation:pageIn .45s ease both}
@keyframes pageIn{from{opacity:0}to{opacity:1}}
/* ===== gorgeous header ===== */
header{z-index:60;background:linear-gradient(115deg,rgba(255,251,235,.97),rgba(236,253,245,.94) 55%,rgba(254,243,199,.95));backdrop-filter:blur(14px) saturate(1.25);-webkit-backdrop-filter:blur(14px) saturate(1.25);border-bottom:0;box-shadow:0 10px 34px rgba(4,63,46,.16)}
header:after{content:"";display:block;height:3px;background:linear-gradient(90deg,#065F46,#C9A227 45%,#f5d67b 55%,#065F46);background-size:200% 100%;animation:goldLine 7s linear infinite}
@keyframes goldLine{to{background-position:-200% 0}}
.nav{padding:14px 0;gap:12px}
.logo{gap:13px;padding:4px 6px 4px 2px;border-radius:18px;transition:.3s}
.logo:hover{background:rgba(209,250,229,.55)}
.logoImg{width:62px;height:62px;flex:0 0 62px;border:3px solid #C9A227;box-shadow:0 8px 22px rgba(6,95,70,.32),0 0 0 4px rgba(201,162,39,.18);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.logo:hover .logoImg{transform:rotate(-6deg) scale(1.06)}
.logo b{font-size:20px;background:linear-gradient(92deg,#043f2e,#065F46 55%,#92700c);-webkit-background-clip:text;background-clip:text;color:transparent;white-space:nowrap}
.logo small{letter-spacing:.2px;white-space:nowrap}
.menu a{border-radius:999px;transition:.28s;white-space:nowrap}
.menu a:hover,.menu a.on{background:linear-gradient(135deg,#065F46,#0a7a5c);color:#fff;box-shadow:0 8px 20px rgba(6,95,70,.3);transform:translateY(-1px)}
/* ===== gorgeous hamburger ===== */
.burger{padding:0;position:relative;width:54px;height:54px;flex:0 0 54px;margin-left:auto;border:2px solid rgba(245,214,123,.9);border-radius:17px;background:linear-gradient(145deg,#0a7a5c,#043f2e 70%);box-shadow:0 12px 26px rgba(4,63,46,.38),inset 0 1px 0 rgba(255,255,255,.35);cursor:pointer;display:none;place-items:center;overflow:hidden;transition:transform .25s,box-shadow .25s;-webkit-tap-highlight-color:transparent}
.burger:before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);transition:transform .6s ease}
.burger:hover:before,.burger:active:before{transform:translateX(120%)}
.burger:active{transform:scale(.93)}
.burger .lines{position:relative;width:26px;height:20px;display:block}
.burger .lines i{position:absolute;left:0;width:100%;height:3.5px;border-radius:99px;background:linear-gradient(90deg,#fff,#f5d67b);box-shadow:0 2px 6px rgba(0,0,0,.35);transition:all .42s cubic-bezier(.68,-.55,.27,1.55)}
.burger .lines i:nth-child(1){top:0}
.burger .lines i:nth-child(2){top:8px;width:72%;left:28%}
.burger .lines i:nth-child(3){top:16px}
.burger.open{background:linear-gradient(145deg,#92700c,#5c4705 75%);box-shadow:0 12px 28px rgba(146,112,12,.45),inset 0 1px 0 rgba(255,255,255,.4)}
.burger.open .lines i:nth-child(1){top:8px;transform:rotate(45deg)}
.burger.open .lines i:nth-child(2){opacity:0;transform:translateX(14px) scaleX(.2)}
.burger.open .lines i:nth-child(3){top:8px;transform:rotate(-45deg)}
#menuBackdrop{position:fixed;inset:0;background:rgba(3,46,33,.5);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .35s;z-index:48}
body.menuOpen #menuBackdrop{opacity:1;pointer-events:auto}
body.menuOpen{overflow:hidden}
/* ===== buttons: always single line ===== */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;line-height:1.3;min-height:47px;vertical-align:middle}
.copy{white-space:nowrap;line-height:1.3}
.bottomBar a{white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:5px}
.btnPair{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.btnPair.center{justify-content:center}
.card .btn{max-width:100%}
/* ===== card covers: full width, exactly 4:3 ===== */
.cardImg{width:calc(100% + 48px);margin:-24px -24px 16px;aspect-ratio:4/3;height:auto;object-fit:cover;object-position:center 32%;display:block}
.card .bookImg{width:calc(100% + 48px);max-width:none;margin:-24px -24px 16px;aspect-ratio:4/3;height:auto;object-fit:cover;object-position:center 26%;border-radius:18px 18px 0 0;border:0;box-shadow:none}
.tile{aspect-ratio:4/3;min-height:0}
.tile img{object-fit:cover;object-position:center 32%}
.committeeCard{text-align:center}
.committeeCard .cardImg{object-position:center 22%}
.committeeCard .avatarFallback{width:88px;height:88px;margin:8px auto 12px;border-radius:50%;display:grid;place-items:center;font-size:44px;background:linear-gradient(145deg,#d1fae5,#fef3c7);border:3px solid #C9A227;box-shadow:0 10px 22px rgba(6,95,70,.2)}
/* ===== gorgeous page title sections ===== */
.pageHero{padding:58px 0 64px;background:linear-gradient(125deg,#032e21,#065F46 52%,#92700c 135%);background-size:210% 210%;animation:heroGrad 16s ease-in-out infinite;position:relative;overflow:hidden;text-align:center}
.pageHero:before{content:"";position:absolute;inset:0;opacity:.17;background-image:radial-gradient(circle at center,transparent 9px,rgba(245,214,123,.95) 10px,transparent 11px),radial-gradient(circle at center,transparent 9px,rgba(255,255,255,.85) 10px,transparent 11px);background-size:54px 54px;background-position:0 0,27px 27px;animation:patternFloat 30s linear infinite;pointer-events:none}
.pageHero:after{content:"🕌";position:absolute;right:2%;bottom:-26px;font-size:150px;opacity:.13;filter:grayscale(.2);pointer-events:none;animation:heroFloat 7s ease-in-out infinite}
.pageHero .wrap{position:relative;z-index:1}
.pageHero .crumb{display:inline-flex;gap:8px;align-items:center;background:rgba(255,255,255,.13);border:1px solid rgba(245,214,123,.55);color:#fef3c7;padding:6px 16px;border-radius:999px;font-weight:700;font-size:14px;backdrop-filter:blur(6px);animation:fadeDown .8s ease both;white-space:nowrap;max-width:100%}
.pageHero h1{font-size:clamp(32px,6vw,54px);margin:16px 0 8px;background:linear-gradient(100deg,#fff 18%,#f5d67b 42%,#fff7d6 52%,#f5d67b 62%,#fff 84%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 14px rgba(0,0,0,.35));animation:shimmer 6s linear infinite,fadeUp .9s .1s ease both;overflow-wrap:break-word}
.pageHero p{color:#ecfdf5;font-size:clamp(16px,2.4vw,20px);max-width:760px;margin:8px auto 0;animation:fadeUp .9s .3s ease both}
.pageHero .archLine{width:130px;height:5px;margin:20px auto 0;border-radius:99px;background:linear-gradient(90deg,transparent,#f5d67b,transparent);animation:fadeUp .9s .45s ease both}
/* ===== reveal on scroll (JS-gated, never hidden without JS) ===== */
html.js-anim .reveal{animation:none;opacity:0;transform:translateY(24px);transition:opacity .7s ease,transform .7s cubic-bezier(.22,1,.36,1)}
html.js-anim .reveal.in{opacity:1;transform:none}
html.js-anim .hero .reveal{opacity:1;transform:none;transition:none}
.card{transition:transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s}
.tile{transition:transform .35s,box-shadow .35s}
.tile:hover{transform:translateY(-5px);box-shadow:0 20px 40px rgba(4,63,46,.28)}
.tile img{transition:transform .6s ease}
.tile:hover img{transform:scale(1.07)}
.cardImg,.card .bookImg{transition:transform .6s ease}
.card:hover .cardImg,.card:hover .bookImg{transform:scale(1.035)}
/* ===== gorgeous footer ===== */
footer{position:relative;background:linear-gradient(160deg,#032e21,#043f2e 55%,#052e16);padding:64px 0 0;overflow:hidden}
footer:before{content:"";position:absolute;inset:0;opacity:.1;background-image:radial-gradient(circle at center,transparent 9px,rgba(245,214,123,.9) 10px,transparent 11px);background-size:54px 54px;pointer-events:none}
footer .wrap{position:relative;z-index:1}
.footGrid{display:grid;grid-template-columns:1.35fr .8fr 1fr 1fr;gap:34px}
.footLogo{width:96px;height:96px;border:3px solid #C9A227;box-shadow:0 14px 34px rgba(0,0,0,.4),0 0 0 5px rgba(201,162,39,.16)}
footer h3{position:relative;padding-bottom:10px;margin-top:4px}
footer h3:after{content:"";position:absolute;left:0;bottom:0;width:46px;height:3px;border-radius:99px;background:linear-gradient(90deg,#C9A227,transparent)}
.footLinks a{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;transition:.25s;white-space:nowrap}
.footLinks a:before{content:"›";color:#f5d67b;font-weight:900}
.footLinks a:hover{background:rgba(255,255,255,.09);transform:translateX(4px);color:#f5d67b}
.footPay{display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(255,255,255,.07);border:1px dashed rgba(245,214,123,.55);border-radius:13px;padding:10px 12px;margin:9px 0}
.footPay small{display:block;color:#a7f3d0}
.footPay b{color:#fff;white-space:nowrap}
.footPay .copy{padding:7px 13px;font-size:13.5px;background:linear-gradient(135deg,#e3b93c,#C9A227);color:#3a2c00}
.socialRow{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.socialRow a{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,.1);border:1px solid rgba(245,214,123,.45);padding:9px 16px;border-radius:999px;font-weight:700;transition:.28s;white-space:nowrap}
.socialRow a:hover{background:linear-gradient(135deg,#065F46,#0a7a5c);transform:translateY(-2px);color:#f5d67b}
.footBottom{margin-top:44px;border-top:1px solid rgba(245,214,123,.3);background:rgba(0,0,0,.28);padding:18px 0 96px;text-align:center;color:#d1fae5}
/* admin settings */
.setGroup{background:#fff;border:1px solid #e7dfc8;border-top:4px solid #C9A227;border-radius:18px;padding:22px;margin:0 0 20px;box-shadow:0 10px 28px rgba(31,41,55,.06)}
.setGroup h4{margin:0 0 6px;color:#065F46;font-size:19px}
.setHint{color:#6b7280;font-size:14px;margin:0 0 10px}
label .badge{margin-left:6px;vertical-align:middle}
/* ===== mobile menu + 2-column cards ===== */
@media(max-width:900px){
 .burger{display:grid}
 .menu{display:flex;position:absolute;top:calc(100% + 10px);left:12px;right:12px;flex-direction:column;align-items:stretch;gap:6px;padding:16px;background:linear-gradient(165deg,rgba(255,251,235,.98),rgba(236,253,245,.97));backdrop-filter:blur(16px);border:1.5px solid rgba(201,162,39,.65);border-radius:22px;box-shadow:0 30px 60px rgba(3,46,33,.35);opacity:0;visibility:hidden;transform:translateY(-14px) scale(.98);transform-origin:top center;transition:opacity .35s ease,transform .38s cubic-bezier(.22,1,.36,1),visibility .35s;z-index:55}
 .menu.open{opacity:1;visibility:visible;transform:none}
 .menu a{display:flex;align-items:center;gap:12px;padding:13px 15px;border-radius:14px;font-size:16.5px;background:rgba(255,255,255,.65);border:1px solid rgba(231,223,200,.9)}
 .menu a:before{content:"✦";display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border-radius:11px;background:linear-gradient(145deg,#d1fae5,#fef3c7);color:#065F46;font-size:16px;box-shadow:inset 0 0 0 1px rgba(201,162,39,.5)}
 .menu a:nth-child(1):before{content:"🏠"}.menu a:nth-child(2):before{content:"🕌"}.menu a:nth-child(3):before{content:"🎓"}.menu a:nth-child(4):before{content:"🎯"}.menu a:nth-child(5):before{content:"📚"}.menu a:nth-child(6):before{content:"📰"}.menu a:nth-child(7):before{content:"🖼️"}.menu a:nth-child(8):before{content:"✉️"}
 .menu a.btn{justify-content:center;margin-top:8px;padding:15px;font-size:17px}
 .menu a.btn:before{display:none}
 .menu.open a{animation:menuIn .45s cubic-bezier(.22,1,.36,1) both}
 .menu.open a:nth-child(2){animation-delay:.04s}.menu.open a:nth-child(3){animation-delay:.08s}.menu.open a:nth-child(4){animation-delay:.12s}.menu.open a:nth-child(5){animation-delay:.16s}.menu.open a:nth-child(6){animation-delay:.2s}.menu.open a:nth-child(7){animation-delay:.24s}.menu.open a:nth-child(8){animation-delay:.28s}.menu.open a:nth-child(9){animation-delay:.32s}
 @keyframes menuIn{from{opacity:0;transform:translateX(-16px)}to{opacity:1;transform:none}}
 .footGrid{grid-template-columns:1fr 1fr;gap:26px 20px}
 .footGrid>div:first-child{grid-column:1/-1;text-align:center}
 .footGrid>div:first-child .footLogo{margin:0 auto 12px}
 .footGrid>div:first-child h3:after{left:50%;transform:translateX(-50%)}
 .socialRow{justify-content:center}
}
@media(max-width:768px){
 .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
 .card{padding:15px 13px;border-radius:16px}
 .cardImg,.card .bookImg{width:calc(100% + 26px);margin:-15px -13px 12px;border-radius:16px 16px 0 0}
 .card h3{font-size:16.5px;line-height:1.4}
 .card p{font-size:13.8px;line-height:1.6}
 .card .icon{font-size:30px}
 .badge{font-size:11px;padding:2px 8px}
 .card .btn{width:100%;padding:10px 6px;font-size:13.8px;min-height:43px}
 .stat{padding:8px 4px}.stat b{font-size:29px}
 .tileCap{padding:34px 13px 13px}
 .tileCap h3{font-size:16px}
 .tileCap p{font-size:13px}
 .committeeCard .faceImg{width:86px;height:86px}
 .heroBtns{flex-direction:column;align-items:stretch;max-width:340px;margin-left:auto;margin-right:auto}
 .heroBtns .btn{width:100%;flex:none;padding:14px 16px;font-size:16px}
 .btnPair{flex-direction:column;align-items:stretch}
 .btnPair .btn{width:100%}
 .btnPair.center{align-items:center}
 .btnPair.center .btn{max-width:340px}
 .bottomBar a{font-size:13.5px;padding:13px 2px}
 .pageHero{padding:44px 0 50px}
 .pageHero:after{font-size:104px;bottom:-18px}
}
@media(max-width:560px){
 .nav{padding:12px 0}
 .logoImg{width:54px;height:54px;flex-basis:54px}
 .logo b{font-size:15.5px}
 .logo small{font-size:11.5px}
 .burger{width:50px;height:50px;flex-basis:50px;border-radius:15px}
 .btn{padding:11px 16px;font-size:15px}
 .card .btn{padding:10px 4px;font-size:13.2px}
 .footGrid{gap:24px 16px}
 .footPay{flex-direction:column;align-items:stretch;text-align:center}
 .footPay .copy{width:100%}
}
@media(max-width:380px){
 .logo small{display:none}
 .logo b{font-size:14.5px}
 .logo{gap:9px}
 .logoImg{width:50px;height:50px;flex-basis:50px}
 .burger{width:48px;height:48px;flex-basis:48px}
 .grid{gap:11px}
 .card{padding:13px 11px}
 .cardImg,.card .bookImg{width:calc(100% + 22px);margin:-13px -11px 11px}
 .card h3{font-size:15.5px}
 .card p{font-size:13.2px}
 .bottomBar a{font-size:12.8px;gap:3px}
}
@media(prefers-reduced-motion:reduce){
 html{scroll-behavior:auto}
 body,header:after,.pageHero,.pageHero:before,.pageHero:after,.pageHero h1,.pageHero p,.pageHero .crumb,.menu.open a{animation:none!important}
 html.js-anim .reveal{opacity:1;transform:none;transition:none}
 .burger .lines i,.menu,.btn,.card,.tile{transition:none}
}
'''

# 1) CSS injection
rep('</style>', CSS + '\n</style>')

# 2) Hamburger HTML + backdrop
rep('''<button class="burger" onclick="document.getElementById('menu').classList.toggle('open')" aria-label="মেনু">☰</button>''',
    '''<button class="burger" id="burgerBtn" onclick="toggleMenu()" aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="menu"><span class="lines"><i></i><i></i><i></i></span></button>''')
rep('</nav></div></header>', '</nav></div></header><div id="menuBackdrop" onclick="closeMenu()"></div>')

# 3) Footer rewrite
start = s.find('<footer>')
end = s.find('</footer>') + len('</footer>')
assert start > 0 and end > start, 'footer not found'
FOOTER = '''<footer><div class="wrap"><div class="footGrid">
<div><img class="footLogo" src="/img/logo-192.webp" alt="DHIFB লোগো" loading="lazy" width="92" height="92"><h3 id="footName">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</h3><p id="footAbout">অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।</p><p><span class="badge">ডেমো তথ্য</span> কিছু তথ্য ডেমো — আসল তথ্য পেলে আপডেট করা হবে।</p><div class="socialRow"><a href="https://www.facebook.com/dhifb" target="_blank" rel="noopener">📘 Facebook</a><a href="https://www.instagram.com/darulhadeethtv" target="_blank" rel="noopener">📸 Instagram</a><a href="https://wa.me/8801744976077" target="_blank" rel="noopener">💬 WhatsApp</a></div></div>
<div><h3>দ্রুত লিংক</h3><div class="footLinks"><a href="/about">আমাদের সম্পর্কে</a><a href="/goals">লক্ষ্য ও উদ্দেশ্য</a><a href="/committee">কমিটি</a><a href="/projects">প্রকল্প</a><a href="/publications">প্রকাশনা</a><a href="/news">খবর</a><a href="/gallery">গ্যালারি</a><a href="/volunteer">স্বেচ্ছাসেবী হোন</a><a href="/faq">সাধারণ প্রশ্ন</a></div></div>
<div><h3>অনুদান পাঠান</h3><div id="footPay"></div><p style="font-size:14px">টাকা পাঠিয়ে স্ক্রিনশটসহ WhatsApp-এ জানান।</p></div>
<div><h3>যোগাযোগ</h3><p id="footContact">📍 কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর<br>📞 মোবাইল / WhatsApp: 01744-976077</p><div class="footLinks"><a href="/contact">যোগাযোগ করুন</a><a href="/donate">অনুদান করুন</a><a href="/monthly-donor">মাসিক দাতা হোন</a><a href="/privacy">গোপনীয়তা নীতি</a><a href="/terms">শর্তাবলি</a><a href="/admin">অ্যাডমিন লগইন</a></div></div>
</div></div><div class="footBottom"><div class="wrap">© ২০২৬ <span id="footName2">দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</span>। সর্বস্বত্ব সংরক্ষিত।<br><small>🕌 অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</small></div></div></footer>'''
s = s[:start] + FOOTER + s[end:]

# 4) JS helpers: settings, menu, reveal — inject after esc/bn helpers
rep("function bn(n){return Number(n||0).toLocaleString('bn-BD')}",
    "function bn(n){return Number(n||0).toLocaleString('bn-BD')}\n"
    "function S(k,fb){var v=D&&D.settings?D.settings[k]:null;return (v==null||v==='')?(fb||''):v}\n"
    "function demoBadge(v){return String(v||'').indexOf('ডেমো')>=0?' <span class=\"badge\">ডেমো</span>':''}\n"
    "function cleanDemo(v){return String(v||'').replace(/\\s*\\[ডেমো[^\\]]*\\]/g,'').trim()}\n"
    "window.toggleMenu=function(){var m=document.getElementById('menu'),b=document.getElementById('burgerBtn');var open=m.classList.toggle('open');b.classList.toggle('open',open);b.setAttribute('aria-expanded',open?'true':'false');b.setAttribute('aria-label',open?'মেনু বন্ধ করুন':'মেনু খুলুন');document.body.classList.toggle('menuOpen',open)};\n"
    "window.closeMenu=function(){var m=document.getElementById('menu'),b=document.getElementById('burgerBtn');m.classList.remove('open');b.classList.remove('open');b.setAttribute('aria-expanded','false');document.body.classList.remove('menuOpen')};\n"
    "document.documentElement.classList.add('js-anim');\n"
    "var revealIO=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');revealIO.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -30px 0px'}):null;\n"
    "function observeReveals(){document.querySelectorAll('.reveal:not(.in)').forEach(function(el){if(revealIO)revealIO.observe(el);else el.classList.add('in')})}\n"
    "function applySettings(){if(!D||!D.settings)return;var set=function(id,html){var el=document.getElementById(id);if(el)el.innerHTML=html};\n"
    " set('footName',esc(S('site_name','দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ')));set('footName2',esc(S('site_name','দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ')));\n"
    " set('footAbout',esc(cleanDemo(S('footer_about','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।')))+demoBadge(S('footer_about','')));\n"
    " set('footContact','📍 '+esc(cleanDemo(S('address','কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর')))+'<br>📞 মোবাইল / WhatsApp: '+esc(cleanDemo(S('mobile','01744-976077')))+'<br>✉️ '+esc(cleanDemo(S('email','')))+demoBadge(S('email',''))+'<br>🕘 '+esc(cleanDemo(S('office_time','')))+demoBadge(S('office_time','')));\n"
    " var pay=[['বিকাশ',S('bkash','01730-590728')],['রকেট',S('rocket','01748-304274+1')],['নগদ',S('nagad','01744-976077 [ডেমো]')]];\n"
    " set('footPay',pay.map(function(x){var num=cleanDemo(x[1]);return '<div class=\"footPay\"><div><small>'+x[0]+'</small><b>'+esc(num)+'</b>'+demoBadge(x[1])+'</div><button class=\"copy\" onclick=\"copyNum(this,\\''+num.replace(/[^0-9+]/g,'')+'\\')\">Copy</button></div>'}).join(''))}\n")

# close menu on navigation via existing click handler
rep("document.getElementById('menu').classList.remove('open')", "closeMenu()")

# 5) Gorgeous page title head()
rep("""function head(t,sub){return '<div class="pageHero"><div class="wrap reveal"><span class="kicker" style="color:#f5d67b">DHIFB</span><h1>'+t+'</h1><p>'+(sub||'')+'</p></div></div>'}""",
    """function head(t,sub){return '<div class="pageHero"><div class="wrap"><span class="crumb">🏠 হোম &nbsp;›&nbsp; '+t+'</span><h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'<div class="archLine"></div></div></div>'}""")

# 6) Work-area + department cards get cover images (4:3)
rep("AREAS.map(function(a){return '<div class=\"card reveal\"><div class=\"icon\">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'})",
    "AREAS.map(function(a,i){return '<div class=\"card reveal\"><img class=\"cardImg\" src=\"'+['/img/alfalah.webp','/img/conference.webp','/img/tinoti.webp','/img/winter.webp','/img/director.webp','/img/viral.webp'][i%6]+'\" alt=\"'+a[1]+'\" loading=\"lazy\"><div class=\"icon\">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'})")
rep("AREAS.map(function(a){return '<div class=\"card\"><div class=\"icon\">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'})",
    "AREAS.map(function(a,i){return '<div class=\"card reveal\"><img class=\"cardImg\" src=\"'+['/img/alfalah.webp','/img/conference.webp','/img/tinoti.webp','/img/winter.webp','/img/director.webp','/img/viral.webp'][i%6]+'\" alt=\"'+a[1]+'\" loading=\"lazy\"><div class=\"icon\">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'})", required=False)
# departments inline array map
s = s.replace("].map(function(a){return '<div class=\"card\"><div class=\"icon\">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'})",
    "].map(function(a,i){return '<div class=\"card reveal\"><img class=\"cardImg\" src=\"'+['/img/alfalah.webp','/img/conference.webp','/img/tinoti-cover.webp','/img/tinoti.webp','/img/winter.webp','/img/viral.webp','/img/donate-office.webp','/img/logo.webp'][i%8]+'\" alt=\"'+a[1]+'\" loading=\"lazy\"><div class=\"icon\">'+a[0]+'</div><h3>'+a[1]+'</h3><p>'+a[2]+'</p></div>'})", 1)

# 7) Committee cards: class + 4:3 cover photo
rep("""return '<div class="card" style="text-align:center">'+(c.photo?'<img class="faceImg" style="width:110px;height:110px" src="'+esc(c.photo)+'" alt="'+esc(c.name)+'" loading="lazy">':'<div style="font-size:52px">👤</div>')""",
    """return '<div class="card committeeCard reveal">'+(c.photo?'<img class="cardImg" src="'+esc(c.photo)+'" alt="'+esc(c.name)+'" loading="lazy">':'<div class="avatarFallback">👤</div>')""")

# 8) Stats from settings
rep("""[['৫,০০০+','বিনামূল্যে বিতরণকৃত বই'],['২,৫০০+','উপকারভোগী মানুষ'],['৫০০+','শীতবস্ত্র পাওয়া পরিবার'],['১,০০০+','শিক্ষার্থী ও কুইজ অংশগ্রহণকারী'],['২৫','স্বেচ্ছাসেবী'],['১০,০০০+','অনলাইন অনুসারী']]""",
    """[[S('stat_books','৫,০০০+ [ডেমো]'),'বিনামূল্যে বিতরণকৃত বই'],[S('stat_people','২,৫০০+ [ডেমো]'),'উপকারভোগী মানুষ'],[S('stat_winter','৫০০+ [ডেমো]'),'শীতবস্ত্র পাওয়া পরিবার'],[S('stat_students','১,০০০+ [ডেমো]'),'শিক্ষার্থী ও কুইজ অংশগ্রহণকারী'],[S('stat_volunteers','২৫ [ডেমো]'),'স্বেচ্ছাসেবী'],[S('stat_followers','১০,০০০+ [ডেমো]'),'অনলাইন অনুসারী']]""")
rep("""return '<div class="stat"><b>'+s[0]+'</b>'+s[1]+' [ডেমো]</div>'""",
    """return '<div class="stat reveal"><b>'+esc(cleanDemo(s[0]))+'</b>'+s[1]+demoBadge(s[0])+'</div>'""")

# 9) Hero + director text from settings
rep("<h1>অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে</h1>",
    "<h1>'+esc(cleanDemo(S('hero_title','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে')))+'</h1>")
rep("পবিত্র কুরআন ও সহীস হাদীসের আলোকে", "পবিত্র কুরআন ও সহীহ হাদীসের আলোকে", required=False)

# 10) About table from settings
rep("<td>কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর</td>", "<td>'+esc(cleanDemo(S('address','কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর')))+'</td>")
rep("<td>01744-976077</td>", "<td>'+esc(cleanDemo(S('mobile','01744-976077')))+'</td>")
rep("<td>২০২২ <span class=\"badge\">ডেমো</span></td>", "<td>'+esc(cleanDemo(S('founded','২০২২ [ডেমো]')))+demoBadge(S('founded','২০২২ [ডেমো]'))+'</td>")
rep("<td>DINAJPUR-0000/2022 <span class=\"badge\">ডেমো — আসল নম্বর বসাতে হবে</span></td>",
    "<td>'+esc(cleanDemo(S('registration','DINAJPUR-0000/2022 [ডেমো]')))+demoBadge(S('registration','[ডেমো]'))+'</td>")
rep("<td>শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা <span class=\"badge\">ডেমো</span></td>",
    "<td>'+esc(cleanDemo(S('office_time','শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা [ডেমো]')))+demoBadge(S('office_time','[ডেমো]'))+'</td>")

# 11) Donate numbers + bank from settings
rep("payRow('বিকাশ (পার্সোনাল)','01730-590728','')+payRow('রকেট (পার্সোনাল)','01748-304274+1','')+payRow('নগদ (পার্সোনাল)','01744-976077','ডেমো — আসল নম্বর বসাতে হবে')",
    "payRow('বিকাশ (পার্সোনাল)',cleanDemo(S('bkash','01730-590728')),S('bkash','').indexOf('ডেমো')>=0?'ডেমো':'')+payRow('রকেট (পার্সোনাল)',cleanDemo(S('rocket','01748-304274+1')),S('rocket','').indexOf('ডেমো')>=0?'ডেমো':'')+payRow('নগদ (পার্সোনাল)',cleanDemo(S('nagad','01744-976077 [ডেমো]')),S('nagad','[ডেমো]').indexOf('ডেমো')>=0?'ডেমো — আসল নম্বর বসাতে হবে':'')")
rep("""'<p><b>ব্যাংক:</b> ইসলামী ব্যাংক বাংলাদেশ, বিরল শাখা <span class="badge">ডেমো</span><br>অ্যাকাউন্ট: 2050-XXXX-XXXX-XXXX <span class="badge">ডেমো — আসল নম্বর ছাড়া পাঠাবেন না</span></p>'""",
    """'<p><b>ব্যাংক:</b> '+esc(cleanDemo(S('bank','ইসলামী ব্যাংক বাংলাদেশ, বিরল শাখা — অ্যাকাউন্ট: 2050-XXXX-XXXX-XXXX [ডেমো]')))+demoBadge(S('bank','[ডেমো]'))+(S('bank','[ডেমো]').indexOf('ডেমো')>=0?' <span class="badge">আসল নম্বর ছাড়া পাঠাবেন না</span>':'')+'</p>'""")
rep("স্ক্রিনশটসহ WhatsApp-এ জানান: 01744-976077", "স্ক্রিনশটসহ WhatsApp-এ জানান: '+esc(cleanDemo(S('mobile','01744-976077')))+'")

# 12) Contact info from settings
rep("📍 কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর<br>📞 মোবাইল / WhatsApp: <a href=\"tel:+8801744976077\"><b>01744-976077</b></a><br>✉️ ইমেইল: info@darulhadeethbd.com <span class=\"badge\">ডেমো</span><br>🕘 অফিস সময়: শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা <span class=\"badge\">ডেমো</span>",
    "📍 '+esc(cleanDemo(S('address','কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর')))+'<br>📞 মোবাইল / WhatsApp: <b>'+esc(cleanDemo(S('mobile','01744-976077')))+'</b><br>✉️ ইমেইল: '+esc(cleanDemo(S('email','info@darulhadeethbd.com [ডেমো]')))+demoBadge(S('email','[ডেমো]'))+'<br>🕘 অফিস সময়: '+esc(cleanDemo(S('office_time','শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা [ডেমো]')))+demoBadge(S('office_time','[ডেমো]'))+'", required=False)

# 13) Paired buttons wrapper (about goals/committee, CTA, admin save/clear)
s = s.replace('<p style="margin-top:20px"><a class="btn" href="/goals">', '<p class="btnPair" style="margin-top:20px"><a class="btn" href="/goals">')
s = s.replace("এখনই অনুদান করুন</a> <a class=\"btn ghost\" href=\"/monthly-donor\">", "এখনই অনুদান করুন</a><a class=\"btn ghost\" href=\"/monthly-donor\">")
# wrap CTA pair: find cta buttons container pattern generically
s = re.sub(r"(<p[^>]*>)(\s*<a class=\"btn\" href=\"/donate\">এখনই অনুদান করুন</a>)", r'<p class="btnPair center">\2', s, count=1)
s = s.replace("'</button> <button type=\"button\" class=\"btn ghost\"", "'</button><button type=\"button\" class=\"btn ghost\"")

# 14) Admin settings screen: Bengali grouped fields incl. new demo keys
old_settings = """if(tab==='settings'){main.innerHTML='<form class="form" onsubmit="return saveSettings(event)"><h3>ওয়েবসাইট সেটিংস</h3><div class="msg" id="smsg"></div>'+adminRows.map(function(r){return '<label>'+esc(r.key)+'</label><input name="'+esc(r.key)+'" value="'+esc(r.value)+'">'}).join('')+'<p><button class="btn">সংরক্ষণ করুন</button></p></form>';return}"""
new_settings = """if(tab==='settings'){var vals={};adminRows.forEach(function(r){vals[r.key]=r.value});
  var FIELDS=[['প্রতিষ্ঠানের তথ্য','নাম, ঠিকানা ও যোগাযোগ',[['site_name','প্রতিষ্ঠানের নাম'],['site_name_en','ইংরেজি নাম'],['slogan','স্লোগান'],['address','ঠিকানা'],['mobile','মোবাইল / WhatsApp'],['email','ইমেইল'],['office_time','অফিস সময়'],['founded','প্রতিষ্ঠার সাল'],['registration','নিবন্ধন নম্বর'],['facebook','Facebook লিংক'],['instagram','Instagram লিংক']]],
  ['অনুদানের নম্বর','ডেমো নম্বর বদলে আসল নম্বর বসান। ডেমো লেখা সরিয়ে দিলে ব্যাজও সরে যাবে।',[['bkash','বিকাশ নম্বর'],['rocket','রকেট নম্বর'],['nagad','নগদ নম্বর'],['bank','ব্যাংক তথ্য (ব্যাংক, শাখা, অ্যাকাউন্ট)']]],
  ['হোমপেজ পরিসংখ্যান (ডেমো সংখ্যা)','আসল সংখ্যা পেলে এখানে বদলে দিন',[['stat_books','বিনামূল্যে বিতরণকৃত বই'],['stat_people','উপকারভোগী মানুষ'],['stat_winter','শীতবস্ত্র পাওয়া পরিবার'],['stat_students','শিক্ষার্থী ও কুইজ অংশগ্রহণকারী'],['stat_volunteers','স্বেচ্ছাসেবী'],['stat_followers','অনলাইন অনুসারী']]],
  ['ওয়েবসাইটের লেখা','হিরো, পরিচালক ও ফুটারের লেখা',[['hero_title','হিরো শিরোনাম'],['director_name','পরিচালকের নাম'],['director_title','পরিচালকের পদবি/শিক্ষা'],['director_message','পরিচালকের বাণী'],['footer_about','ফুটারের পরিচিতি লেখা']]]];
  var seen={};var groups=FIELDS.map(function(g){return '<div class="setGroup"><h4>'+g[0]+'</h4><p class="setHint">'+g[1]+'</p>'+g[2].map(function(f){seen[f[0]]=1;var v=vals[f[0]]==null?'':vals[f[0]];var long=(f[0]==='bank'||f[0]==='director_message'||f[0]==='footer_about'||f[0]==='address');return '<label>'+f[1]+(String(v).indexOf('ডেমো')>=0?' <span class="badge">ডেমো তথ্য</span>':'')+'</label>'+(long?'<textarea name="'+f[0]+'" rows="3">'+esc(v)+'</textarea>':'<input name="'+f[0]+'" value="'+esc(v)+'">')}).join('')+'</div>'}).join('');
  var extra=adminRows.filter(function(r){return !seen[r.key]}).map(function(r){return '<label>'+esc(r.key)+'</label><input name="'+esc(r.key)+'" value="'+esc(r.value)+'">'}).join('');
  main.innerHTML='<form onsubmit="return saveSettings(event)"><div class="msg" id="smsg"></div><p class="setHint">সব ডেমো তথ্য এখান থেকে বদলানো যায়। আসল তথ্য বসিয়ে <b>[ডেমো]</b> লেখাটা মুছে দিলেই ওয়েবসাইট থেকে ডেমো ব্যাজ সরে যাবে।</p>'+groups+(extra?'<div class="setGroup"><h4>অন্যান্য সেটিংস</h4>'+extra+'</div>':'')+'<p class="btnPair"><button class="btn gold" style="flex:1">সব সেটিংস সংরক্ষণ করুন</button></p></form>';return}"""
rep(old_settings, new_settings)

# 15) observe reveals + apply settings after render/load
rep(" app.innerHTML=h;\n}", " app.innerHTML=h;observeReveals();\n}")
rep("function loadData(){return fetch('/api/bootstrap').then(function(r){return r.json()}).then(function(d){D=d;if(location.pathname!=='/admin')render()})",
    "function loadData(){return fetch('/api/bootstrap').then(function(r){return r.json()}).then(function(d){D=d;applySettings();if(location.pathname!=='/admin')render();else observeReveals()})")
rep("adminLoad('news');", "adminLoad('news');observeReveals();", required=False)


# 16) Director name/message/mobile from settings (both places)
s = s.replace(
    '<h3 style="color:#f5d67b">এম ওমর ফারুক</h3>',
    """<h3 style="color:#f5d67b">'+esc(cleanDemo(S('director_name','এম ওমর ফারুক')))+'</h3>""")
_msg = 'আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা। জ্ঞান, আমল, চরিত্র ও মানবসেবার সমন্বয়ে একটি আল্লাহভীরু প্রজন্ম তৈরি করাই আমাদের প্রচেষ্টা। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা আমাদের এই পথচলাকে এগিয়ে নেবে, ইনশাআল্লাহ।'
s = s.replace('“' + _msg + '”',
    """“'+esc(cleanDemo(S('director_message','""" + _msg + """')))+'”""")
s = s.replace('<p>যোগাযোগ: 01744-976077</p>',
    """<p>যোগাযোগ: '+esc(cleanDemo(S('mobile','01744-976077')))+'</p>""")

s = s.replace('<img class="bookImg" style="width:210px;height:260px"','<img class="bookDetail" style="width:210px;height:260px;object-fit:cover;border-radius:14px;border:3px solid #C9A227"')
s = s.replace('ভর্তির জন্য যোগাযোগ','ভর্তির যোগাযোগ')
s=s.replace('</style>', '.num{font-weight:800}input,select,textarea{font-weight:600}\n'+'</style>',1)
s=s.replace('render();loadData();', "\n/* bold digits everywhere */\nfunction boldDigits(root){if(!root)return;var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){\n if(!/[0-9০-৯]/.test(n.nodeValue))return NodeFilter.FILTER_REJECT;\n var p=n.parentNode;if(!p)return NodeFilter.FILTER_REJECT;\n var tag=p.nodeName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='TEXTAREA'||tag==='OPTION'||tag==='INPUT')return NodeFilter.FILTER_REJECT;\n if(p.classList&&p.classList.contains('num'))return NodeFilter.FILTER_REJECT;\n return NodeFilter.FILTER_ACCEPT}});\n var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);\n nodes.forEach(function(n){var frag=document.createDocumentFragment();\n  n.nodeValue.split(/([0-9০-৯]+)/).forEach(function(part){if(!part)return;\n   if(/^[0-9০-৯]+$/.test(part)){var b=document.createElement('b');b.className='num';b.textContent=part;frag.appendChild(b)}\n   else frag.appendChild(document.createTextNode(part))});\n  n.parentNode.replaceChild(frag,n)})}\nvar boldGuard=false;\nfunction boldAll(){if(boldGuard)return;boldGuard=true;try{boldDigits(document.body)}finally{setTimeout(function(){boldGuard=false},50)}}\nif('MutationObserver' in window){var boldTimer=null;new MutationObserver(function(){if(boldGuard)return;clearTimeout(boldTimer);boldTimer=setTimeout(boldAll,120)}).observe(document.body,{childList:true,subtree:true})}\n"+'\nboldAll();\nrender();loadData();',1)
p.write_text(s, encoding='utf-8')
print('patched ok, chars', len(s))
