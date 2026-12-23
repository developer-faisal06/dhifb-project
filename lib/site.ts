// @ts-nocheck
// DHIFB page templates + admin logic (ported 1:1 from previous design, same markup/CSS classes)

var D=null;function appEl(){return document.getElementById('app')} var app={set innerHTML(v){var e=appEl();if(e)e.innerHTML=v},get innerHTML(){var e=appEl();return e?e.innerHTML:''}};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return Number(n||0).toLocaleString('bn-BD')}
function S(k,fb){var v=D&&D.settings?D.settings[k]:null;return (v==null||v==='')?(fb||''):v}
function syncMenuBtns(open){var b=document.getElementById('burgerBtn');if(b){b.classList.toggle('open',open);b.setAttribute('aria-expanded',open?'true':'false');b.setAttribute('aria-label',open?'মেনু বন্ধ করুন':'মেনু খুলুন')}}
window.toggleMenu=function(){var m=document.getElementById('menu');if(!m)return;var willOpen=!m.classList.contains('open');if(willOpen)window.dispatchEvent(new CustomEvent('dhifb:panel',{detail:'menu'}));var open=m.classList.toggle('open');syncMenuBtns(open);document.body.classList.toggle('menuOpen',open)};
window.toggleBottomSheet=function(){var sh=document.getElementById('bottomSheet');if(!sh)return;var open=sh.classList.toggle('open');document.body.classList.toggle('sheetOpen',open);var bb=document.getElementById('bbMenu');if(bb){bb.classList.toggle('on',open);bb.setAttribute('aria-expanded',open?'true':'false')}};
window.closeBottomSheet=function(){var sh=document.getElementById('bottomSheet');if(sh)sh.classList.remove('open');document.body.classList.remove('sheetOpen');var bb=document.getElementById('bbMenu');if(bb){bb.classList.remove('on');bb.setAttribute('aria-expanded','false')}};
window.closeMenu=function(){var m=document.getElementById('menu');if(m)m.classList.remove('open');syncMenuBtns(false);document.body.classList.remove('menuOpen')};
document.documentElement.classList.add('js-anim');
var revealIO=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');revealIO.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px 60px 0px'}):null;
function observeReveals(){initCarousels();document.querySelectorAll('.reveal:not(.in)').forEach(function(el){if(el.getBoundingClientRect().top<innerHeight+80)el.classList.add('in');else if(revealIO)revealIO.observe(el);else el.classList.add('in')})}

var SOC_PLATFORMS={facebook:['f','Facebook'],instagram:['◎','Instagram'],youtube:['▶','YouTube'],whatsapp:['💬','WhatsApp'],telegram:['✈️','Telegram'],x:['𝕏','X'],tiktok:['♪','TikTok'],linkedin:['in','LinkedIn'],custom:['🔗','লিংক']};
var SOC_DEFAULTS=[{platform:'facebook',label:'Facebook',url:'https://www.facebook.com/dhifb'},{platform:'instagram',label:'Instagram',url:'https://www.instagram.com/darulhadeethtv'},{platform:'youtube',label:'YouTube',url:'/video'},{platform:'whatsapp',label:'WhatsApp',url:'https://wa.me/8801744976077'}];
function socList(){try{var v=D&&D.settings?D.settings.social_links:null;if(v){var a=JSON.parse(v);if(Array.isArray(a)&&a.length)return a.filter(function(x){return x&&x.url})}}catch(e){}return SOC_DEFAULTS}
function renderSocial(){var el=document.getElementById('socialRow');if(!el)return;el.innerHTML=socList().map(function(x){var pf=SOC_PLATFORMS[x.platform]||SOC_PLATFORMS.custom;var ext=/^https?:/.test(x.url);return '<a class="socPill '+(SOC_PLATFORMS[x.platform]?x.platform:'custom')+'" href="'+esc(x.url)+'"'+(ext?' target="_blank" rel="noopener"':'')+' aria-label="'+esc(x.label||pf[1])+'"><span class="socIco">'+pf[0]+'</span>'+esc(x.label||pf[1])+'</a>'}).join('')}
function applySettings(){if(!D||!D.settings)return;var set=function(id,html){var el=document.getElementById(id);if(el)el.innerHTML=html};
 set('footName',esc(S('site_name','দারুল হাদীছ ইসলামিক ফাউন্ডেশন')));set('footAddr',esc(S('address','কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০')));set('footCallNum',esc(S('mobile','০১৭৪৪-৯৭৬০৭৭')));var _bn2en=function(x){return String(x).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)})};var _mob=_bn2en(S('mobile','০১৭৪৪-৯৭৬০৭৭')).replace(/\D/g,'');var _cl=document.getElementById('footCallLink');if(_cl&&_mob)_cl.href='tel:+88'+_mob.replace(/^88/,'');var _wa=String(S('whatsapp','')).trim();var _wl=document.getElementById('footWaLink');if(_wl)_wl.href=/^https?:\/\//.test(_wa)?_wa:'https://wa.me/88'+_bn2en(_wa||S('mobile','০১৭৪৪-৯৭৬০৭৭')).replace(/\D/g,'').replace(/^88/,'');
 set('footAbout',esc(S('footer_about','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।')));
 renderSocial();
 var lg=S('logo_image','');if(lg)document.querySelectorAll('img[src="/img/logo.webp"]').forEach(function(im){im.src=lg});
 var fcRow=function(ico,html){return '<span class="footCRow"><span class="footCIco" aria-hidden="true">'+ico+'</span><span class="footCTxt">'+html+'</span></span>'};
  var mq=S('marquee_text','');if(mq){var track=document.querySelector('.marqueeTrack');if(track){var items=mq.split('|').map(function(x){return x.trim()}).filter(Boolean).map(function(x){return '<span>'+esc(x)+'</span>'}).join('');track.innerHTML=items+items}}
 var fav=S('favicon_image','');if(fav){var lk=document.querySelector('link[rel="icon"]');if(!lk){lk=document.createElement('link');lk.rel='icon';document.head.appendChild(lk)}lk.href=fav}
 var seoT=S('seo_title','');if(seoT)document.title=seoT;
 var seoD=S('seo_description','');if(seoD){var md=document.querySelector('meta[name="description"]');if(md)md.setAttribute('content',seoD);var og=document.querySelector('meta[property="og:description"]');if(og)og.setAttribute('content',seoD)}
 var ogI=S('og_image','');if(ogI){var oi=document.querySelector('meta[property="og:image"]');if(oi)oi.setAttribute('content',ogI)}
 var c1=S('color_primary',''),c2=S('color_gold','');var hex=/^#[0-9a-fA-F]{6}$/;
 if(hex.test(c1)||hex.test(c2)){var st=document.getElementById('admThemeStyle');if(!st){st=document.createElement('style');st.id='admThemeStyle';document.head.appendChild(st)}
  st.textContent=(hex.test(c1)?('.btn{background:'+c1+'}.secHead h2{color:'+c1+'}.topbar{background:'+c1+'}'):'')+(hex.test(c2)?('header{border-bottom-color:'+c2+'}.btn.gold{background:'+c2+'}'):'')}
 set('footSlogan',esc(S('slogan','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে')));
 var fc=S('footer_copyright','');if(fc)set('footCopyright',esc(fc));
 set('footContact',fcRow('📍',esc(S('address','কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০')))+fcRow('📞','মোবাইল: <a href="tel:+8801744976077">'+esc(S('mobile','০১৭৪৪-৯৭৬০৭৭'))+'</a><br><a href="tel:+8801944976077">'+esc(S('mobile2','০১৯৪৪-৯৭৬০৭৭'))+'</a>')+fcRow('🎥','দারুল হাদীছ মিডিয়া:<br><a href="tel:+8801730905928">'+esc(S('media_phone','০১৭৩০-৯০৫৯২৮'))+'</a>')+(S('email','')?fcRow('✉️','<a href="mailto:'+esc(S('email',''))+'">'+esc(S('email',''))+'</a>'):'')+(S('office_time','')?fcRow('🕘',esc(S('office_time',''))):''));}

function pct(p){return p.goal_amount?Math.min(100,Math.round(p.collected_amount*100/p.goal_amount)):0}
function go(e,href){e.preventDefault();history.pushState({},'',href);render();window.scrollTo(0,0)}


function head(t,sub){return '<div class="pageHero"><div class="wrap"><span class="crumb">🏠 হোম &nbsp;›&nbsp; '+t+'</span><h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'<div class="archLine"></div></div></div>'}
function sec(t,sub,inner,alt,kicker,id,cls){var k=(kicker===undefined?'✦ দারুল হাদীছ ইসলামিক ফাউন্ডেশন ✦':kicker);return '<section'+(id?' id="'+id+'"':'')+' class="'+(alt?'alt ':'')+(cls||'')+'"><div class="wrap"><div class="secHead reveal">'+(k?'<span class="kicker">'+k+'</span>':'')+'<h2>'+t+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+inner+'</div></section>'}
var SLUG_IMG={'winter-clothing-2026':'/img/winter-43.webp','free-book-distribution':'/img/tinoti-43.webp','tinoti-shikkha':'/img/tinoti-43.webp','quiz-competition':'/img/alfalah-banner-43.webp','islamic-conference':'/img/conference-43.webp','education-plan':'/img/alfalah-43.webp','office-equipment':'/img/donate-office-43.webp','winter-2026':'/img/winter-43.webp','free-book':'/img/tinoti-43.webp','tinoti-book':'/img/tinoti-43.webp','al-falah-class':'/img/alfalah-43.webp','mahasammelan-2026':'/img/conference-43.webp','quiz-2025':'/img/alfalah-43.webp','school-plan':'/img/alfalah-43.webp','computer-camera':'/img/donate-office-43.webp','salat-shikkha':'/img/tinoti-cover-43.webp','tinoti-shikkha-book':'/img/tinoti-cover-43.webp'};
function imgFor(o){if(o&&o.slug==='quiz-competition')return '/img/alfalah-banner-43.webp';return (o&&(o.image||o.cover))||SLUG_IMG[o&&o.slug]||'/img/logo.webp'}
function thumb(u){return (typeof u==='string'&&u.indexOf('/img/')===0&&u.indexOf('/img/thumb/')!==0)?'/img/thumb/'+u.slice(5):u}
function thumbImg(cls,src,alt){var f=src,t=thumb(src);return '<img class="'+cls+'" src="'+esc(t)+'" alt="'+esc(alt||'')+'" loading="lazy" decoding="async"'+(t!==f?' onerror="this.onerror=null;this.src=\''+esc(f)+'\'"':'')+'>'}

function cardLink(href,label){return '<a class="cardLink" href="'+href+'" aria-label="'+esc(label)+'"></a>'}
function shareBox(plain){var btns='<div class="shareBtns">'
 +'<button type="button" class="shareBtn native" onclick="shareNative()">📱 শেয়ার করুন</button>'
 +'<button type="button" class="shareBtn fb" onclick="shareTo(\'facebook\')" aria-label="Facebook-এ শেয়ার">f Facebook</button>'
 +'<button type="button" class="shareBtn wa" onclick="shareTo(\'whatsapp\')" aria-label="WhatsApp-এ শেয়ার">💬 WhatsApp</button>'
 +'<button type="button" class="shareBtn tg" onclick="shareTo(\'telegram\')" aria-label="Telegram-এ শেয়ার">✈️ Telegram</button>'
 +'<button type="button" class="shareBtn ms" onclick="shareTo(\'messenger\')" aria-label="Messenger-এ শেয়ার">💙 Messenger</button>'
 +'<button type="button" class="shareBtn x" onclick="shareTo(\'x\')" aria-label="X-এ শেয়ার">𝕏 X</button>'
 +'<button type="button" class="shareBtn copyL" onclick="shareCopy(this)">🔗 লিংক কপি</button>'
 +'</div>';
 if(plain)return btns;
 return '<div class="shareBox reveal"><h3>📤 এই পেজটি শেয়ার করুন</h3><p>দ্বীনি কাজের প্রচারে শেয়ার করে সওয়াবের অংশীদার হোন, ইনশাআল্লাহ।</p>'+btns+'</div>'}
window.shareNative=function(){var d={title:document.title,text:document.title,url:location.href};if(navigator.share){navigator.share(d).catch(function(){})}else{shareCopy(null)}};
window.shareTo=function(net){var u=encodeURIComponent(location.href),t=encodeURIComponent(document.title),url='';
 if(net==='facebook')url='https://www.facebook.com/sharer/sharer.php?u='+u;
 else if(net==='whatsapp')url='https://wa.me/?text='+t+'%20'+u;
 else if(net==='telegram')url='https://t.me/share/url?url='+u+'&text='+t;
 else if(net==='messenger')url='fb-messenger://share/?link='+u;
 else if(net==='x')url='https://twitter.com/intent/tweet?url='+u+'&text='+t;
 if(url)window.open(url,'_blank','noopener,width=640,height=560')};
window.shareCopy=function(btn){navigator.clipboard.writeText(location.href).then(function(){if(btn){var o=btn.innerHTML;btn.innerHTML='✓ কপি হয়েছে';setTimeout(function(){btn.innerHTML=o},1800)}})};
/* ===== Gallery lightbox carousel ===== */
var LB={items:[],i:0,open:false,touchX:null,touchY:null,lastFocus:null};
function lbEl(){var lb=document.getElementById('lightbox');if(!lb){lb=document.createElement('div');lb.id='lightbox';lb.className='lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','ছবির গ্যালারি');document.body.appendChild(lb)}return lb}
function lbBuild(){
 var lb=lbEl();if(lb.dataset.built)return;lb.dataset.built='1';
 lb.innerHTML='<div class="lbBackdrop" onclick="closeLightbox()"></div>'
 +'<div class="lbBox" role="document">'
 +'<div class="lbTop"><span class="lbCounter" id="lbCounter"></span>'
 +'<span class="lbActions"><button type="button" class="lbAct" onclick="lbShare()" aria-label="ছবি শেয়ার করুন" title="শেয়ার">📤</button>'
 +'<a class="lbAct" id="lbDownload" href="#" download aria-label="ছবি ডাউনলোড করুন" title="ডাউনলোড">⬇️</a>'
 +'<button type="button" class="lbClose" aria-label="বন্ধ করুন" onclick="closeLightbox()">✕</button></span></div>'
 +'<div class="lbStage" id="lbStage"><div class="lbSpin" id="lbSpin"></div>'
 +'<img id="lbImg" class="lbImg" alt="" draggable="false">'
 +'<button type="button" class="lbNav prev" id="lbPrev" aria-label="আগের ছবি" onclick="lbGo(-1)">‹</button><button type="button" class="lbNav next" id="lbNext" aria-label="পরের ছবি" onclick="lbGo(1)">›</button>'
 +'</div>'
 +'<div class="lbCap" id="lbCap"></div>'
 +'<div class="lbThumbs" id="lbThumbs"></div>'
 +'</div>';
 var stage=document.getElementById('lbStage'),img=document.getElementById('lbImg');
 stage.addEventListener('pointerdown',function(e){LB.touchX=e.clientX;LB.touchY=e.clientY;LB.dragging=true;img.style.transition='none'});
 stage.addEventListener('pointermove',function(e){if(!LB.dragging||LB.touchX==null)return;var dx=e.clientX-LB.touchX,dy=e.clientY-LB.touchY;if(Math.abs(dx)>Math.abs(dy))img.style.transform='translateX('+(dx*.55)+'px) scale('+(1-Math.min(Math.abs(dx)/1600,.06))+')'});
 function lbEnd(e){if(LB.touchX==null)return;var dx=e.clientX-LB.touchX,dy=e.clientY-LB.touchY;LB.touchX=null;LB.dragging=false;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){img.style.transition='transform .18s ease';img.style.transform='translateX('+(dx<0?-60:60)+'px)';setTimeout(function(){lbGo(dx<0?1:-1)},120)}
  else{img.style.transition='transform .32s cubic-bezier(.22,1,.36,1)';img.style.transform=''}}
 stage.addEventListener('pointerup',lbEnd);stage.addEventListener('pointercancel',lbEnd);
}
function lbUpdate(dir){
 var it=LB.items[LB.i];if(!it)return;
 var img=document.getElementById('lbImg'),spin=document.getElementById('lbSpin');
 document.getElementById('lbCounter').innerHTML='<b>'+bn(LB.i+1)+'</b> / <b>'+bn(LB.items.length)+'</b>';
 document.getElementById('lbDownload').href=it.image;
 document.getElementById('lbCap').innerHTML='<b>'+esc(it.title||'')+'</b>'+(it.album?'<small>'+esc(it.album)+'</small>':'')+(it.description?'<span>'+esc(it.description)+'</span>':'');
 var multi=LB.items.length>1;
 document.getElementById('lbPrev').style.display=multi?'':'none';
 document.getElementById('lbNext').style.display=multi?'':'none';
 var thumbs=document.getElementById('lbThumbs');
 thumbs.style.display=multi?'':'none';
 if(multi&&thumbs.dataset.count!=String(LB.items.length)){
  thumbs.dataset.count=String(LB.items.length);
  thumbs.innerHTML=LB.items.map(function(g,j){return '<button type="button" class="lbThumb" data-lbi="'+j+'" aria-label="'+esc(g.title||'ছবি')+'"><img src="'+esc(thumb(g.image))+'" alt="" loading="lazy" decoding="async"></button>'}).join('');
  thumbs.querySelectorAll('.lbThumb').forEach(function(b){b.addEventListener('click',function(){var j=+b.dataset.lbi;if(j!==LB.i){var d=j>LB.i?1:-1;LB.i=j;lbUpdate(d)}})});
 }
 thumbs.querySelectorAll('.lbThumb').forEach(function(b,j){b.classList.toggle('on',j===LB.i)});
 var on=thumbs.querySelector('.lbThumb.on');if(on)on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
 /* only the image changes: frame/backdrop stay mounted, no re-animation */
 img.className='lbImg';img.style.transition='none';
 img.style.transform=dir?'translateX('+(dir>0?46:-46)+'px)':'';
 img.style.opacity=dir?'0.2':'';
 if(spin)spin.style.display=img.complete&&img.src.endsWith(it.image)?'none':'';
 img.alt=it.title||'';
 function done(){if(spin)spin.style.display='none';
  requestAnimationFrame(function(){img.style.transition='transform .34s cubic-bezier(.22,1,.36,1),opacity .3s ease';img.style.transform='';img.style.opacity='1'})}
 img.onload=done;img.onerror=done;
 if(img.getAttribute('src')!==it.image)img.src=it.image;
 if(img.complete&&img.naturalWidth)done();
 [LB.i-2,LB.i-1,LB.i+1,LB.i+2].forEach(function(j){var k=(j+LB.items.length)%LB.items.length;if(LB.items[k]){var im=new Image();im.src=LB.items[k].image}});
}
function lbRender(dir){lbBuild();lbUpdate(dir)}
window.lbGo=function(d){if(!LB.open||LB.items.length<2)return;LB.i=(LB.i+d+LB.items.length)%LB.items.length;lbUpdate(d)};
window.lbShare=function(){var it=LB.items[LB.i];if(!it)return;var url=new URL(it.image,location.href).href;var data={title:it.title||document.title,text:it.title||'',url:url};if(navigator.share){navigator.share(data).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(url)}};
function lbShow(){var lb=lbEl();LB.open=true;LB.lastFocus=document.activeElement;lbRender(0);lb.classList.add('open');document.body.style.overflow='hidden';document.body.classList.add('lbOpen');var c=lb.querySelector('.lbClose');if(c)c.focus()}
window.openGallery=function(i){var all=(D&&D.gallery?D.gallery:[]);var items=all.filter(function(g){return g.image});if(!items.length)return;LB.items=items;var pos=items.indexOf(all[i]);LB.i=pos>=0?pos:0;lbShow()};
window.openLightbox=function(src,title,desc){LB.items=[{image:src,title:title,description:desc}];LB.i=0;lbShow()};
window.closeLightbox=function(){var lb=document.getElementById('lightbox');if(lb)lb.classList.remove('open');LB.open=false;document.body.style.overflow='';document.body.classList.remove('lbOpen');if(LB.lastFocus&&LB.lastFocus.focus)LB.lastFocus.focus()};
document.addEventListener('keydown',function(e){if(!LB.open)return;if(e.key==='Escape')closeLightbox();else if(e.key==='ArrowRight')lbGo(1);else if(e.key==='ArrowLeft')lbGo(-1)});
function projBadge(st){var t=String(st||'চলমান').split('/')[0].trim();if(t.split(/\s+/).length<2)t=t+' প্রকল্প';return '✦ '+t+' ✦'}
function projCard(p,img){var full=(typeof img==='string'&&img)?img:imgFor(p);return '<article class="card projCard cardClickable reveal">'+cardLink('/projects/'+esc(p.slug),p.title+' — বিস্তারিত দেখুন')+'<div class="projImgWrap"><img class="cardImg projImg" src="'+esc(thumb(full))+'" onerror="this.onerror=null;this.src=\''+esc(full)+'\'" alt="'+esc(p.title)+'" loading="lazy" decoding="async"><span class="badge projBadge">'+esc(projBadge(p.status))+'</span></div><h3>'+esc(p.title)+'</h3><p class="projDesc">'+esc(p.description)+'</p><div class="projStats"><div class="projStatTop"><span class="projStatGoal"><b>লক্ষ্য:</b> '+esc(p.goal_label||'')+'</span><span class="projStatBudget"><b>বাজেট:</b> ৳'+bn(p.goal_amount)+'</span></div><div class="projStatRow projStatCollected"><b>সংগৃহীত:</b><span>৳'+bn(p.collected_amount)+'</span></div></div><div class="bar projBar"><i style="width:'+pct(p)+'%"><span class="projPctIn">'+bn(pct(p))+'%</span></i></div><p class="projBtnWrap"><a class="btn projBtn" href="/projects/'+esc(p.slug)+'">বিস্তারিত দেখুন</a></p></article>'}
function newsBadge(c){var t=String(c||'খবর').trim();if(t.split(/\s+/).length<2)t=t+' খবর';return '✦ '+t+' ✦'}
function clipTxt(t,n){t=String(t||'').trim();if(t.length<=n)return t;var c=t.slice(0,n);var sp=c.lastIndexOf(' ');if(sp>n-12)c=c.slice(0,sp);return c.trim()+'...'}
function newsCard(n,img){var full=(typeof img==='string'&&img)?img:imgFor(n);return '<article class="card projCard newsCard cardClickable reveal">'+cardLink('/news/'+esc(n.slug),n.title+' — বিস্তারিত পড়ুন')+'<div class="projImgWrap"><img class="cardImg projImg'+(full==='/img/logo.webp'?' imgFallback':'')+'" src="'+esc(thumb(full))+'" onerror="this.onerror=null;this.src=\''+esc(full)+'\'" alt="'+esc(n.title)+'" loading="lazy" decoding="async"><span class="badge projBadge">'+esc(newsBadge(n.category))+'</span></div><small class="newsDate">📅 '+esc(bnDate(n.date))+'</small><h3>'+esc(clipTxt(n.title,56))+'</h3><p class="projDesc newsDesc">'+esc(clipTxt(n.summary,44))+'</p><p class="projBtnWrap"><a class="btn projBtn" href="/news/'+esc(n.slug)+'">বিস্তারিত পড়ুন</a></p></article>'}
function bnDate(d){var m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return d||'';var mo=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];return bn(+m[3])+' '+mo[+m[2]-1]+' '+bnDigits(m[1])}
function newsDetail(n){
 var rel=D.news.filter(function(x){return x.slug!==n.slug}).slice(0,3);
 var h=head('খবর ও অনুষ্ঠান','সর্বশেষ খবর, ঘোষণা ও অনুষ্ঠানের বিস্তারিত');
 h+='<section class="pdSec"><div class="wrap"><article class="card pdMain newsMain reveal"><div class="pdImgWrap"><img class="pdImg" src="'+esc(imgFor(n))+'" alt="'+esc(n.title)+'"><span class="projBadge">'+esc(newsBadge(n.category))+'</span></div>'
 +'<div class="pdBody"><small class="newsDate">📅 '+esc(bnDate(n.date))+' &nbsp;•&nbsp; '+esc(n.category)+'</small><h2 class="pdH">'+esc(n.title)+'</h2><p class="newsLead">'+esc(n.summary)+'</p>'+projContentHtml(n.content,n.summary)
 +'<p style="margin-top:26px"><a class="btn" href="/news">সব খবর দেখুন</a> <a class="btn gold" href="/donate">🤲 অনুদান করুন</a></p></div></article>'+shareBox()
 +(rel.length?sec('আরও খবর','','<div class="grid newsGrid">'+rel.map(function(x){return newsCard(x)}).join('')+'</div>',0,'✦ সর্বশেষ আপডেট ✦'):'')
 +'</div></section>';
 return h;
}
function bookBadge(st){var t=String(st||'প্রকাশিত').trim();if(t==='প্রকাশিত')t='প্রকাশিত বই';else if(t==='আসন্ন')t='আসন্ন প্রকাশনা';else if(t.split(/\s+/).length<2)t=t+' প্রকাশনা';return '✦ '+t+' ✦'}
function bookCard(b,img){var full=(typeof img==='string'&&img)?img:imgFor(b);return '<article class="card projCard bookCard cardClickable reveal">'+cardLink('/publications/'+esc(b.slug),b.title+' — বিস্তারিত দেখুন')+'<div class="projImgWrap"><img class="cardImg projImg'+(full==='/img/logo.webp'?' imgFallback':'')+'" src="'+esc(thumb(full))+'" alt="'+esc(b.title)+'" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\''+esc(full)+'\'"><span class="badge projBadge">'+esc(bookBadge(b.status))+'</span></div><h3>'+esc(b.title)+'</h3><p class="projDesc bookDesc">'+esc(b.description)+'</p><p class="projBtnWrap"><a class="btn projBtn" href="/publications/'+esc(b.slug)+'">বিস্তারিত দেখুন</a></p></article>'}
function galBadge(a){var t=String(a||'কার্যক্রমের ছবি').trim();if(t.split(/\s+/).length<2)t=t+' ছবি';return '✦ '+t+' ✦'}
function galTile(g,gi,eager){return '<div class="tile galTile cardClickable"><button type="button" class="cardLink" aria-label="'+esc(g.title)+' — বড় করে দেখুন" onclick="openGallery('+gi+')"></button><div class="galImgWrap"><img src="'+esc(thumb(g.image))+'" alt="'+esc(g.title)+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async" onerror="this.onerror=null;this.src=\''+esc(g.image)+'\'"><span class="badge galBadge">'+esc(galBadge(g.album))+'</span></div><div class="tileCap"><h3>'+esc(g.title)+'</h3></div></div>'}
function bookDetail(b){
 var rel=D.publications.filter(function(x){return x.slug!==b.slug}).slice(0,4);
 var upcoming=String(b.status||'').indexOf('আসন্ন')>=0;
 var price=String(b.price||'').trim();
 var h=head('দাওয়াহ প্রকাশনা','বই, ক্যালেন্ডার, ডায়েরি ও দাওয়াহমূলক প্রকাশনা');
 h+='<section class="pdSec"><div class="wrap"><div class="pdGrid">'
 +'<article class="card pdMain reveal"><div class="pdImgWrap"><img class="pdImg" src="'+esc(imgFor(b))+'" alt="'+esc(b.title)+'" onerror="this.onerror=null;this.src=\'/img/logo.webp\'"><span class="projBadge">'+esc(bookBadge(b.status))+'</span></div>'
 +'<div class="pdBody"><h2 class="pdH">'+esc(b.title)+'</h2><p>'+esc(b.description)+'</p>'+(b.content?svcContentHtml(b.content,b.description):'')
 +'<h3 class="pdH">প্রকাশনা সম্পর্কে</h3><p>“'+esc(b.title)+'” দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশের দাওয়াহ প্রকাশনার একটি অংশ। কুরআন ও সহীহ হাদীসের আলোকে বিশুদ্ধ দ্বীনি জ্ঞান সাধারণ মানুষের কাছে সহজ ভাষায় পৌঁছে দেওয়াই এই প্রকাশনার উদ্দেশ্য। বইয়ের পাশাপাশি ক্যালেন্ডার, ডায়েরি, লিফলেট ও অন্যান্য দাওয়াহমূলক প্রকাশনাও এই বিভাগের আওতায় রয়েছে।</p>'
 +'<h3 class="pdH">কেন পড়বেন</h3><ul class="pdList"><li>সহীহ আকীদা ও আমল সম্পর্কে পরিষ্কার ধারণা পেতে</li><li>দৈনন্দিন জীবনে কুরআন ও সহীহ হাদীসের শিক্ষা প্রয়োগ করতে</li><li>পরিবার, শিক্ষার্থী ও পরিচিতদের মাঝে দ্বীনি জ্ঞান ছড়িয়ে দিতে</li><li>দাওয়াহর কাজে উপহার হিসেবে বিতরণ করতে</li></ul>'
 +'<h3 class="pdH">কারা উপকৃত হবেন</h3><p>সাধারণ পাঠক, শিক্ষার্থী, অভিভাবক, শিক্ষক এবং দ্বীন শিখতে আগ্রহী সকলেই এই প্রকাশনা থেকে উপকৃত হতে পারবেন, ইনশাআল্লাহ। সহজ ভাষায় উপস্থাপন করা হয়েছে বলে নতুন পাঠকদের জন্যও এটি উপযোগী।</p>'
 +'<h3 class="pdH">কীভাবে পাবেন</h3><p>'+(upcoming?'এই প্রকাশনাটি এখনো আসন্ন — প্রকাশিত হলে এই পেজেই জানানো হবে, ইনশাআল্লাহ। প্রকাশনার কাজ এগিয়ে নিতে আপনার সহযোগিতা ও দোয়া কাম্য।':'বইটি পেতে ফাউন্ডেশনের মোবাইল/WhatsApp নম্বরে যোগাযোগ করুন অথবা কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০ ঠিকানায় অফিসে আসুন। দূরের পাঠকদের জন্য পাঠানোর ব্যবস্থা সম্পর্কে যোগাযোগ করে জেনে নিন।')+'</p>'
 +'<h3 class="pdH">দাওয়াহ প্রকাশনায় সহযোগিতা</h3><p>বই ছাপানো ও বিনামূল্যে বিতরণের এই কাজ আপনার সাদাকাহ ও সহযোগিতায় এগিয়ে যায়। একটি বই কারো হাতে পৌঁছালে তার আমলের সওয়াবের অংশীদার হতে পারেন আপনিও, ইনশাআল্লাহ।</p>'
 +'</div></article>'
 +'<aside class="card pdAside reveal"><h3 class="pdAsideT">প্রকাশনার তথ্য</h3>'
 +'<div class="pdStats bookStats"><div><small>অবস্থা</small><b>'+esc(b.status||'—')+'</b></div><div><small>পৃষ্ঠা</small><b>'+esc(b.pages||'—')+'</b></div></div>'
 +'<p class="pdGoal"><b>লেখক/প্রকাশক:</b> '+esc(b.author||'দারুল হাদীছ প্রকাশনী')+'</p>'
 +(price&&price!=='—'?'<div class="pdBkash"><small>মূল্য / বিতরণ</small><b class="pdBkashNum bookPrice">'+esc(price)+'</b><p>বইটি পেতে যোগাযোগ করুন</p></div>':'<div class="pdBkash"><small>মূল্য / বিতরণ</small><b class="pdBkashNum bookPrice">শীঘ্রই জানানো হবে</b></div>')
 +'<p style="margin-top:18px"><a class="btn pdDonate" href="/contact">বই পেতে যোগাযোগ করুন</a></p>'
 +((b.has_pdf||b.pdf)?'<p><button type="button" class="btn gold pdRead" onclick="openReaderPopup(\''+esc(b.slug)+'\')">📖 অনলাইনে পড়ুন</button></p><p class="pdReadNote">সদস্য অ্যাকাউন্ট ফ্রি — লগইন করে পড়ুন</p>':'')
 +'<p><a class="btn ghost pdAll" href="/donate">প্রকাশনায় সহযোগিতা করুন</a></p>'
 +'<h3 class="pdShareT">শেয়ার করুন</h3>'+shareBox(1)
 +'<p><a class="btn ghost pdAll" href="/publications">সব দাওয়াহ প্রকাশনা</a></p></aside>'
 +'</div></div></section>';
 if(rel.length)h+=sec('আরও দাওয়াহ প্রকাশনা','','<div class="grid bookGrid">'+rel.map(function(x){return bookCard(x)}).join('')+'</div>',1,'✦ দাওয়াহ প্রকাশনা ✦');
 return h;
}
var AREAS=[['🎓','শিক্ষা ও গবেষণা','কুরআন ও সহীহ হাদীসভিত্তিক শিক্ষা, ক্লাস, কুইজ প্রতিযোগিতা এবং শিক্ষার্থীদের দ্বীনি জ্ঞান অর্জনে সহযোগিতা।'],['🕌','দাওয়াহ ও প্রচার','মসজিদ, সম্মেলন, সামাজিক যোগাযোগমাধ্যম ও ভিডিওর মাধ্যমে বিশুদ্ধ ইসলামের দাওয়াহ পৌঁছে দেওয়া।'],['📚','বই প্রকাশনা','দারুল হাদীছ প্রকাশনীর মাধ্যমে আকীদা, সালাত ও মৌলিক দ্বীনি শিক্ষার বই প্রকাশ ও বিনামূল্যে বিতরণ।'],['🤲','মানবিক সেবা','শীতবস্ত্র বিতরণসহ অসহায়, দুস্থ ও শীতার্ত মানুষের পাশে দাঁড়ানো।'],['🌱','যুব ও ছাত্র উন্নয়ন','যুব ও ছাত্রসমাজকে জ্ঞান, চরিত্র ও আল্লাহভীতিতে গড়ে তুলে যোগ্য দাঈ হিসেবে প্রস্তুত করা।'],['🎥','মিডিয়া কার্যক্রম','Darul Hadith Media ও Darul Hadeeth TV-এর মাধ্যমে অনলাইনে ইসলামি শিক্ষা ও দাওয়াহমূলক কনটেন্ট।']];
var GOALS=['সর্বশ্রেণী ও সর্বস্তরের মানুষের নিকট পবিত্র কুরআন ও সহীহ হাদীছের দাওয়াত পৌঁছানো।','বিশুদ্ধ আক্বীদা ও আমল সম্পর্কে সাধারণ মানুষকে সচেতন করা।','শিক্ষা ও শীতার্ত ও অসহায় মানুষের পাশে শীতবস্ত্র, খাদ্য ও সহযোগিতা নিয়ে মর্যাদার সঙ্গে মানবিক সেবা দেওয়া।','মুহাদ্দেসীনের মাসলাক অনুসরণে কুরআন ও সহীহ হাদীছের সঠিক অনুবাদ ও ব্যাখ্যা প্রকাশ।','আক্বীদা ও আমল বিষয়ক বিভিন্ন মৌলিক গ্রন্থ প্রকাশ ও অন্যান্য জরুরি পুস্তকের বঙ্গানুবাদ প্রকাশ।','সিরাতে মুস্তাকিমের উপর অটল থেকে আল্লাহর সন্তুষ্টি অর্জন করা ও জান্নাত লাভ করা।','নিঃস্ব, অসহায় ও দুর্গতদের সেবা করা।','তরুণ ও ছাত্র সমাজকে যোগ্য ও তাকওয়াশীল দাঈ-ইলাল্লাহ হিসেবে গঠন করা।','ইসলামী শিক্ষা ও সংস্কৃতির নীতি প্রণয়ন ও বাস্তবায়নে প্রচেষ্টা অব্যাহত রাখা।'];
var SERVICES=[
['❓','ইসলামিক প্রশ্নোত্তর সমাধান সেন্টার ও দিকনির্দেশনা','দ্বীনি যেকোনো প্রশ্নের কুরআন ও সহীহ হাদীসভিত্তিক সঠিক উত্তর ও দিকনির্দেশনা পেতে আমাদের প্রশ্নোত্তর সেবা সবার জন্য উন্মুক্ত।','/contact'],
['☎️','দারুল হাদীছ ফৎওয়া হটলাইন ও জরুরি মাসআলা সমাধান সেবা','জরুরি মাসআলা ও ফৎওয়ার প্রয়োজনে সরাসরি হটলাইনে যোগাযোগ করে অভিজ্ঞ আলেমদের কাছ থেকে দ্রুত সমাধান পাওয়ার ব্যবস্থা।','/contact'],
['🎥','দারুল হাদীছ মিডিয়া (DHIFB-মিডিয়া) ও দাওয়াহ প্রচার','দারুল হাদীছ মিডিয়ার মাধ্যমে ভিডিও আলোচনা, ওয়াজ ও দ্বীনি অনুষ্ঠান অনলাইনে সবার কাছে পৌঁছে দেওয়ার দাওয়াহ কার্যক্রম।','/video'],
['📘','Darul Hadeeth IFBD (Facebook) অফিসিয়াল দাওয়াহ পেজ','ফেসবুকে আমাদের অফিসিয়াল পেজ Darul Hadeeth IFBD-তে যুক্ত হয়ে প্রতিদিনের দাওয়াহ, খবর ও আয়োজনের আপডেট পান।','https://www.facebook.com/dhifb'],
['▶️','দারুল হাদীছ মিডিয়া (Youtube Channel) ভিডিও দাওয়াহ','ইউটিউব চ্যানেলে ইসলামি আলোচনা, ওয়াজ ও প্রশ্নোত্তরের ভিডিও দেখে ঘরে বসেই দ্বীনি জ্ঞান অর্জনের সুযোগ।','/video'],
['📺','Darul Hadeeth TV (Youtube Channel) ইসলামিক অনুষ্ঠান','Darul Hadeeth TV ইউটিউব চ্যানেলে নিয়মিত ইসলামিক অনুষ্ঠান, আলোচনা ও দাওয়াহমূলক ভিডিও প্রচার করা হয়।','/video'],
['📚','দারুল হাদীছ লাইব্রেরী ও ইসলামিক বই পাঠের ব্যবস্থা','কুরআন, হাদীস ও ইসলামি বই পড়ার জন্য দারুল হাদীছ লাইব্রেরী সবার জন্য উন্মুক্ত — জ্ঞান অর্জনের নির্ভরযোগ্য ঠিকানা।','/library'],
['📣','দারুল হাদীছ প্রচার বিভাগ ও সর্বত্র দাওয়াহ পৌঁছানো','লিফলেট, ব্যানার ও প্রচারপত্রের মাধ্যমে সর্বত্র দাওয়াহর বার্তা পৌঁছে দেওয়ার কাজ করে দারুল হাদীছ প্রচার বিভাগ।','/activities'],
['🎓','দারুল হাদীছ প্রাইভেট ও কোচিং সেন্টার শিক্ষা সহায়তা','শিক্ষার্থীদের জন্য প্রাইভেট ও কোচিং শিক্ষা সহায়তা — দ্বীনি ও আধুনিক শিক্ষায় দক্ষ প্রজন্ম গড়ার প্রচেষ্টা।','/education'],
['🔎','দারুল হাদীছ তথ্য ও গবেষণা বিভাগ ও সঠিক তথ্য সংগ্রহ','সঠিক তথ্য সংগ্রহ, গবেষণা, অনুবাদ ও ব্যাখ্যার প্রস্তুতির মাধ্যমে দাওয়াহকে তথ্যভিত্তিক ও নির্ভরযোগ্য করা হয়।','/about'],
['📖','দারুল হাদীছ প্রকাশনা বিভাগ ও ইসলামিক বই প্রকাশের কাজ','মৌলিক ইসলামিক বই প্রকাশ ও জরুরি পুস্তকের বঙ্গানুবাদের মাধ্যমে বিশুদ্ধ দ্বীনি জ্ঞান ঘরে ঘরে পৌঁছে দেওয়া হয়।','/publications'],
['🎭','দারুল হাদীছ সাহিত্য ও সাংস্কৃতিক বিভাগ ও প্রতিযোগিতা','সাহিত্য ও সাংস্কৃতিক প্রতিযোগিতার মাধ্যমে শিক্ষার্থীদের মেধা, সৃজনশীলতা ও দ্বীনি সংস্কৃতির বিকাশ ঘটানো হয়।','/activities'],
['🏆','দারুল হাদীছ কুইজ প্রতিযোগিতা বিভাগ ও পুরস্কার বিতরণ','ইসলামি কুইজ প্রতিযোগিতার আয়োজন ও বিজয়ীদের পুরস্কার বিতরণের মাধ্যমে শিক্ষার্থীদের জ্ঞান অর্জনে উৎসাহিত করা হয়।','/education'],
['🕌','ভবিষ্যৎ পরিকল্পনা - স্কুল, মাদ্রাসা ও মসজিদ নির্মাণ','ভবিষ্যতে স্কুল, মাদ্রাসা ও মসজিদ নির্মাণের পরিকল্পনা — দ্বীনি ও আধুনিক শিক্ষার সমন্বয়ে একটি পূর্ণাঙ্গ প্রতিষ্ঠান গড়ার স্বপ্ন।','/projects']];
var ACTIVITIES=[
['🕌','কুরআন ও সহীহ হাদীছের প্রচার','কুরআন ও সহীহ হাদীছের বিশুদ্ধ দাওয়াত সবার কাছে পৌঁছে আক্বীদা ও আমলের সঠিক শিক্ষা ছড়িয়ে দেওয়া।','/activities'],
['🤲','সমাজ কল্যাণ ও মানবসেবা কাজ','সমাজ কল্যাণমূলক কার্যক্রম পরিচালনা করা।','/projects'],
['🏆','গ্রন্থপাঠ-কুইজ প্রতিযোগিতা','শিক্ষার্থীদের জন্য কুইজ, গ্রন্থপাঠ, কিরাত, বক্তৃতা ও সাংস্কৃতিক প্রতিযোগিতার আয়োজন করা হয়।','/education'],
['📣','লিফলেট ও ব্যানার প্রচারপত্র','গুরুত্বপূর্ণ বিষয়ে লিফলেট, ব্যানার ও প্রচারপত্র প্রকাশ করে মানুষের কাছে দ্বীনের বার্তা পৌঁছানো।','/publications'],
['🎤','গুরুত্বপূর্ণ সেমিনার আয়োজন','গুরুত্বপূর্ণ বিষয়ে অভিজ্ঞ আলেমদের আলোচনা ও প্রশ্নোত্তরসহ সেমিনারের ব্যবস্থা গ্রহণ করা হয়।','/news'],
['🌙','মাহফিল ও প্রশ্নোত্তর আয়োজন','প্রতিবছর আলোচনা, তিলাওয়াত, হামদ-নাত ও প্রশ্নোত্তরসহ ইসলামী মাহফিলের আয়োজন করা হয়ে থাকে।','/news'],
['📚','বই প্রকাশ ও ফ্রি বিতরণ কাজ','মৌলিক বই প্রকাশ করে মাহফিল, মসজিদ ও পাঠাগারে গুরুত্বপূর্ণ বই বিনামূল্যে বিতরণ করা হয়ে থাকে।','/publications'],
['📅','মাসিক দাওয়াহ ও আলোচনা সভা','বিজ্ঞ আলেমদের মাধ্যমে প্রতি মাসে আলোচনা, বয়ান ও হালাকায় নিয়মিত দাওয়াহ পরিচালনা করা হয়।','/activities'],
['❓','আলেমদের প্রশ্নোত্তর সেবাটি','দৈনন্দিন মাসআলায় অভিজ্ঞ আলেমদের মাধ্যমে দলিলভিত্তিক প্রশ্নোত্তরের ব্যবস্থা করা হয়ে থাকে।','/contact']];
function svcList(){if(D&&D.services&&D.services.length)return D.services.map(function(s){return [s.icon||'✦',s.title,s.description||'',s.link||'/departments',s.image||'',s.content||'',s.id]});return SERVICES}
function actList(){if(D&&D.activities&&D.activities.length)return D.activities.map(function(s){return [s.icon||'✦',s.title,s.description||'',s.link||'/activities',s.content||'']});return ACTIVITIES}
function goalList(){if(D&&D.goals&&D.goals.length)return D.goals.map(function(g){return g.title});return GOALS}
function extAttrs(href){return /^https?:/.test(href)?' target="_blank" rel="noopener"':''}
function svcCard(s,i){return '<article class="card svcCard cardClickable reveal"><a class="cardLink" href="/services/'+(i+1)+'" aria-label="'+esc(s[1])+' — বিস্তারিত"></a><span class="svcNum">'+bn(i+1)+'</span><div class="icon">'+(s[4]?'<img class="svcImg" src="'+esc(s[4])+'" alt="" loading="lazy" decoding="async">':esc(s[0]))+'</div><h3>'+esc(s[1])+'</h3><p>'+esc(s[2])+'</p><span class="svcGo">বিস্তারিত →</span></article>'}
function svcTlRow(sv,i){var num=(i<9?'০':'')+bn(i+1);return '<div class="svcTlRow" style="--d:'+(i*70)+'ms"><span class="svcTlNum" aria-hidden="true">'+num+'</span><h3 class="svcTlTitle">'+esc(sv[1])+'</h3><a class="svcTlBtn" href="/services/'+(i+1)+'" aria-label="'+esc(sv[1])+' — বিস্তারিত">বিস্তারিত</a></div>'}
function svcTimeline(){var list=svcList(),half=Math.ceil(list.length/2);var col=function(a,b){return '<div class="svcTlCol">'+list.slice(a,b).map(function(sv,j){return svcTlRow(sv,a+j)}).join('')+'</div>'};return '<div class="svcTl reveal">'+col(0,half)+'<div class="svcTlDivider" aria-hidden="true"><i class="svcTlDia sm top"></i><i class="svcTlDia"></i><i class="svcTlDia sm bot"></i></div>'+col(half,list.length)+'</div>'}
function actCard(a,i){return '<article class="card svcCard actCard cardClickable reveal">'+cardLink('/activities/'+(i+1),a[1]+' — বিস্তারিত দেখুন')+'<span class="svcNum">'+bn(i+1)+'</span><div class="icon actIcon">'+esc(a[0])+'</div><h3 class="actTitle">'+esc(a[1])+'</h3><p class="actDesc">'+esc(a[2])+'</p><span class="svcGo actGo">বিস্তারিত দেখুন →</span></article>'}
function goalCard(g,i){return '<article class="card goalCard reveal"><div class="goalNum">'+bn(i+1)+'</div><p>'+esc(g)+'</p></article>'}
function appealSection(compact){var pts=[S('appeal_1','সত্য প্রকাশে ও প্রতিষ্ঠায় সর্বদা অবিচল থাকুন।'),S('appeal_2','তরুণ প্রজন্ম এগিয়ে চল মহা সত্যের সন্ধানে, এ জাতি তোমার অপেক্ষায়।'),S('appeal_3','এসো হে যুবক! কুরআন ও সহীহ হাদীছের পথে হৃদয়ে জ্বালো অহি-র আলো যদি চাও জান্নাতে যেতে।')];
 return '<section class="appealSec lazySec"><div class="wrap"><div class="appealBox reveal">'+(compact?'<span class="kicker">✦ আমাদের আহ্বান ✦</span>':'<span class="kicker appealKicker">✦ '+esc(S('slogan','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে'))+' ✦</span>')+'<h2>'+esc(S('appeal_title','দেশবাসীর প্রতি আমাদের আহ্বান'))+'</h2><div class="appealGrid">'
 +pts.map(function(p){return '<div class="appealItem"><span class="appealDiamond">🔹</span><p>'+esc(p)+'</p></div>'}).join('')
 +'</div>'+(compact?'<p class="appealBtns"><a class="btn ghost" href="/volunteer">স্বেচ্ছাসেবী হোন →</a></p><p class="appealSign">DarulHadeeth Foundation &nbsp;|&nbsp; দারুল হাদীছ মিডিয়া</p>':'<p class="appealSign">DarulHadeeth Foundation &nbsp;|&nbsp; দারুল হাদীছ মিডিয়া &nbsp;|&nbsp; <a href="tel:+8801730905928">'+esc(S('media_phone','০১৭৩০-৯০৫৯২৮'))+'</a><br><b>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</b><br>'+esc(S('address','কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০'))+'</p>')+'</div></div></section>'}
function svcContentHtml(content,desc){var txt=String(content||'').trim();if(!txt)return '<h3 class="pdH">সেবা সম্পর্কে</h3><p>'+esc(desc||'')+'</p>';var out='',inList=false;txt.split(/\n/).forEach(function(line){line=line.trim();if(!line){if(inList){out+='</ul>';inList=false}return}if(line.indexOf('## ')===0){if(inList){out+='</ul>';inList=false}out+='<h3 class="pdH">'+esc(line.slice(3))+'</h3>'}else if(line.indexOf('- ')===0){if(!inList){out+='<ul class="pdList">';inList=true}out+='<li>'+esc(line.slice(2))+'</li>'}else{if(inList){out+='</ul>';inList=false}out+='<p>'+esc(line)+'</p>'}});if(inList)out+='</ul>';return out}
function svcDetail(i){var list=svcList(),sv=list[i];var rel=list.map(function(x,j){return [x,j]}).filter(function(x){return x[1]!==i}).slice(0,4);
 var h=head(esc(sv[1]),'দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ — আমাদের সেবা সমূহ');
 h+='<section class="pdSec"><div class="wrap"><article class="card pdMain reveal"><div class="pdBody">'
 +'<span class="kicker svcTlSecKicker">✦ আমাদের সেবা ✦</span>'
 +'<p class="newsLead" style="margin-top:16px">'+esc(sv[2])+'</p>'
 +svcContentHtml(sv[5],sv[2])
 +'<p style="margin-top:26px"><a class="btn" href="'+esc(sv[3])+'"'+extAttrs(sv[3])+'>সংশ্লিষ্ট পেজ দেখুন →</a> <a class="btn gold" href="/contact">যোগাযোগ করুন</a> <a class="btn ghost" href="/departments">সব সেবা</a></p>'
 +'</div></article>'+shareBox()
 +sec('আরও সেবা সমূহ','','<div class="svcTl svcTlRel reveal"><div class="svcTlCol">'+rel.map(function(x){return svcTlRow(x[0],x[1])}).join('')+'</div></div>',0,'✦ আমাদের সেবা ✦',null,'svcTlSec svcRelSec')
 +'</div></section>';return h}
function servicesSection(alt,compact){return sec('আমাদের সেবা সমূহ',compact?'':'দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ-এর সেবা সমূহ',svcTimeline()+(compact?'<p class="appealSign" style="color:#065F46"><b>'+esc(S('youth_library','কামদেবপুর যুব কল্যাণ সংঘ ও পাঠাগার'))+'</b></p>':'<p class="appealSign" style="color:#065F46"><b>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</b><br>'+esc(S('youth_library','কামদেবপুর যুব কল্যাণ সংঘ ও পাঠাগার'))+'</p>'),alt,'✦ আমাদের সেবা ✦',null,'svcTlSec')}
var ACT_DETAIL=[["দাওয়াহ প্রচার", "এটি আমাদের সব কার্যক্রমের মূল ভিত্তি। সর্বশ্রেণী ও সর্বস্তরের মানুষের কাছে পবিত্র কুরআন ও সহীহ হাদীছের দাওয়াত পৌঁছে দেওয়া এবং বিশুদ্ধ আক্বীদা ও আমল সম্পর্কে সাধারণ মানুষকে সচেতন করাই এই কার্যক্রমের লক্ষ্য।", "মসজিদ ও মাহফিলে আলোচনা, দ্বীনি ক্লাস ও হালাকা, বই ও লিফলেটের মাধ্যমে প্রচার, সামাজিক যোগাযোগমাধ্যম ও ভিডিওর মাধ্যমে অনলাইন দাওয়াহ এবং ব্যক্তিগত পর্যায়ে দ্বীনের কথা পৌঁছে দেওয়ার চেষ্টা। মুহাদ্দেসীনের মাসলাক অনুসরণে কুরআন ও সহীহ হাদীছের সঠিক অনুবাদ ও ব্যাখ্যা মানুষের কাছে তুলে ধরার দিকেও গুরুত্ব দেওয়া হয়।", "এলাকার সর্বস্তরের মানুষ — যুবক, ছাত্র, অভিভাবক ও সাধারণ মুসলিম; অনলাইনের মাধ্যমে দূর-দূরান্তের মানুষও এই দাওয়াহ থেকে উপকৃত হতে পারেন।", "সারা বছর নিয়মিতভাবে — সাপ্তাহিক ও মাসিক আয়োজন, বিশেষ উপলক্ষে বড় আয়োজন এবং অনলাইনে প্রতিনিয়ত।", "ভিডিও দেখুন", "/video"], ["সমাজ কল্যাণ", "দ্বীনের শিক্ষা শুধু ইবাদতের মধ্যে সীমাবদ্ধ নয় — মানুষের সেবাও এর গুরুত্বপূর্ণ অংশ। নিঃস্ব, অসহায় ও দুর্গত মানুষের পাশে দাঁড়ানো আমাদের অন্যতম প্রধান কার্যক্রম।", "শীতার্ত মানুষের জন্য শীতবস্ত্র বিতরণ, অসহায় পরিবারের জন্য খাদ্য ও আর্থিক সহযোগিতা, রমজানে ইফতার ও খাদ্য সহযোগিতা, ঈদ উপলক্ষে উপহার বিতরণ এবং জরুরি প্রয়োজনে এলাকার দুস্থ মানুষের পাশে দাঁড়ানোর চেষ্টা। প্রকৃত অভাবী মানুষকে খুঁজে বের করে মর্যাদার সঙ্গে সাহায্য পৌঁছে দেওয়ার দিকে খেয়াল রাখা হয়।", "এলাকার শীতার্ত, দরিদ্র, বিধবা, এতিম ও অসহায় পরিবারসমূহ।", "শীত মৌসুম, রমজান ও ঈদসহ বিশেষ উপলক্ষে; এ ছাড়া সারা বছর প্রয়োজন অনুযায়ী।", "মানবিক প্রকল্প দেখুন", "/projects"], ["কুইজ প্রতিযোগিতা", "শিক্ষার্থীদের দ্বীনি জ্ঞান অর্জনে উৎসাহিত করা এবং বই পড়ার অভ্যাস গড়ে তোলার জন্য গ্রন্থপাঠ ও সাংস্কৃতিক প্রতিযোগিতার আয়োজন করা হয়। দারুল হাদীছ কুইজ প্রতিযোগিতা বিভাগ ও সাহিত্য ও সাংস্কৃতিক বিভাগ এই কার্যক্রম পরিচালনা করে।", "কুরআন, হাদীস, সীরাত ও ইসলামি ইতিহাস বিষয়ে কুইজ প্রতিযোগিতা, নির্ধারিত বইয়ের ওপর গ্রন্থপাঠ প্রতিযোগিতা, কিরাত, হামদ-নাত, বক্তৃতা ও রচনা প্রতিযোগিতাসহ নানা সাংস্কৃতিক আয়োজন। বিজয়ীদের বই, সনদ ও ক্রেস্ট দিয়ে পুরস্কৃত করা হয়।", "স্কুল, মাদ্রাসা ও কোচিংয়ের শিক্ষার্থীরা — বিশেষ করে কিশোর ও তরুণ প্রজন্ম।", "বছরের বিভিন্ন সময়ে, বিশেষ করে শিক্ষাবর্ষের উপযুক্ত সময় ও বিশেষ দিবস উপলক্ষে।", "শিক্ষা কার্যক্রম দেখুন", "/education"], ["প্রচার বিভাগ", "সব মানুষ মাহফিলে আসতে পারেন না, সবাই বইও পড়েন না — কিন্তু একটি ছোট লিফলেট বা দেয়ালের ব্যানার অনেক মানুষের কাছে দ্বীনের একটি গুরুত্বপূর্ণ বার্তা পৌঁছে দিতে পারে। দারুল হাদীছ প্রচার বিভাগ এই কাজটি করে থাকে।", "বিভিন্ন গুরুত্বপূর্ণ ইস্যু ও বিষয়কে কেন্দ্র করে লিফলেট, ব্যানার ও প্রচারপত্র তৈরি ও প্রকাশ করা হয় — যেমন আক্বীদা ও আমলের মৌলিক শিক্ষা, সালাতের সঠিক পদ্ধতি, রমজান ও ঈদের বিধান, শিরক-বিদআত থেকে সতর্কতা এবং সমসাময়িক দ্বীনি বিষয়। মাহফিল, সম্মেলন ও বই বিতরণের সময় এগুলো বিতরণ করা হয়।", "সাধারণ পাঠক, পথচারী ও এলাকার সর্বস্তরের মানুষ।", "বিষয় ও উপলক্ষ অনুযায়ী সারা বছর; রমজান, ঈদ ও বড় আয়োজনের আগে বিশেষভাবে।", "দাওয়াহ প্রকাশনা দেখুন", "/publications"], ["সেমিনার আয়োজন", "কিছু বিষয় আছে যেগুলো সংক্ষিপ্ত আলোচনায় পরিষ্কার হয় না — গভীরভাবে বোঝার জন্য দরকার বিস্তারিত আলোচনা ও প্রশ্নোত্তরের সুযোগ। এজন্য বিভিন্ন গুরুত্বপূর্ণ বিষয়ে সেমিনারের ব্যবস্থা গ্রহণ করা হয়।", "আক্বীদা, ফিকহ, পরিবার, যুবসমাজের সমস্যা, শিক্ষা ও সমসাময়িক বিষয়ে অভিজ্ঞ আলেম ও শিক্ষকদের দিয়ে সেমিনার আয়োজন করা হয়। মূল আলোচনার পাশাপাশি অংশগ্রহণকারীদের প্রশ্নের উত্তর দেওয়ার ব্যবস্থা থাকে।", "ছাত্র, যুবক, শিক্ষক, অভিভাবক ও দ্বীনি জ্ঞান অর্জনে আগ্রহী সবাই।", "প্রয়োজন ও বিষয়ের গুরুত্ব অনুযায়ী বছরের বিভিন্ন সময়ে।", "সর্বশেষ খবর ও আয়োজন", "/news"], ["বার্ষিক মাহফিল", "প্রত্যেক বছর ইসলামী মাহফিল ও প্রশ্নোত্তরের আয়োজন করা আমাদের অন্যতম বড় কার্যক্রম। এই আয়োজনে এলাকার মানুষ একসঙ্গে বসে কুরআন ও সহীহ হাদীসের আলোচনা শোনেন এবং নিজেদের দ্বীনি প্রশ্নের উত্তর জানতে পারেন।", "দেশের বিজ্ঞ আলেমদের আমন্ত্রণ জানিয়ে আলোচনা, কুরআন তিলাওয়াত, হামদ-নাত এবং শেষে প্রশ্নোত্তর পর্বের আয়োজন করা হয়। মাহফিল উপলক্ষে বই ও লিফলেট বিতরণেরও ব্যবস্থা থাকে। ইসলামী মহাসম্মেলনের মতো বড় আয়োজনেও ফাউন্ডেশন সহযোগিতা করে থাকে।", "কামদেবপুর ও আশপাশের এলাকার সর্বস্তরের মানুষ — পুরুষ ও মহিলা, যুবক ও বয়স্ক সবাই।", "প্রতিবছর নির্দিষ্ট সময়ে; তারিখ ও স্থান আগে থেকে প্রচার করা হয়।", "আয়োজনের খবর দেখুন", "/news"], ["বই বিতরণ", "বিশুদ্ধ দ্বীনি জ্ঞান মানুষের ঘরে ঘরে পৌঁছে দেওয়ার সবচেয়ে স্থায়ী মাধ্যম হলো বই। দারুল হাদীছ প্রকাশনা বিভাগের মাধ্যমে মৌলিক গ্রন্থ প্রকাশ ও জরুরি পুস্তকের বঙ্গানুবাদ প্রকাশের কাজ করা হয়, আর গুরুত্বপূর্ণ বই বিনামূল্যে বিতরণ করা হয়।", "সালাত শিক্ষা, আক্বীদা ও মৌলিক দ্বীনি শিক্ষার বই প্রকাশ; মাহফিল, সেমিনার, কুইজ প্রতিযোগিতা ও শিক্ষাপ্রতিষ্ঠানে বই বিতরণ; মসজিদ ও পাঠাগারে বই পৌঁছে দেওয়া। যারা বই কিনতে পারেন না, তাদের হাতে বিনামূল্যে বই তুলে দেওয়াই মূল উদ্দেশ্য।", "শিক্ষার্থী, যুবক, মসজিদের মুসল্লি, পাঠক ও দ্বীনি জ্ঞান অর্জনে আগ্রহী সবাই।", "সারা বছর; মাহফিল ও বিশেষ আয়োজনে বড় পরিসরে।", "দাওয়াহ প্রকাশনা দেখুন", "/publications"], ["মাসিক দাওয়াহ", "একবারের আলোচনায় মানুষের জীবনে স্থায়ী পরিবর্তন আসে না — দরকার নিয়মিত স্মরণ করিয়ে দেওয়া। এজন্য বিজ্ঞ আলেমদের মাধ্যমে মাসিক দাওয়াতি কার্যক্রম পরিচালনা করা হয়।", "প্রতি মাসে নির্দিষ্ট বিষয়ে আলোচনা সভা, মসজিদভিত্তিক বয়ান, যুবক ও ছাত্রদের জন্য বিশেষ হালাকা এবং এলাকার বিভিন্ন জায়গায় দাওয়াতি সফরের আয়োজন করা হয়। আক্বীদা, সালাত, রোজা, যাকাত, পরিবার ও চরিত্র গঠনের বিষয়গুলো ধারাবাহিকভাবে আলোচনা করা হয়।", "এলাকার মুসল্লি, যুবক, ছাত্র ও সাধারণ মানুষ।", "প্রতি মাসে নিয়মিতভাবে।", "আয়োজনের খবর", "/news"], ["প্রশ্নোত্তর সেবা", "দ্বীনের বিষয়ে অনেকের মনেই নানা প্রশ্ন থাকে — সালাত, রোজা, যাকাত, পরিবার, ব্যবসা-বাণিজ্যসহ দৈনন্দিন জীবনের মাসআলা। সঠিক উত্তর না জানার কারণে অনেকে ভুল আমল করে ফেলেন। এজন্য অভিজ্ঞ আলেমদের মাধ্যমে প্রশ্নোত্তরের ব্যবস্থা করা হয়।", "ইসলামিক প্রশ্নোত্তর সমাধান সেন্টার ও দারুল হাদীছ ফৎওয়া হটলাইনের মাধ্যমে প্রশ্ন গ্রহণ ও উত্তর দেওয়া হয়। মাহফিল ও সেমিনারেও সরাসরি প্রশ্ন করার সুযোগ থাকে। কুরআন ও সহীহ হাদীসের দলিলের ভিত্তিতে সহজ ভাষায় বুঝিয়ে দেওয়ার চেষ্টা করা হয়।", "দ্বীনি মাসআলায় সঠিক দিকনির্দেশনা খোঁজা সবাই — এলাকার মানুষের পাশাপাশি অনলাইনে দূরের মানুষও।", "নিয়মিত; হটলাইন ও পেজের মাধ্যমে যোগাযোগ করলেই প্রশ্ন করা যায়।", "প্রশ্ন করুন", "/contact"]];
function actDetail(i){var list=actList(),a=list[i],d=ACT_DETAIL[i]||['আমাদের কার্যক্রম',a[2],a[2],'সর্বস্তরের মানুষ','সারা বছর নিয়মিত','সব কার্যক্রম','/activities'];var rel=list.map(function(x,j){return [x,j]}).filter(function(x){return x[1]!==i}).slice(0,4);
 var h=head('কার্যক্রম সমূহ','শিক্ষা, দাওয়াহ, প্রকাশনা, মানবিক সেবা ও মিডিয়া');
 h+='<section class="pdSec"><div class="wrap"><article class="card pdMain actMain reveal"><div class="actHero"><span class="kicker">✦ '+esc(d[0])+' ✦</span><div class="actHeroIcon">'+esc(a[0])+'</div><h2 class="pdH">'+esc(a[1])+'</h2><p class="newsLead">'+esc(a[2])+'</p></div><div class="pdBody">'
 +(a[4]?svcContentHtml(a[4],a[2]):('<h3 class="pdH">কার্যক্রম সম্পর্কে</h3><p>'+esc(d[1])+'</p><h3 class="pdH">কী করা হয়</h3><p>'+esc(d[2])+'</p><h3 class="pdH">কারা উপকৃত হন</h3><p>'+esc(d[3])+'</p><h3 class="pdH">কখন করা হয়</h3><p>'+esc(d[4])+'</p>'))
 +'<p style="margin-top:26px"><a class="btn" href="'+esc(d[6])+'">'+esc(d[5])+' →</a> <a class="btn gold" href="/donate">🤲 অনুদান করুন</a> <a class="btn ghost" href="/activities">সব কার্যক্রম</a></p></div></article>'+shareBox()
 +sec('আরও কার্যক্রম','','<div class="grid actGrid">'+rel.map(function(x){return actCard(x[0],x[1])}).join('')+'</div>',0,'✦ আমাদের কার্যক্রম ✦')
 +'</div></section>';return h}
function activitiesSection(alt,compact){return sec('কার্যক্রম সমূহ',compact?'':'দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ-এর কার্যক্রম','<div class="grid actGrid">'+actList().map(actCard).join('')+'</div>',alt,compact?'✦ আমাদের কার্যক্রম ✦':undefined)}
function goalsSection(alt,compact){return sec('লক্ষ্য ও উদ্দেশ্য',compact?'':'দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ-এর লক্ষ্য ও উদ্দেশ্য','<div class="grid">'+goalList().map(goalCard).join('')+'</div>'+(compact?'':'<p style="text-align:center;margin-top:18px"><b>'+esc(S('address','কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০'))+'</b><br>মোবাঃ <a href="tel:+8801730905928">'+esc(S('media_phone','০১৭৩০-৯০৫৯২৮'))+'</a></p>'),alt,compact?'✦ আমাদের লক্ষ্য ✦':undefined)}
/* ===== About page: section-wise, no cards (badge + title + description + button) ===== */
function bnDigits(s){return String(s==null?'':s).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d]})}
function aboutSec(badge,title,body,btnText,btnHref,alt,cls){
 return '<section class="aboutSec'+(alt?' aboutAlt':'')+(cls?' '+cls:'')+'"><div class="wrap aboutWrap">'
 +'<div class="aboutHead reveal"><span class="aboutBadge">✦ '+badge+' ✦</span><h2>'+title+'</h2></div>'
 +'<div class="aboutBody reveal">'+body+'</div>'
 +(btnText?'<p class="aboutBtnRow reveal"><a class="btn aboutBtn" href="'+btnHref+'">'+btnText+' →</a></p>':'')
 +'</div></section>'}
function aboutList(items,cols){return '<ol class="aboutList'+(cols?' cols'+cols:'')+'">'+items.map(function(it,i){
 return '<li><span class="aboutNum">'+bn(i+1)+'</span><span class="aboutItemText">'+it+'</span></li>'}).join('')+'</ol>'}
function aboutPage(){
 var h='<div class="pageHero aboutHero"><div class="wrap"><span class="crumb">🏠 হোম &nbsp;›&nbsp; আমাদের সম্পর্কে</span>'
 +'<h1>'+esc(S('site_name','দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ'))+'</h1>'
 +'<p>'+esc(S('slogan','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে'))+' পরিচালিত শিক্ষা, গবেষণা, দাওয়াহ ও সমাজ-সংস্কারমূলক ধর্মীয় প্রতিষ্ঠান।</p>'
 +'<div class="archLine"></div></div></div>';
 /* ১ পরিচিতি */
 var intro1=S('about_intro_1','দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ দিনাজপুর জেলার বিরল উপজেলাভিত্তিক একটি শিক্ষা, গবেষণা, দাওয়াহ ও সমাজ-সংস্কারমূলক ধর্মীয় প্রতিষ্ঠান। আমরা বিশ্বাস করি, ব্যক্তি ও সমাজের প্রকৃত সংস্কার সম্ভব আল্লাহর অহির সঠিক জ্ঞান, বিশুদ্ধ আকীদা, সৎ আমল ও উত্তম চরিত্রের মাধ্যমে।');
 var intro2=S('about_intro_2','');
 var intro2Html=intro2?esc(intro2):'সেই লক্ষ্যেই আমরা বই প্রকাশ ও বিনামূল্যে বিতরণ, শিক্ষামূলক আয়োজন, কুইজ প্রতিযোগিতা, ইসলামি সম্মেলন, অনলাইন দাওয়াহ এবং শীতার্ত ও অসহায় মানুষের জন্য মানবিক সহযোগিতার কাজ করে যাচ্ছি। পবিত্র কুরআন ও সহীহ হাদীসের বিশুদ্ধ জ্ঞান মানুষের কাছে পৌঁছে দেওয়া, সঠিক আকীদা ও আমলের প্রতি সচেতনতা তৈরি করা, যুব ও ছাত্রসমাজকে উত্তম চরিত্রে গড়ে তোলা এবং অসহায় মানুষের সেবা করাই আমাদের কাজের প্রধান দিক। প্রতিষ্ঠানটি <b>'+esc(S('youth_library','কামদেবপুর যুব কল্যাণ সংঘ ও পাঠাগার'))+'</b>-এর সঙ্গেও সম্পৃক্ত।';
 h+='<section class="aboutSec aboutIntroSec"><div class="wrap aboutIntroGrid">'
  +'<div class="aboutIntroText"><div class="aboutHead reveal"><span class="aboutBadge">✦ আমাদের পরিচিতি ✦</span><h2>'+esc(S('about_intro_title','কুরআন ও সহীহ হাদীসের আলোকে জীবন ও সমাজ গড়া'))+'</h2></div>'
  +'<div class="aboutBody reveal"><p>'+esc(intro1)+'</p><p>'+intro2Html+'</p></div>'
  +'<p class="aboutBtnRow reveal"><a class="btn aboutBtn" href="/activities">আমাদের কার্যক্রম দেখুন →</a></p></div>'
  +'<div class="aboutIntroMedia reveal"><span class="aboutIntroGlow" aria-hidden="true"></span><span class="aboutIntroRing" aria-hidden="true"></span>'
  +'<figure class="aboutIntroArch"><img src="'+esc(S('about_intro_image','/img/about-intro.webp'))+'" onerror="this.onerror=null;this.src=\'/img/about-intro.webp\'" alt="মসজিদ, পবিত্র কুরআন ও ইসলামি বই — দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশের পরিচিতি" width="760" height="1111" loading="eager"><span class="aboutIntroShade" aria-hidden="true"></span>'
  +'<figcaption class="aboutIntroCaption"><img src="/img/logo.webp" alt="" width="54" height="54" loading="lazy" decoding="async"><span><b>শিক্ষা • দাওয়াহ • প্রকাশনা</b><small>মানবিক সেবায় নিয়োজিত</small></span></figcaption></figure>'
  +'<span class="aboutIntroChip chipA">✦ <b>১৪টি</b> সেবা</span><span class="aboutIntroChip chipB">📚 বই বিতরণ</span>'
  +'</div></div></section>';
 /* ২ আহ্বান */
 var pts=[S('appeal_1','সত্য প্রকাশে ও প্রতিষ্ঠায় সর্বদা অবিচল থাকুন।'),S('appeal_2','তরুণ প্রজন্ম এগিয়ে চল মহা সত্যের সন্ধানে, এ জাতি তোমার অপেক্ষায়।'),S('appeal_3','এসো হে যুবক! কুরআন ও সহীহ হাদীছের পথে হৃদয়ে জ্বালো অহি-র আলো যদি চাও জান্নাতে যেতে।')];
 h+=aboutSec('আমাদের আহ্বান',esc(S('appeal_title','দেশবাসীর প্রতি আমাদের আহ্বান')),
  '<ul class="aboutAppeal">'+pts.map(function(p){return '<li><span class="appealDiamond">🔹</span><span>'+esc(p)+'</span></li>'}).join('')+'</ul>',
  'স্বেচ্ছাসেবী হোন','/volunteer',1);
 /* ৩ লক্ষ্য */
 h+=aboutSec('আমাদের লক্ষ্য','লক্ষ্য ও উদ্দেশ্য',
  aboutList(goalList().map(function(g){return esc(g)}),2),'বিস্তারিত লক্ষ্য দেখুন','/goals',0);
 /* ৪ সেবা */
 h+=aboutSec('আমাদের সেবা','সেবা সমূহ',
  svcTimeline(),'সব সেবা ও বিভাগ দেখুন','/departments',1,'aboutSvcSec');
 /* ৫ কার্যক্রম */
 h+=aboutSec('আমাদের কার্যক্রম','কার্যক্রম সমূহ',
  aboutList(actList().map(function(a){return esc(a[2]||a[1])}),2),'সব কার্যক্রম দেখুন','/activities',0);
 /* ৬ পরিসংখ্যান */
 var stats=[['📚',S('stat_books','৩,০০০+'),'বই বিতরণ'],['🤲',S('stat_people','২,৫০০+'),'উপকারভোগী'],['🧣',S('stat_winter','৫০০+'),'শীতবস্ত্র পাওয়া পরিবার'],['🎓',S('stat_students','১,০০০+'),'শিক্ষার্থী'],['💚',S('stat_volunteers','২৫'),'স্বেচ্ছাসেবী'],['🌐',S('stat_followers','১০,০০০+'),'অনলাইন অনুসারী']];
 h+=aboutSec('এক নজরে','আমাদের অর্জন এক নজরে',
  '<div class="aboutStats">'+stats.map(function(s){
   var raw=String(s[1]).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)});
   var num=parseFloat(raw.replace(/[^0-9.]/g,''))||0;
   var suffix=/\+/.test(raw)?'+':'';
   return '<div class="aboutStat"><span class="aboutStatIcon" aria-hidden="true">'+s[0]+'</span><b class="aboutStatNum" data-count="'+num+'" data-suffix="'+suffix+'">'+esc(bnDigits(s[1]))+'</b><span class="aboutStatLabel">'+s[2]+'</span></div>'}).join('')+'</div>',
  'আমাদের প্রকল্প দেখুন','/projects',1,'aboutStatsSec');
 /* ৭ পরিচালক */
 h+=aboutSec('পরিচালকের বাণী',esc(S('director_name','এম ওমর ফারুক'))+' — '+esc(S('director_title','প্রতিষ্ঠাতা ও পরিচালক')),
  '<blockquote class="aboutQuote">“'+esc(S('director_message','আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা। জ্ঞান, আমল, চরিত্র ও মানবসেবার সমন্বয়ে একটি আল্লাহভীরু প্রজন্ম তৈরি করাই আমাদের প্রচেষ্টা। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা আমাদের এই পথচলাকে এগিয়ে নেবে, ইনশাআল্লাহ।'))+'”</blockquote>'
  +'<p class="aboutEdu">কামিল মাস্টার্স প্রথম শ্রেণি, হাদীস বিভাগ, ইসলামি আরবি বিশ্ববিদ্যালয়, ঢাকা।</p>',
  'পরিচালক সম্পর্কে জানুন','/director',0);
 /* ৮ কমিটি — card carousel + developer credit card */
 var commCards=(D.committee||[]).map(function(c,ci){
  var hasName=c.name&&c.name!=='নাম শীঘ্রই প্রকাশিত হবে';
  var photo=c.photo||'/img/committee-avatar.webp';
  return '<article class="commCard cardClickable"><a class="cardLink" href="/committee/'+(ci+1)+'" aria-label="'+esc(hasName?c.name:c.designation)+' — বিস্তারিত"></a>'
   +'<span class="commNum">'+bn(ci+1)+'</span>'
   +'<span class="commPhoto"><img src="'+esc(photo)+'" alt="'+esc(hasName?c.name:'পরিচালনা কমিটির সদস্য')+'" width="560" height="560" loading="lazy" decoding="async"></span>'
   +'<h3>'+esc(hasName?c.name:'নাম শীঘ্রই প্রকাশিত হবে')+'</h3>'
   +'<p class="commRole">'+esc(c.designation)+'</p>'
   +(c.duty?'<p class="commDuty">'+esc(c.duty)+'</p>':'')
   +'<span class="commGo">বিস্তারিত →</span></article>'}).join('');
 var devCard='<article class="commCard commDevCard"><a class="cardLink" href="https://fsnoman.me" target="_blank" rel="noopener" aria-label="Noman (FS Noman) — fsnoman.me"></a>'
  +'<span class="commNum">✦</span>'
  +'<span class="commPhoto"><img src="'+esc(S('developer_image','/img/developer-noman.webp'))+"'"+'" alt="Noman (FS Noman), Web Developer" width="360" height="360" loading="lazy" decoding="async"></span>'
  +'<h3>Noman (FS Noman)</h3>'
  +'<p class="commRole">ওয়েবসাইট তৈরি করেছেন — Web Developer</p>'
  +'<p class="commDuty">মানুষের কল্যাণ ও ইসলামী দাওয়াতের স্বার্থে তৈরি</p>'
  +'<span class="commGo">fsnoman.me →</span></article>';
 h+=aboutSec('আমাদের কমিটি','পরিচালনা কমিটি',
  '<div class="commCarousel"><button type="button" class="commArrow commPrev" aria-label="আগের কমিটি সদস্য">‹</button>'
  +'<div class="commTrack" tabindex="0" aria-label="পরিচালনা কমিটির সদস্যগণ">'+commCards+devCard+'</div>'
  +'<button type="button" class="commArrow commNext" aria-label="পরের কমিটি সদস্য">›</button>'
  +'<div class="commDots" aria-label="কমিটি ক্যারোজেল পেজ"></div></div>',
  'সব কমিটি দেখুন','/committee',1,'aboutCommSec');
 /* ৯ যোগাযোগ */
 h+=aboutSec('যোগাযোগ করুন','যোগাযোগের তথ্য',
  '<ul class="aboutContact">'
  +'<li><b>ঠিকানা:</b> '+esc(S('address','কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০'))+'</li>'
  +'<li><b>মোবাইল:</b> <a href="tel:+8801744976077">'+esc(S('mobile','০১৭৪৪-৯৭৬০৭৭'))+'</a>; <a href="tel:+8801944976077">'+esc(S('mobile2','০১৯৪৪-৯৭৬০৭৭'))+'</a></li>'
  +'<li><b>দারুল হাদীছ মিডিয়া:</b> <a href="tel:+8801730905928">'+esc(S('media_phone','০১৭৩০-৯০৫৯২৮'))+'</a></li>'
  +'<li><b>সম্পৃক্ত প্রতিষ্ঠান:</b> '+esc(S('youth_library','কামদেবপুর যুব কল্যাণ সংঘ ও পাঠাগার'))+'</li>'
  +'<li><b>অফিস সময়:</b> '+esc(S('office_time','শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা'))+'</li>'
  +'</ul>','যোগাযোগ পেজে যান','/contact',0);
 /* ১০ CTA */
 h+='<section class="aboutSec aboutCta"><div class="wrap aboutWrap">'
  +'<div class="aboutHead reveal"><span class="aboutBadge">✦ সহযোগিতা করুন ✦</span><h2>'+esc(S('about_cta_title','এই দাওয়াহ ও মানবসেবার কাজে আপনিও শরিক হোন'))+'</h2></div>'
  +'<div class="aboutBody reveal"><p>'+esc(S('about_cta_text','আপনার অনুদান, দোয়া ও সহযোগিতায় বই প্রকাশ ও বিনামূল্যে বিতরণ, শিক্ষা কার্যক্রম এবং শীতার্ত ও অসহায় মানুষের সেবা এগিয়ে যাবে, ইনশাআল্লাহ। মাসিক দাতা হয়ে নিয়মিত এই কাজের পাশে দাঁড়াতে পারেন।'))+'</p></div>'
  +'<p class="aboutBtnRow reveal"><a class="btn gold aboutBtn" href="/donate">অনুদান করুন →</a><a class="btn aboutBtn aboutBtnGhost" href="/monthly-donor">মাসিক দাতা হোন →</a></p>'
  +'</div></section>';
 /* ১১ শেয়ার */
 h+=aboutSec('শেয়ার করুন','এই পেজটি শেয়ার করুন',
  '<p>দাওয়াহর এই বার্তা আরও মানুষের কাছে পৌঁছে দিতে পেজটি Facebook, WhatsApp, Telegram ও অন্যান্য মাধ্যমে শেয়ার করুন।</p>'+shareBox(1),
  '','',1,'aboutShare');
 return h;
}

function initCarousels(){
 document.querySelectorAll('.hRow,.commTrack').forEach(function(el){
  if(el.dataset.dragInit)return;el.dataset.dragInit='1';
  var down=false,sx=0,sl=0,moved=false;
  el.addEventListener('pointerdown',function(e){
   if(e.pointerType!=='mouse')return;
   down=true;moved=false;sx=e.clientX;sl=el.scrollLeft;el.classList.add('dragging');
  });
  window.addEventListener('pointermove',function(e){
   if(!down)return;var dx=e.clientX-sx;
   if(Math.abs(dx)>6)moved=true;
   if(moved){el.scrollLeft=sl-dx;e.preventDefault()}
  },{passive:false});
  window.addEventListener('pointerup',function(){
   if(!down)return;down=false;el.classList.remove('dragging');
   if(moved){var block=function(ev){ev.preventDefault();ev.stopPropagation();el.removeEventListener('click',block,true)};
    el.addEventListener('click',block,true);setTimeout(function(){el.removeEventListener('click',block,true)},80)}
  });
  el.addEventListener('wheel',function(e){
   if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return; /* trackpad horizontal: native */
   if(e.shiftKey||Math.abs(e.deltaY)>0){
    var max=el.scrollWidth-el.clientWidth;
    if(max>0&&((e.deltaY>0&&el.scrollLeft<max-1)||(e.deltaY<0&&el.scrollLeft>0))){
     e.preventDefault();el.scrollLeft+=e.deltaY;
    }
   }
  },{passive:false});
  el.addEventListener('dragstart',function(e){e.preventDefault()});
 });
}
window.hCardW=function(el){if(!el||!el.children[0])return 360;return el.children[1]?el.children[1].offsetLeft-el.children[0].offsetLeft:el.children[0].getBoundingClientRect().width};
window.hDots=function(id){var el=document.getElementById(id);if(!el)return;var i=Math.max(0,Math.min(el.children.length-1,Math.round(el.scrollLeft/window.hCardW(el))));var wrap=el.parentNode;var dots=wrap.querySelectorAll('.hDot');for(var j=0;j<dots.length;j++)dots[j].classList.toggle('on',j===i);var pv=wrap.querySelector('.hPrev'),nx=wrap.querySelector('.hNext');if(pv)pv.classList.toggle('dim',i===0);if(nx)nx.classList.toggle('dim',i>=el.children.length-1)};
window.hGo=function(id,i){var el=document.getElementById(id);if(el)el.scrollTo({left:i*window.hCardW(el),behavior:'smooth'})};
window.hScroll=function(id,dir){var el=document.getElementById(id);if(!el)return;var i=Math.round(el.scrollLeft/window.hCardW(el))+dir;i=Math.max(0,Math.min(el.children.length-1,i));window.hGo(id,i)};
function home(){
 /* distinct card images across the homepage: never repeat the same photo */
 var usedImg={};
 var IMG_POOL=['/img/gallery/g001.webp','/img/gallery/g007.webp','/img/gallery/g008.webp','/img/gallery/g009.webp','/img/gallery/g010.webp','/img/gallery/g052.webp','/img/gallery/g110.webp','/img/gallery/g111.webp','/img/gallery/g376.webp','/img/gallery/g044.webp','/img/gallery/g012.webp','/img/gallery/g014.webp','/img/gallery/g015.webp','/img/gallery/g025.webp','/img/gallery/g026.webp','/img/gallery/g027.webp','/img/gallery/g035.webp','/img/gallery/g037.webp','/img/gallery/g041.webp','/img/gallery/g050.webp'];
 function dimg(o){var src=imgFor(o);if(src==='/img/logo.webp'||usedImg[src]){for(var i=0;i<IMG_POOL.length;i++){if(!usedImg[IMG_POOL[i]]){src=IMG_POOL[i];break}}}usedImg[src]=1;return src}
 function row(id,cards,label){var n=(cards.match(/<article/g)||[]).length;var dots='';for(var i=0;i<n;i++)dots+='<button type="button" class="hDot'+(i===0?' on':'')+'" onclick="hGo(\''+id+'\','+i+')" aria-label="'+label+' '+(i+1)+' নম্বর কার্ড"></button>';return '<div class="hRowWrap"><button type="button" class="hArrow hPrev dim" onclick="hScroll(\''+id+'\',-1)" aria-label="'+label+' — আগেরগুলো দেখুন"><svg class="hChev" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 4.5 8 12l7.5 7.5" stroke="#fff3c4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".85" transform="translate(-.7,-.7)"/></svg></button><div class="hRow" id="'+id+'" tabindex="0" onscroll="hDots(\''+id+'\')" aria-label="'+label+' (পাশে সরিয়ে দেখুন)">'+cards+'</div><button type="button" class="hArrow hNext" onclick="hScroll(\''+id+'\',1)" aria-label="'+label+' — পরেরগুলো দেখুন"><svg class="hChev" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 4.5 16 12l-7.5 7.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 4.5 16 12l-7.5 7.5" stroke="#fff3c4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".85" transform="translate(-.7,-.7)"/></svg></button><div class="hDots" aria-hidden="false">'+dots+'</div></div>'}
 function seeAll(href,text){return '<p class="seeAllRow"><a class="btn" href="'+href+'">'+text+' →</a></p>'}
 /* hero: short text, buttons in first screen, slogan once (h1) */
 var h='<div class="hero"><div class="heroPattern"></div><div class="wrap reveal heroGrid"><div><div class="bismillah">বিসমিল্লাহির রাহমানির রাহীম</div><h1>'+esc(S('hero_title','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে'))+'</h1><p>'+esc(S('hero_subtitle','কুরআন ও সহীহ হাদীসের আলোকে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত একটি দ্বীনি প্রতিষ্ঠান। শিশু-কিশোর ও যুবসমাজের মাঝে বিশুদ্ধ আকীদা, সঠিক আমল ও উত্তম চরিত্র গড়ে তোলা, বিনামূল্যে বই বিতরণ এবং অসহায় মানুষের পাশে দাঁড়ানোই আমাদের অঙ্গীকার — কামদেবপুর, বিরল, দিনাজপুর থেকে সারা দেশে, ইনশাআল্লাহ।'))+'</p><div class="heroBtns"><a class="btn heroPrimary" href="'+esc(S('hero_btn1_link','#activities'))+'">'+esc(S('hero_btn1_text','কার্যক্রম দেখুন'))+'</a><a class="btn gold" href="'+esc(S('hero_btn2_link','/donate'))+'">'+esc(S('hero_btn2_text','🤲 অনুদান করুন'))+'</a></div></div><div class="heroImgWrap"><span class="heroHalo" aria-hidden="true"></span><span class="heroParticles" id="heroParticles" aria-hidden="true"></span><span class="heroRing2" aria-hidden="true"></span><span class="heroOrbit" aria-hidden="true"><i></i><i></i><i></i></span><span class="heroSpark" aria-hidden="true"></span><img class="heroImg" src="/img/logo-384.webp" alt="দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ (DHIFB) লোগো" width="512" height="512" fetchpriority="high" decoding="async"><span class="heroShine" aria-hidden="true"></span><span class="heroShadow" aria-hidden="true"></span></div></div></div>';
 /* intro: arch photo (no duplicate logo) */
 h+='<section class="introSec" id="about"><div class="wrap"><div class="introGrid">'
 +'<div class="introArch reveal"><span class="introArchPattern" aria-hidden="true"></span><span class="introArchGlow" aria-hidden="true"></span>'
 +thumbImg('introArchImg',S('about_intro_image','/img/about-intro.webp'),'মসজিদ, পবিত্র কুরআন ও ইসলামি বই — দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ')
 +'<h3>কুরআন ও সহীহ হাদীসের আলোকে</h3><p>শিক্ষা • দাওয়াহ • প্রকাশনা • মানবিক সেবা</p></div>'
 +'<div class="introText reveal"><span class="kicker introBadge">✦ আমাদের পরিচিতি ✦</span><h2>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ</h2><p>ব্যক্তি ও সমাজের প্রকৃত সংস্কার সম্ভব আল্লাহর অহির সঠিক জ্ঞান, বিশুদ্ধ আকীদা, সৎ আমল ও উত্তম চরিত্রের মাধ্যমে। সেই লক্ষ্যেই বই প্রকাশ ও বিনামূল্যে বিতরণ, শিক্ষা ও কুইজ, ইসলামি সম্মেলন, অনলাইন দাওয়াহ এবং শীতার্ত ও অসহায় মানুষের সেবায় আমরা কাজ করে যাচ্ছি।</p><a class="btn introBtn" href="/about">বিস্তারিত জানুন →</a></div>'
 +'</div></div></section>';
 /* appeal: compact 3 points + volunteer */
 h+=appealSection(1);
 /* services: Design 2I light timeline (2026-12-22, Noman) */
 if(S('show_services','1')!=='0')h+=sec('আমাদের সেবা সমূহ','দ্বীনি সেবা ও দাওয়াহর নানা বিভাগ',svcTimeline()+seeAll('/departments','সব সেবা দেখুন'),
   0,'✦ আমাদের সেবা ✦','services','lazySec svcTlSec');
 /* activities + goals: compact numbered lists, side by side */
 h+='<section class="alt lazySec" id="activities"><div class="wrap"><div class="agGrid">'
 +'<div class="agPanel reveal"><span class="kicker">✦ আমাদের কার্যক্রম ✦</span><h2>কার্যক্রম সমূহ</h2><ol class="agList">'
 +actList().map(function(a,i){return '<li><a href="'+esc(a[3])+'"'+extAttrs(a[3])+'><span class="agNum">'+bn(i+1)+'</span><span class="agText"><b>'+esc(a[1])+'</b><small>'+esc(a[2])+'</small></span><span class="agGo" aria-hidden="true">→</span></a></li>'}).join('')
 +'</ol><a class="btn" href="/activities">সব কার্যক্রম দেখুন →</a></div>'
 +'<div class="agPanel reveal"><span class="kicker">✦ আমাদের লক্ষ্য ✦</span><h2>লক্ষ্য ও উদ্দেশ্য</h2><ol class="agList">'
 +goalList().map(function(g,i){return '<li><span class="agRow"><span class="agNum">'+bn(i+1)+'</span><span class="agText"><b class="agGoal">'+esc(g)+'</b></span></span></li>'}).join('')
 +'</ol><a class="btn" href="/goals">সব লক্ষ্য দেখুন →</a></div>'
 +'</div></div></section>';
 /* stats: single settings source (same keys/fallbacks as About), icons + countup */
 var stats=[['📚','stat_books','৩,০০০+','বই বিতরণ'],['🤲','stat_people','২,৫০০+','উপকারভোগী'],['🧣','stat_winter','৫০০+','শীতবস্ত্র পাওয়া পরিবার'],['🎓','stat_students','১,০০০+','শিক্ষার্থী'],['💚','stat_volunteers','২৫','স্বেচ্ছাসেবী'],['🌐','stat_followers','১০,০০০+','অনলাইন অনুসারী']];
 h+='<section class="stats homeStatsSec lazySec"><div class="wrap"><div class="secHead reveal"><span class="kicker">✦ এক নজরে ✦</span><h2 class="homeStatsTitle">আমাদের অর্জন এক নজরে</h2></div><div class="homeStats">'
 +stats.map(function(st){var val=S(st[1],st[2]);
   var raw=String(val).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)});
   var num=parseFloat(raw.replace(/[^0-9.]/g,''))||0;
   var suffix=/\+/.test(raw)?'+':'';
   return '<div class="homeStat reveal"><span class="homeStatIcon" aria-hidden="true">'+st[0]+'</span><b class="homeStatNum" data-count="'+num+'" data-suffix="'+suffix+'">'+esc(bnDigits(val))+'</b><span class="homeStatLabel">'+st[3]+'</span></div>'}).join('')
 +'</div></div></section>';
 /* projects / news / publications: swipe carousels, distinct images */
 if(S('show_projects','1')!=='0')h+=sec('চলমান ও সাম্প্রতিক প্রকল্প','আপনার সহযোগিতায় এগিয়ে যাবে এই কাজগুলো।',
   row('rowProjects',D.projects.slice(0,6).map(function(p){return projCard(p,dimg(p))}).join(''),'প্রকল্প')
   +seeAll('/projects','সব প্রকল্প দেখুন'),0,'✦ আমাদের প্রকল্প ✦','projects','lazySec');
 /* director: bigger image, short quote */
 var dmsg=String(S('director_message','আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা।'));
 var dshort=dmsg.split('।')[0]+'।';
 h+=sec('পরিচালকের বাণী','','<div class="two directorHome"><div class="portrait reveal"><img class="faceImg directorBigImg" src="'+esc(S('director_photo','/img/director-photo.webp'))+'" alt="'+esc(S('director_name','এম ওমর ফারুক'))+'" width="285" height="310" loading="lazy" decoding="async"><h3 style="color:#f5d67b">'+esc(S('director_name','এম ওমর ফারুক'))+'</h3><p>'+esc(S('director_title','প্রতিষ্ঠাতা ও পরিচালক'))+'<br>কামিল মাস্টার্স (প্রথম শ্রেণি), হাদীস বিভাগ<br>ইসলামি আরবি বিশ্ববিদ্যালয়, ঢাকা</p></div><div class="reveal"><p class="quote">“'+esc(dshort)+'”</p><a class="btn" href="/director">পরিচালক সম্পর্কে জানুন →</a></div></div>',1,'✦ পরিচালকের কথা ✦',null,'lazySec');
 if(S('show_news','1')!=='0')h+=sec('সর্বশেষ খবর','',
   row('rowNews',D.news.slice(0,6).map(function(n){return newsCard(n,dimg(n))}).join(''),'খবর')
   +seeAll('/news','সব খবর দেখুন'),0,'✦ সর্বশেষ আপডেট ✦','news','lazySec');
 if(S('show_publications','1')!=='0')h+=sec('দাওয়াহ প্রকাশনা','বই, ক্যালেন্ডার, ডায়েরি ও দাওয়াহমূলক প্রকাশনা।',
   row('rowBooks',D.publications.slice(0,6).map(function(b){return bookCard(b,dimg(b))}).join(''),'দাওয়াহ প্রকাশনা')
   +seeAll('/publications','সব দাওয়াহ প্রকাশনা দেখুন'),1,'✦ দাওয়াহ প্রকাশনা ✦',null,'lazySec');
 /* gallery preview: 6 distinct tiles, lightbox carousel intact */
 var galPick=[],galSeen={};
 D.gallery.forEach(function(g,gi){if(galPick.length<6&&g.image&&!galSeen[g.image]){galSeen[g.image]=1;galPick.push([g,gi])}});
 if(S('show_gallery','1')!=='0')h+=sec('ছবির গ্যালারি','','<div class="homeGallery">'
   +galPick.map(function(pair){var g=pair[0],gi=pair[1];
     return galTile(g,gi,false)}).join('')
   +'</div>'+seeAll('/gallery','সব ছবি দেখুন'),0,'✦ কার্যক্রমের ছবি ✦','gallery','lazySec');
 /* final CTA: the only other donate CTA on the homepage */
 h+='<section class="cta lazySec"><div class="wrap reveal"><span class="kicker">✦ সহযোগিতা করুন ✦</span><h2>আপনার সাদাকাহ হতে পারে সাদাকায়ে জারিয়া</h2><p style="font-size:19px">একটি বই, একটি শীতবস্ত্র কিংবা মাসে মাত্র ১০০ টাকার সহযোগিতাও একজন মানুষের জীবনে পরিবর্তন আনতে পারে।</p><p class="ctaBtns"><a class="btn gold" href="/donate">🤲 এখনই অনুদান করুন</a><a class="btn ghost" href="/monthly-donor">মাসিক দাতা হোন</a></p></div></section>';
 return h;
}


function projContentHtml(txt,fallback){
 var t=String(txt||'').trim(); if(!t)t='## প্রকল্প সম্পর্কে\n'+String(fallback||'');
 var lines=t.split(/\n/),out='',inList=false;
 function closeList(){if(inList){out+='</ul>';inList=false}}
 lines.forEach(function(ln){
  ln=ln.trim(); if(!ln){closeList();return}
  if(ln.indexOf('## ')===0){closeList();out+='<h3 class="pdH">'+esc(ln.slice(3))+'</h3>'}
  else if(ln.indexOf('- ')===0){if(!inList){out+='<ul class="pdList">';inList=true}out+='<li>'+esc(ln.slice(2))+'</li>'}
  else{closeList();out+='<p>'+esc(ln)+'</p>'}
 });
 closeList();return out;
}
function projDetail(p){
 var remain=Math.max(0,(p.goal_amount||0)-(p.collected_amount||0));
 var bk=S('bkash','01730-590728'),mob=S('mobile','০১৭৪৪-৯৭৬০৭৭');
 var rel=D.projects.filter(function(x){return x.slug!==p.slug}).slice(0,3);
 var hero='<div class="pageHero pdHero"><div class="wrap"><span class="crumb"><a href="/">🏠 হোম</a> &nbsp;›&nbsp; <a href="/projects">প্রকল্পসমূহ</a> &nbsp;›&nbsp; বিস্তারিত</span><h1>'+esc(p.title)+'</h1><p>'+esc(p.description)+'</p><div class="archLine"></div></div></div>';
 var main='<article class="card pdMain"><div class="projImgWrap pdImgWrap"><img class="pdImg" src="'+esc(imgFor(p))+'" alt="'+esc(p.title)+'"><span class="badge projBadge">'+esc(projBadge(p.status))+'</span></div><div class="pdBody">'+projContentHtml(p.content,p.description)+'</div></article>';
 var aside='<aside class="card pdAside"><h3 class="pdAsideT">প্রকল্পের অগ্রগতি</h3>'
  +'<div class="pdStats"><div><small>লক্ষ্য</small><b>৳'+bn(p.goal_amount)+'</b></div><div><small>সংগৃহীত</small><b>৳'+bn(p.collected_amount)+'</b></div><div><small>বাকি</small><b>৳'+bn(remain)+'</b></div></div>'
  +(p.goal_label?'<p class="pdGoal">🎯 লক্ষ্য: <b>'+esc(p.goal_label)+'</b></p>':'')
  +'<div class="bar pdBar"><i style="width:'+pct(p)+'%"></i></div><p class="pdPct"><b>'+bn(pct(p))+'%</b> সম্পন্ন</p>'
  +'<a class="btn pdDonate" href="/donate">🤲 এই প্রকল্পে অনুদান করুন</a>'
  +'<div class="pdBkash"><small>বিকাশ (পার্সোনাল)</small><b class="pdBkashNum">'+esc(bk)+'</b><button type="button" class="copy pdCopy" onclick="copyNum(this,\''+bk.replace(/[^0-9+]/g,'')+'\')">নম্বর কপি করুন</button><p>অনুদানের পর TrxID জানাতে কল/WhatsApp করুন<br><a href="tel:+8801744976077"><b>'+esc(mob)+'</b></a></p></div>'
  +'<h4 class="pdShareT">শেয়ার করুন</h4>'+shareBox(1)
  +'<a class="btn ghost pdAll" href="/projects">সব প্রকল্প দেখুন</a></aside>';
 var relHtml=rel.length?sec('সম্পর্কিত প্রকল্পসমূহ','','<div class="grid projGrid pdRelated">'+rel.map(function(x){return projCard(x)}).join('')+'</div>',1,'✦ আরও প্রকল্প ✦'):'';
 return hero+'<section class="pdSec"><div class="wrap"><div class="pdGrid">'+main+aside+'</div></div></section>'+relHtml;
}

function simplePage(title,sub,inner){return head(title,sub)+'<section><div class="wrap" style="max-width:900px">'+inner+'</div></section>'}
function payRow(label,num,note){return '<div class="pay"><div><small>'+label+'</small><br><b>'+num+'</b>'+(note?' <span class="badge">'+note+'</span>':'')+'</div><button class="copy" onclick="copyNum(this,\''+num.replace(/[^0-9+]/g,'')+'\')">Copy</button></div>'}
window.copyNum=function(btn,num){navigator.clipboard.writeText(num).then(function(){btn.textContent='Copied ✓';setTimeout(function(){btn.textContent='Copy'},1800)})};
function formMsg(id){return '<div class="msg" id="'+id+'"></div>'}
window.volToggle=function(cb){var f=cb.closest('form');if(!f)return;var box=f.querySelector('.volFields');
 if(box){box.classList.toggle('open',cb.checked);
  box.querySelectorAll('input,select').forEach(function(el){el.required=cb.checked})}
 var btn=f.querySelector('button[type=submit],button.btn');if(btn)btn.textContent=cb.checked?'স্বেচ্ছাসেবী আবেদন জমা দিন':'বার্তা পাঠান'};
window.submitForm=function(ev,url,msgId){ev.preventDefault();var f=ev.target,b={};new FormData(f).forEach(function(v,k){b[k]=v});
 var vc=f.querySelector('input[name=volunteer]');b.volunteer=vc?!!vc.checked:false;
 b._hp='';b._t=f.dataset.t0||String(Date.now()-5000);
 var btn=f.querySelector('button[type=submit],button.btn');var oldBtn=btn?btn.textContent:'';
 if(btn){btn.disabled=true;btn.textContent='পাঠানো হচ্ছে…'}
 fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  var m=document.getElementById(msgId);m.className='msg '+(d.ok?'ok':'err');m.textContent=d.message||d.error||'সমস্যা হয়েছে';
  if(d.ok){f.reset();var box=f.querySelector('.volFields');if(box)box.classList.remove('open')}
  if(btn){btn.disabled=false;btn.textContent=oldBtn}
 }).catch(function(){var m=document.getElementById(msgId);m.className='msg err';m.textContent='নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।';
  if(btn){btn.disabled=false;btn.textContent=oldBtn}});return false};
function unifiedForm(msgId,volChecked){
 var interests=['বই বিতরণ','শীতবস্ত্র বিতরণ','কুইজ প্রতিযোগিতা','ছবি, ভিডিও ও ডিজাইন','লেখালেখি ও অনুবাদ','দাওয়াহ কার্যক্রম','মাসিক দাতা','অন্যান্য'];
 var districts=(typeof DHIFB_DISTRICTS!=='undefined'?DHIFB_DISTRICTS:[]);
 return '<form class="form uniForm" data-t0="'+Date.now()+'" onsubmit="return submitForm(event,\'/api/contact\',\''+msgId+'\')">'
 +'<h3>'+(volChecked?'স্বেচ্ছাসেবী হোন':'বার্তা পাঠান')+'</h3>'+formMsg(msgId)
 +'<div class="uniGrid"><div><label>আপনার নাম *</label><input name="name" required maxlength="120" autocomplete="name" placeholder="আপনার নাম"></div>'
 +'<div><label>মোবাইল নম্বর *</label><input name="phone" required maxlength="20" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX"></div></div>'
 +'<label>বিষয়</label><input name="subject" maxlength="200" placeholder="কী বিষয়ে লিখছেন">'
 +'<label>বার্তা *</label><textarea name="message" rows="3" required maxlength="3000" placeholder="আপনার বার্তা লিখুন"></textarea>'
 +'<label class="volCheck"><input type="checkbox" name="volunteer" value="1"'+(volChecked?' checked':'')+' onchange="volToggle(this)">'
 +'<span class="volCheckBox" aria-hidden="true">✓</span><span><b>স্বেচ্ছাসেবী হতে চান?</b><small>টিক দিলে ঠিকানা ও কাজের তথ্য যোগ হবে</small></span></label>'
 +'<div class="volFields'+(volChecked?' open':'')+'">'
 +'<label>ঠিকানা *</label><input name="address" maxlength="300" placeholder="গ্রাম, ডাকঘর, উপজেলা"'+(volChecked?' required':'')+'>'
 +'<div class="uniGrid"><div><label>জেলা *</label><select name="district"'+(volChecked?' required':'')+'><option value="">জেলা বেছে নিন</option>'
 +districts.map(function(d){return '<option>'+esc(d)+'</option>'}).join('')+'</select></div>'
 +'<div><label>কোন কাজে যুক্ত হতে চান *</label><select name="interest"'+(volChecked?' required':'')+'>'
 +interests.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')+'</select></div></div></div>'
 +'<input type="text" name="_hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
 +'<button class="btn gold uniSubmit" type="submit" style="width:100%">'+(volChecked?'স্বেচ্ছাসেবী আবেদন জমা দিন':'বার্তা পাঠান')+'</button></form>'}

/* ===== Member accounts + gated book reader =====
   Signup: name + phone + password (free, no email, no OTP).
   OTP only for password recovery, sent by admin's phone SMS app. */
function waAdminLink(text){var num=String(S('mobile','০১৭৪৪-৯৭৬০৭৭')).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/\D/g,'');if(num.indexOf('88')!==0)num='88'+num;return 'https://wa.me/'+num+'?text='+encodeURIComponent(text||'আসসালামু আলাইকুম, আমার পাসওয়ার্ড রিসেট করতে সাহায্য করুন।')}
function nextParam(){try{var n=new URLSearchParams(location.search).get('next')||'';return (n.charAt(0)==='/'&&n.charAt(1)!=='/')?n:''}catch(e){return ''}}
function authCard(title,sub,inner,badge){return '<section class="memSec"><div class="wrap"><div class="memCard reveal"><h2>'+title+'</h2>'+(sub?'<p class="memSub">'+sub+'</p>':'')+inner+'</div></div></section>'}
function memberCacheGet(){try{var m=JSON.parse(localStorage.getItem('dhifb-member')||'null');return m&&m.name?m:null}catch(e){return null}}
function memberCacheSet(m){try{if(m&&m.name)localStorage.setItem('dhifb-member',JSON.stringify({name:m.name,phone:m.phone||'',photo:m.photo||'',address:m.address||'',district:m.district||'',occupation:m.occupation||'',about:m.about||'',completeness:m.completeness}));else localStorage.removeItem('dhifb-member')}catch(e){}applyMemberIdentity();try{window.dispatchEvent(new CustomEvent('dhifb:member'))}catch(e){}}
function savePasswordCredential(id,password,name){try{localStorage.setItem('dhifb-login-id',id||'')}catch(e){}
 try{if(window.PasswordCredential&&navigator.credentials&&navigator.credentials.store){var c=new PasswordCredential({id:id,password:password,name:name||id});navigator.credentials.store(c).catch(function(){})}}catch(e){}}
function prefillLoginId(){try{var v=localStorage.getItem('dhifb-login-id')||'';var el=document.querySelector('.memForm input[name=phone]');if(el&&v&&!el.value)el.value=v}catch(e){}}
function applyMemberIdentity(){var m=memberCacheGet();var first=m?String(m.name).trim().split(/\s+/)[0]:'';
 var hn=document.querySelector('.headUserName');if(hn&&first)hn.textContent=first;
 var bl=document.getElementById('bbUserLbl');if(bl)bl.textContent='ইউজার';document.body.classList.toggle('bbMember',!!first);}
function verifyMemberIdentity(){fetch('/api/member/me').then(function(r){return r.json()}).then(function(d){memberCacheSet(d&&d.loggedIn&&d.member?d.member:null)}).catch(function(){})}
function loginPage(){var next=nextParam();var q=next?'?next='+encodeURIComponent(next):'';
 return authCard('লগইন','আসসালামু আলাইকুম, আপনাকে স্বাগতম',
 '<form class="memForm" method="post" action="/login" onsubmit="return memberLogin(event)"><div class="msg" id="memMsg"></div><input name="_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
 +'<label>মোবাইল নম্বর</label><input name="phone" id="loginPhone" type="tel" required inputmode="tel" autocomplete="username" placeholder="01XXXXXXXXX">'
 +'<label>পাসওয়ার্ড</label><input name="password" id="loginPassword" type="password" required autocomplete="current-password" placeholder="পাসওয়ার্ড লিখুন">'
 +'<p><button class="btn gold memBtn" type="submit">লগইন করুন</button></p>'
 +'<p class="memLinks"><a href="/forgot-password">পাসওয়ার্ড ভুলে গেছেন?</a></p>'
 +'<p class="memLinks">অ্যাকাউন্ট নেই? <a href="/signup'+q+'"><b>ফ্রিতে অ্যাকাউন্ট করুন</b></a></p></form>','সদস্য লগইন')}
function signupPage(){var next=nextParam();var q=next?'?next='+encodeURIComponent(next):'';
 return authCard('নতুন অ্যাকাউন্ট রেজিস্টার করুন','',
 '<form class="memForm" method="post" action="/signup" onsubmit="return memberSignup(event)"><div class="msg" id="memMsg"></div><input name="_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
 +'<label>আপনার নাম</label><input name="name" required autocomplete="name" placeholder="নাম লিখুন">'
 +'<label>মোবাইল নম্বর</label><input name="phone" type="tel" required inputmode="tel" autocomplete="username" placeholder="01XXXXXXXXX">'
 +'<label>পাসওয়ার্ড <small>(কমপক্ষে ৬ অক্ষর)</small></label><input name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="পাসওয়ার্ড লিখুন">'
 +'<label>পাসওয়ার্ড আবার লিখুন</label><input name="confirm" type="password" required autocomplete="new-password" placeholder="একই পাসওয়ার্ড আবার লিখুন">'
 +'<p><button class="btn gold memBtn" type="submit">অ্যাকাউন্ট করুন</button></p>'
 +'<p class="memLinks">ইতিমধ্যে অ্যাকাউন্ট আছে? <a href="/login'+q+'"><b>লগইন করুন</b></a></p></form>','ফ্রিতে সদস্য')}
function forgotSteps(active){var labels=['মোবাইল নম্বর','OTP যাচাই','নতুন পাসওয়ার্ড'];var h='<div class="fgSteps" aria-label="ধাপ '+(active)+' / ৩">';
 for(var i=1;i<=3;i++){h+='<div class="fgStep'+(i===active?' on':(i<active?' done':''))+'"><span class="fgStepNum">'+(i<active?'✓':bn(i))+'</span><small>'+labels[i-1]+'</small></div>'+(i<3?'<span class="fgStepLine'+(i<active?' done':'')+'"></span>':'')}
 return h+'</div>'}
function forgotPage(){
 return authCard('পাসওয়ার্ড রিকভারি','তিনটি সহজ ধাপে নতুন পাসওয়ার্ড সেট করুন।',
 '<div id="fgStepsWrap">'+forgotSteps(1)+'</div>'
 +'<form class="memForm" id="forgotForm1" onsubmit="return memberForgot(event)"><div class="msg" id="memMsg"></div><input name="_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
 +'<label>মোবাইল নম্বর</label><input name="phone" id="forgotPhone" type="tel" required inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX">'
 +'<p><button class="btn gold memBtn" id="forgotBtn">OTP পাঠান</button></p></form>'
 +'<form class="memForm" id="forgotForm2" style="display:none" onsubmit="return false"><div class="msg" id="memMsg2"></div>'
 +'<p class="fgSent" id="fgSentMsg">আপনার মোবাইলে OTP পাঠানো হয়েছে ✓<br><small>SMS-এ পাওয়া ৬ সংখ্যার কোডটি বসান (৫ মিনিট কার্যকর)</small></p>'
 +'<div class="otpBoxes" id="otpBoxes">'+'<input class="otpBox" name="otp" id="otpCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" aria-label="OTP কোড">'+('<input class="otpBox" inputmode="numeric" autocomplete="off" maxlength="1" pattern="[0-9]*" aria-label="OTP সংখ্যা">'.repeat(5))+'</div>'
 +'<p class="fgResend"><button type="button" class="fgResendBtn" id="fgResend" onclick="resendOtp()" disabled>আবার OTP পাঠান</button> <span id="fgCooldown"></span></p></form>'
 +'<form class="memForm" id="forgotForm3" style="display:none" onsubmit="return memberReset(event)"><div class="msg" id="memMsg3"></div>'
 +'<p class="fgSent">OTP যাচাই হয়েছে ✓<br><small>এবার নতুন পাসওয়ার্ড সেট করুন</small></p>'
 +'<input name="username" id="fgUsername" type="hidden" autocomplete="username">'
 +'<label>নতুন পাসওয়ার্ড <small>(কমপক্ষে ৬ অক্ষর)</small></label><input name="password" id="fgNewPw" type="password" required minlength="6" autocomplete="new-password" placeholder="নতুন পাসওয়ার্ড লিখুন">'
 +'<label>নতুন পাসওয়ার্ড আবার</label><input name="confirm" id="fgConfirmPw" type="password" required autocomplete="new-password" placeholder="একই পাসওয়ার্ড আবার লিখুন">'
 +'<p><button class="btn gold memBtn" id="fgSaveBtn">নতুন পাসওয়ার্ড সেট করুন</button></p></form>'
 +'<div class="memForm" id="forgotDone" style="display:none"><div class="msg ok">পাসওয়ার্ড বদলানো হয়েছে ✓</div>'
 +'<p style="text-align:center;font-weight:700;color:#065F46">আলহামদুলিল্লাহ! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করে সব বই পড়ুন।</p>'
 +'<p><a class="btn gold memBtn" href="/login" style="display:block;text-align:center">লগইন করুন</a></p>'
 +'<p><a class="btn ghost memBtn" href="/publications" style="display:block;text-align:center">বই পড়ুন</a></p></div>'
 +'<div class="memOffline" id="memOffline" style="display:none"><p><b>OTP যাচ্ছে না, দয়া করে WhatsApp-এ মেসেজ করুন</b></p>'
 +'<p><a class="btn memWaBtn" href="'+waAdminLink()+'" target="_blank" rel="noopener">💬 WhatsApp-এ মেসেজ করুন</a></p></div>'
 +'<p class="memLinks"><a href="/login">← লগইনে ফিরুন</a></p>','পাসওয়ার্ড রিকভারি')}
function fgStep(n){var w=document.getElementById('fgStepsWrap');if(w)w.innerHTML=forgotSteps(n);
 ['forgotForm1','forgotForm2','forgotForm3','forgotDone'].forEach(function(id,i){var el=document.getElementById(id);if(el)el.style.display=(i===n-1||(n===4&&id==='forgotDone'))?'':'none'});
 if(n===4&&w)w.innerHTML=forgotSteps(3).replace(/fgStep on/g,'fgStep done').replace(/>৩</g,'>✓<');
 pwEnhance(document);}
var fgResetToken='',fgCooldownTimer=null;
function fgStartCooldown(){var left=60;var btn=document.getElementById('fgResend'),cd=document.getElementById('fgCooldown');
 if(fgCooldownTimer)clearInterval(fgCooldownTimer);
 function tick(){if(btn)btn.disabled=left>0;if(cd)cd.textContent=left>0?'('+bn(left)+' সেকেন্ড পর আবার পাঠাতে পারবেন)':'';if(left<=0){clearInterval(fgCooldownTimer);fgCooldownTimer=null}left--}
 tick();fgCooldownTimer=setInterval(tick,1000);}
window.resendOtp=function(){var phone=document.getElementById('forgotPhone');if(phone)memberForgot({preventDefault:function(){}})};
function initOtpBoxes(){var boxes=[].slice.call(document.querySelectorAll('#otpBoxes .otpBox'));if(!boxes.length||boxes[0].dataset.init)return;boxes[0].dataset.init='1';
 boxes.forEach(function(box,i){
  box.addEventListener('input',function(){var raw=box.value.replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/\D/g,'');if(raw.length>1){raw.slice(0,6).split('').forEach(function(ch,j){if(boxes[j])boxes[j].value=ch});var c=boxes.map(function(b){return b.value}).join('');if(c.length===6)verifyOtp(c);else if(boxes[c.length])boxes[c.length].focus();return}box.value=raw.slice(-1);
   if(box.value&&i<5)boxes[i+1].focus();
   var code=boxes.map(function(b){return b.value}).join('');
   if(code.length===6)verifyOtp(code);});
  box.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!box.value&&i>0){boxes[i-1].focus();boxes[i-1].value=''}});
  box.addEventListener('paste',function(e){e.preventDefault();var t=((e.clipboardData||window.clipboardData).getData('text')||'').replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/\D/g,'').slice(0,6);
   t.split('').forEach(function(ch,j){if(boxes[j])boxes[j].value=ch});
   if(t.length===6)verifyOtp(t);else if(boxes[t.length])boxes[t.length].focus();});
 });}
function verifyOtp(code){var phone=document.getElementById('forgotPhone').value;
 memMsg('memMsg2','OTP যাচাই করা হচ্ছে…',1);
 fetch('/api/member/verify-otp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:phone,code:code})}).then(function(r){return r.json()}).then(function(d){
  if(d.ok){fgResetToken=d.resetToken||'';document.getElementById('memOffline').style.display='none';fgStep(3);var pw=document.getElementById('fgNewPw');if(pw)pw.focus()}
  else{memMsg('memMsg2',d.error||'ভুল OTP কোড — আবার দেখে লিখুন',0);
   document.querySelectorAll('#otpBoxes .otpBox').forEach(function(b){b.value='';b.classList.add('otpErr')});
   setTimeout(function(){document.querySelectorAll('#otpBoxes .otpBox').forEach(function(b){b.classList.remove('otpErr')})},600);
   var f=document.querySelector('#otpBoxes .otpBox');if(f)f.focus();}
 }).catch(function(){memMsg('memMsg2','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});}
function memMsg(id,text,ok){var m=document.getElementById(id);if(m){m.className='msg '+(ok?'ok':'err');m.textContent=text}}
function memGoNext(){var next=nextParam()||'/publications';location.href=next}
function memGoAfterSignup(){var next=nextParam();location.href=next||'/account#profile'}
function normPhoneClient(v){var d=String(v||'').replace(/[০-৯]/g,function(c){return '০১২৩৪৫৬৭৮৯'.indexOf(c)}).replace(/\D/g,'');if(d.indexOf('880')===0)d='0'+d.slice(3);else if(d.indexOf('88')===0&&d.length===13)d='0'+d.slice(2);return /^01[3-9]\d{8}$/.test(d)?d:''}
function memFetch(url,b,retry){retry=retry||0;return fetch(url,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.text().then(function(t){var d=null;try{d=JSON.parse(t)}catch(e){}if(!d||r.status>=500){if(retry<3)return new Promise(function(res){setTimeout(res,700*(retry+1))}).then(function(){return memFetch(url,b,retry+1)});return{error:'সার্ভারে সাময়িক সমস্যা হয়েছে — একটু পর আবার চেষ্টা করুন'}}if(!r.ok&&!d.error)d.error='সার্ভারে সাময়িক সমস্যা হয়েছে — একটু পর আবার চেষ্টা করুন';return d})}).catch(function(e){if(retry<3)return new Promise(function(res){setTimeout(res,700*(retry+1))}).then(function(){return memFetch(url,b,retry+1)});throw e})}
function memBtnBusy(form,busy,label){var btn=form?form.querySelector('button.memBtn'):null;if(!btn)return;if(busy){btn.dataset.label=btn.textContent;btn.disabled=true;btn.textContent=label}else{btn.disabled=false;if(btn.dataset.label)btn.textContent=btn.dataset.label}}
window.memberLogin=function(ev){ev.preventDefault();var f=ev.target,b={},_mid=(f.querySelector('.msg')||{}).id||'memMsg';new FormData(f).forEach(function(v,k){b[k]=v});
 b.phone=normPhoneClient(b.phone);if(!b.phone){memMsg(_mid,'সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)',0);return false}
 memBtnBusy(f,1,'লগইন করা হচ্ছে…');
 memFetch('/api/member/login',b).then(function(d){memBtnBusy(f,0);
  if(d.ok){savePasswordCredential(b.phone,b.password,d.member?d.member.name:'');if(d.member)memberCacheSet(d.member);memMsg(_mid,'লগইন হয়েছে ✓',1);setTimeout(memGoNext,400)}else memMsg(_mid,d.error||'সমস্যা হয়েছে',0);
 }).catch(function(){memBtnBusy(f,0);memMsg(_mid,'নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});return false};
window.memberSignup=function(ev){ev.preventDefault();var f=ev.target,b={},_mid=(f.querySelector('.msg')||{}).id||'memMsg';new FormData(f).forEach(function(v,k){b[k]=v});
 b.name=String(b.name||'').trim();b.phone=normPhoneClient(b.phone);
 if(!b.name){memMsg(_mid,'আপনার নাম লিখুন',0);return false}
 if(!b.phone){memMsg(_mid,'সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)',0);return false}
 if(!b.password||b.password.length<6){memMsg(_mid,'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে',0);return false}
 if(b.password!==b.confirm){memMsg(_mid,'পাসওয়ার্ড দুইবার এক হয়নি',0);return false}
 memBtnBusy(f,1,'অ্যাকাউন্ট করা হচ্ছে…');
 memFetch('/api/member/signup',b).then(function(d){memBtnBusy(f,0);
  if(d.ok){savePasswordCredential(b.phone,b.password,b.name);if(d.member)memberCacheSet(d.member);memMsg(_mid,d.message||'অ্যাকাউন্ট তৈরি হয়েছে ✓',1);setTimeout(memGoAfterSignup,600)}else memMsg(_mid,d.error||'সমস্যা হয়েছে',0);
 }).catch(function(){memBtnBusy(f,0);memMsg(_mid,'নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});return false};
window.memberForgot=function(ev){ev.preventDefault();var phone=document.getElementById('forgotPhone').value;
 var btn=document.getElementById('forgotBtn');btn.disabled=true;btn.textContent='OTP পাঠানো হচ্ছে…';
 document.getElementById('memOffline').style.display='none';
 fetch('/api/member/forgot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:phone})}).then(function(r){return r.json()}).then(function(d){
  btn.disabled=false;btn.textContent='OTP পাঠান';
  if(d.ok){
   fgStep(2);initOtpBoxes();fgStartCooldown();
   document.querySelectorAll('#otpBoxes .otpBox').forEach(function(b){b.value=''});
   var f=document.querySelector('#otpBoxes .otpBox');if(f)f.focus();
   pollOtpStatus(d.queueId,d.check,0);
  }else{
   memMsg('memMsg',d.error||'সমস্যা হয়েছে',0);
   if(d.offline)document.getElementById('memOffline').style.display='';
  }
 }).catch(function(){btn.disabled=false;btn.textContent='OTP পাঠান';memMsg('memMsg','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});return false};
function pollOtpStatus(id,check,tries){
 if(!id||tries>20)return;
 setTimeout(function(){
  fetch('/api/member/forgot/status?id='+id+'&check='+encodeURIComponent(check)).then(function(r){return r.json()}).then(function(d){
   if(d.status==='sent'){var m=document.getElementById('fgSentMsg');if(m)m.innerHTML='OTP পাঠানো হয়েছে ✓<br><small>SMS দেখে ৬ সংখ্যার কোডটি বসান (৫ মিনিট কার্যকর)</small>'}
   else if(d.status==='failed'||d.status==='offline'){
    memMsg('memMsg2','OTP যাচ্ছে না, দয়া করে WhatsApp-এ মেসেজ করুন',0);
    document.getElementById('memOffline').style.display='';
   }else pollOtpStatus(id,check,tries+1);
  }).catch(function(){pollOtpStatus(id,check,tries+1)});
 },3000);
}
window.memberReset=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 if(b.password!==b.confirm){memMsg('memMsg3','নতুন পাসওয়ার্ড দুইবার এক হয়নি',0);return false}
 b.phone=document.getElementById('forgotPhone').value;b.resetToken=fgResetToken;
 var btn=document.getElementById('fgSaveBtn');if(btn){btn.disabled=true;btn.textContent='সেভ করা হচ্ছে…'}
 fetch('/api/member/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  if(btn){btn.disabled=false;btn.textContent='নতুন পাসওয়ার্ড সেট করুন'}
  if(d.ok){if(d.member)memberCacheSet(d.member);fgStep(4)}
  else memMsg('memMsg3',d.error||'সমস্যা হয়েছে',0);
 }).catch(function(){if(btn){btn.disabled=false;btn.textContent='নতুন পাসওয়ার্ড সেট করুন'}memMsg('memMsg3','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});return false};
window.memberLogout=function(){memberCacheSet(null);fetch('/api/member/logout',{method:'POST'}).then(function(){location.href='/login'})};

/* ===== Bottom bar: ইউজার sheet + reading হিস্টোরি ===== */
function histLocal(){try{var a=JSON.parse(localStorage.getItem('dhifb-history')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function histSaveLocal(a){try{localStorage.setItem('dhifb-history',JSON.stringify(a.slice(0,50)))}catch(e){}}
var histSyncTimer=null;
function recordHistory(slug,title,cover,page,total){
 if(!slug)return;
 var item={slug:slug,title:title||'',cover:cover||'',page:page||1,total:total||0,updated_at:Date.now()};
 var a=histLocal().filter(function(x){return x.slug!==slug});a.unshift(item);histSaveLocal(a);
 try{localStorage.setItem('dhifb-read-'+slug,String(item.page))}catch(e){}
 if(histSyncTimer)clearTimeout(histSyncTimer);
 histSyncTimer=setTimeout(function(){
  fetch('/api/member/history',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:slug,page:item.page,total:item.total})}).catch(function(){});
 },600);
}
function relTime(ts){var d=Date.now()-(ts||0);if(d<60000)return 'এইমাত্র';if(d<3600e3)return bn(Math.floor(d/60000))+' মিনিট আগে';if(d<86400e3)return bn(Math.floor(d/3600e3))+' ঘণ্টা আগে';if(d<7*86400e3)return bn(Math.floor(d/86400e3))+' দিন আগে';var dt=new Date(ts);return bn(dt.getDate())+'/'+bn(dt.getMonth()+1)+'/'+bn(dt.getFullYear())}
window.closeUserSheet=function(){document.body.classList.remove('sheetOpen')};
window.openUserSheet=function(){location.href='/account'};
function accountPage(){
 return '<section class="acctSec"><div class="wrap"><div class="acctPanel" id="acctPanel"><div class="acctSkel" aria-hidden="true"><div class="skelBar" style="width:42%"></div><div class="skelBar" style="width:78%"></div><div class="skelBar" style="width:64%"></div></div></div></div></section>'}
var ACCT_SEC='';
window.acctGo=function(sec){
 ACCT_SEC=sec;
 try{localStorage.setItem('dhifb-acct-sec',sec);history.replaceState(null,'','#'+sec)}catch(e){}
 document.querySelectorAll('.acctNavBtn').forEach(function(b){b.classList.toggle('on',b.dataset.sec===sec)});
 document.querySelectorAll('.acctPane').forEach(function(p){p.style.display=p.dataset.pane===sec?'':'none'});
 var db=document.getElementById('dashBack');if(db)db.classList.toggle('show',sec!=='dashboard');
 if(sec==='password')pwEnhance(document);
};
if(window.addEventListener)window.addEventListener('hashchange',function(){var h=(location.hash||'').replace('#','');if((h==='login'||h==='register')&&document.querySelector('.acctTab'))acctTab(h);else if(['dashboard','books','history','continue','donate','donhist','profile','password'].indexOf(h)>=0&&document.querySelector('.acctPane[data-pane="'+h+'"]')){acctGo(h);window.scrollTo(0,0)}});
window.acctTab=function(tab){
 try{if(location.pathname.replace(/\/$/,'')==='/account'&&location.hash!=='#'+tab)history.replaceState(null,'','#'+tab)}catch(e){}
 document.querySelectorAll('.acctTab').forEach(function(b){b.classList.toggle('on',b.dataset.tab===tab)});
 document.querySelectorAll('.acctTabForm').forEach(function(f){f.style.display=f.dataset.form===tab?'':'none'});
 var t=document.getElementById('acctTabTitle'),sub=document.getElementById('acctTabSub'),bd=document.getElementById('acctTabBadge');
 if(tab==='register'){if(t)t.textContent='নতুন অ্যাকাউন্ট রেজিস্টার করুন';if(sub)sub.textContent=''}
 else{if(t)t.textContent='লগইন';if(sub)sub.textContent='আসসালামু আলাইকুম, আপনাকে স্বাগতম'}
 pwEnhance(document);};
function donStatusBn(st){st=String(st||'pending').toLowerCase();if(st==='approved')return '<span class="donBadge donApproved">✅ অনুমোদিত</span>';if(st==='rejected')return '<span class="donBadge donRejected">❌ প্রত্যাখ্যাত</span>';return '<span class="donBadge donPending">⏳ অপেক্ষমাণ</span>'}
function donDateBn(d){if(!d)return '';var dt=new Date(String(d).replace(' ','T')+'Z');if(isNaN(dt))return esc(d);return bn(dt.getDate())+'/'+bn(dt.getMonth()+1)+'/'+bn(dt.getFullYear())}
function donHistHtml(items,total){
 if(!items||!items.length)return '<div class="acctDonTotal"><small>মোট অনুদান</small><b>৳ ০</b></div><div class="acctEmpty">🤲<p>এখনো কোনো অনুদান জমা হয়নি।</p><p><button type="button" class="btn gold" onclick="acctGo(\'donate\')">অনুদান করুন</button></p></div>';
 return '<div class="acctDonTotal"><small>মোট অনুমোদিত অনুদান ('+bn(items.length)+'টি জমা)</small><b>৳ '+bn(total||0)+'</b></div>'
 +'<div class="acctDonList">'+items.map(function(x){return '<div class="acctDonRow"><div class="acctDonMain"><b>৳ '+bn(x.amount)+'</b><small>'+esc(x.project||'সাধারণ অনুদান')+'</small></div><div class="acctDonMeta"><span>'+esc(x.method||'—')+'</span>'+(x.reference?'<span>TrxID: '+esc(x.reference)+'</span>':'')+'<span>'+donDateBn(x.date)+'</span></div><span class="acctDonStatus">'+donStatusBn(x.status)+'</span></div>'}).join('')+'</div>';
}
function donatePaneHtml(me){
 var nums=payRow('বিকাশ (পার্সোনাল)',S('bkash','01730-590728'),'')+payRow('নগদ (পার্সোনাল)',S('nagad','01744-976077'),'')+payRow('রকেট (পার্সোনাল)',S('rocket','01748-304274+1'),'');
 var projOpts='<option>সাধারণ অনুদান</option>'+(D&&D.projects?D.projects.map(function(x){return '<option>'+esc(x.title)+'</option>'}).join(''):'');
 var guestNote=me?'':'<div class="acctGuestNote">🔐 অনুদানের হিস্টোরি দেখতে <a href="/login?next='+encodeURIComponent('/account#donhist')+'"><b>লগইন করুন</b></a> — লগইন ছাড়াও নিচের নম্বরে অনুদান পাঠাতে পারবেন।</div>';
 return '<h3 class="acctPaneT">🤲 অনুদান করুন</h3><p class="acctPaneSub">নিচের নম্বরে টাকা পাঠিয়ে TrxIDসহ তথ্য জমা দিন — যাচাই করে নিশ্চিতকরণ দেওয়া হবে, ইনশাআল্লাহ।</p>'
 +guestNote+'<div class="acctDonNums">'+nums+'</div>'
 +'<form class="acctDonForm" id="acctDonForm" onsubmit="return acctDonate(event)"><div class="msg" id="acctDonMsg"></div>'
 +'<label>খাত / প্রকল্প</label><select name="project">'+projOpts+'</select>'
 +'<label>অনুদানের পরিমাণ (টাকা) *</label><input name="amount" type="number" min="1" required placeholder="যেমন: ৫০০">'
 +'<label>মাধ্যম</label><select name="method"><option>বিকাশ</option><option>নগদ</option><option>রকেট</option><option>ব্যাংক</option><option>নগদ অর্থ</option></select>'
 +'<label>TrxID / রেফারেন্স</label><input name="reference" placeholder="টাকা পাঠানোর TrxID">'
 +(me?'<input type="hidden" name="donor_name" value="'+esc(me.name)+'"><input type="hidden" name="phone" value="'+esc(me.phone)+'">'
     :'<label>আপনার নাম</label><input name="donor_name" placeholder="নাম প্রকাশে অনিচ্ছুক হলে খালি রাখুন"><label>মোবাইল নম্বর *</label><input name="phone" required placeholder="01XXXXXXXXX">')
 +'<p><button class="btn gold memBtn" id="acctDonBtn">অনুদানের তথ্য জমা দিন</button></p></form>';
}
window.acctDonate=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 var btn=document.getElementById('acctDonBtn');if(btn){btn.disabled=true;btn.textContent='জমা হচ্ছে…'}
 fetch('/api/donation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  if(btn){btn.disabled=false;btn.textContent='অনুদানের তথ্য জমা দিন'}
  if(d.ok){memMsg('acctDonMsg',d.message||'অনুদানের তথ্য জমা হয়েছে ✓',1);ev.target.reset();
   fetch('/api/member/donations').then(function(r){return r.json()}).then(function(dd){var el=document.getElementById('acctDonHistBody');if(el&&dd.ok)el.innerHTML=donHistHtml(dd.items,dd.total)}).catch(function(){});
  }else memMsg('acctDonMsg',d.error||'সমস্যা হয়েছে',0);
 }).catch(function(){if(btn){btn.disabled=false;btn.textContent='অনুদানের তথ্য জমা দিন'}memMsg('acctDonMsg','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});return false};
window.acctHistDelete=function(slug,btn){histSaveLocal(histLocal().filter(function(x){return x.slug!==slug}));
 fetch('/api/member/history/'+encodeURIComponent(slug),{method:'DELETE'}).catch(function(){});
 var row=btn&&btn.closest?btn.closest('.acctHistRowWrap'):null;if(row)row.remove()};
window.acctHistClear=function(){if(!confirm('সব পড়ার হিস্টোরি মুছে ফেলবেন?'))return;histSaveLocal([]);
 fetch('/api/member/history',{method:'DELETE'}).catch(function(){});
 var el=document.getElementById('acctReadHistBody');if(el)el.innerHTML='<div class="acctEmpty">📚<p>এখনো কোনো বই পড়া হয়নি।</p><p><a class="btn gold" href="/publications">বই দেখুন</a></p></div>'};

/* ===== Web Push subscribe (self-built, TTL 48h) ===== */
function pushSupported(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function urlB64ToUint8(base64){var pad='='.repeat((4-base64.length%4)%4);var b=(base64+pad).replace(/-/g,'+').replace(/_/g,'/');
 var raw=atob(b),arr=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i);return arr}
window.pushEnable=async function(btn){
 if(btn){btn.disabled=true;btn.textContent='চালু হচ্ছে…'}
 try{
  if(!pushSupported()){alert('এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই। iPhone হলে Safari থেকে হোম স্ক্রিনে যোগ করে তারপর চালু করুন।');return}
  var perm=await Notification.requestPermission();
  if(perm!=='granted'){alert('নোটিফিকেশনের অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।');return}
  var reg=await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  var keyRes=await fetch('/api/push/key').then(function(r){return r.json()});
  var sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToUint8(keyRes.publicKey)});
  var d=await fetch('/api/push/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subscription:sub.toJSON()})}).then(function(r){return r.json()});
  try{localStorage.setItem('dhifb-push-on','1');localStorage.removeItem('dhifb-push-dismiss')}catch(e){}
  var bar=document.getElementById('pushBanner');if(bar)bar.remove();
  alert(d.message||'নোটিফিকেশন চালু হয়েছে ✓');
  pushStatusRender();
 }catch(e){alert('নোটিফিকেশন চালু করা যায়নি — আবার চেষ্টা করুন।')}
 finally{if(btn){btn.disabled=false;btn.textContent='🔔 নোটিফিকেশন চালু করুন'}}
};
window.pushDisable=async function(){
 try{
  var reg=await navigator.serviceWorker.getRegistration('/sw.js');
  var sub=reg?await reg.pushManager.getSubscription():null;
  if(sub){await fetch('/api/push/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})});await sub.unsubscribe()}
  try{localStorage.removeItem('dhifb-push-on')}catch(e){}
  alert('নোটিফিকেশন বন্ধ হয়েছে');
  pushStatusRender();
 }catch(e){alert('বন্ধ করা যায়নি — আবার চেষ্টা করুন।')}
};
window.pushStatusRender=async function(){
 var el=document.getElementById('pushStatus');if(!el)return;
 if(!pushSupported()){el.innerHTML='এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই।<br><small>iPhone: Safari → শেয়ার → হোম স্ক্রিনে যোগ করুন, তারপর অ্যাপ থেকে চালু করুন।</small>';return}
 var reg=await navigator.serviceWorker.getRegistration('/sw.js').catch(function(){return null});
 var sub=reg?await reg.pushManager.getSubscription().catch(function(){return null}):null;
 el.innerHTML=sub?'✅ নোটিফিকেশন চালু আছে — নতুন খবর, প্রকল্প ও অনুদানের অবস্থা জানতে পারবেন।<p><button type="button" class="btn ghost" onclick="pushDisable()">নোটিফিকেশন বন্ধ করুন</button></p>'
  :(Notification.permission==='denied'?'🚫 ব্রাউজারে নোটিফিকেশন ব্লক করা আছে — সেটিংস থেকে অনুমতি দিন।'
   :'নতুন খবর, প্রকল্প, বই ও অনুদানের অবস্থা সঙ্গে সঙ্গে জানতে নোটিফিকেশন চালু করুন।<p><button type="button" class="btn gold" onclick="pushEnable(this)">🔔 নোটিফিকেশন চালু করুন</button></p>');
};
function pushBannerInit(){
 try{
  if(!pushSupported()||Notification.permission!=='default')return;
  if(localStorage.getItem('dhifb-push-dismiss')||localStorage.getItem('dhifb-push-on'))return;
  if(location.pathname.indexOf('/admin')===0)return;
 }catch(e){return}
 setTimeout(function(){
  if(document.getElementById('pushBanner'))return;
  var bar=document.createElement('div');bar.id='pushBanner';bar.className='pushBanner';
  bar.innerHTML='<span class="pushBannerIco">🔔</span><span class="pushBannerTxt"><b>নোটিফিকেশন চালু করুন</b><small>নতুন খবর ও প্রকল্পের আপডেট সঙ্গে সঙ্গে পান</small></span>'
   +'<button type="button" class="pushBannerBtn" onclick="pushEnable(this)">চালু করুন</button>'
   +'<button type="button" class="pushBannerX" aria-label="বন্ধ করুন" onclick="try{localStorage.setItem(\'dhifb-push-dismiss\',\'1\')}catch(e){};this.parentNode.remove()">✕</button>';
  document.body.appendChild(bar);
 },3500);
}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('load',pushBannerInit);


var DHIFB_DISTRICTS="বাগেরহাট|বান্দরবান|বরগুনা|বরিশাল|ভোলা|বগুড়া|ব্রাহ্মণবাড়িয়া|চাঁদপুর|চট্টগ্রাম|চুয়াডাঙ্গা|কক্সবাজার|কুমিল্লা|ঢাকা|দিনাজপুর|ফরিদপুর|ফেনী|গাইবান্ধা|গাজীপুর|গোপালগঞ্জ|হবিগঞ্জ|জয়পুরহাট|জামালপুর|যশোর|ঝালকাঠি|ঝিনাইদহ|খাগড়াছড়ি|খুলনা|কিশোরগঞ্জ|কুড়িগ্রাম|কুষ্টিয়া|লক্ষ্মীপুর|লালমনিরহাট|মাদারীপুর|মাগুরা|মানিকগঞ্জ|মেহেরপুর|মৌলভীবাজার|মুন্সীগঞ্জ|ময়মনসিংহ|নওগাঁ|নারায়ণগঞ্জ|নরসিংদী|নাটোর|নেত্রকোণা|নীলফামারী|নোয়াখালী|নড়াইল|পাবনা|পঞ্চগড়|পটুয়াখালী|পিরোজপুর|রাজবাড়ী|রাজশাহী|রাঙ্গামাটি|রংপুর|সাতক্ষীরা|শরীয়তপুর|শেরপুর|সিরাজগঞ্জ|সুনামগঞ্জ|সিলেট|টাঙ্গাইল|ঠাকুরগাঁও|চাঁপাইনবাবগঞ্জ".split('|');
function profilePct(m){if(!m)return 0;var f=['photo','name','phone','address','district','occupation','about'];var d=f.filter(function(k){return String(m[k]||'').trim()}).length;return Math.round(d/f.length*100)}
function profilePaneHtml(m){
 var pct=(m.completeness!=null?m.completeness:profilePct(m));
 var opts='<option value="">জেলা বেছে নিন</option>'+DHIFB_DISTRICTS.map(function(d){return '<option'+(d===m.district?' selected':'')+'>'+esc(d)+'</option>'}).join('');
 return '<h3 class="acctPaneT">👤 প্রোফাইল এডিট</h3>'
 +'<div class="profCompleteBox"><div class="profCompleteTop"><b>প্রোফাইল সম্পূর্ণ: '+bn(pct)+'%</b><small>'+(pct>=100?'আলহামদুলিল্লাহ, প্রোফাইল সম্পূর্ণ ✓':'সব তথ্য দিলে ১০০% হবে')+'</small></div><div class="profBar"><i style="width:'+pct+'%"></i></div></div>'
 +'<div class="profSaveState" id="profSaveState" aria-live="polite"></div>'
 +'<form class="profForm" id="profForm" onsubmit="return false" onfocusout="profAutosaveSoon()" oninput="profAutosaveSoon()" onchange="profAutosaveSoon()"><div class="msg" id="profMsg"></div>'
 +'<div class="profPhotoRow"><span class="profPhotoPrev" id="profPhotoPrev">'+(m.photo?'<img src="'+esc(m.photo)+'" alt="প্রোফাইল ছবি">':'<span>'+esc(String(m.name||'স').trim().charAt(0)||'স')+'</span>')+'</span>'
 +'<span class="profPhotoBtns"><label class="btn gold profUploadBtn">📷 আপলোড করুন<input type="file" accept="image/*" hidden onchange="memberProfilePhoto(this)"></label>'
 +'<button type="button" class="profPhotoDel" onclick="memberProfilePhotoRemove()" aria-label="ছবি সরান" title="ছবি সরান">🗑</button>'
 +'<small>প্রোফাইল ছবি ১:১, ৫০০×৫০০ পিক্সেল</small></span></div>'
 +'<input type="hidden" name="photo" id="profPhotoVal" value="'+esc(m.photo||'')+'">'
 +'<label>আপনার নাম *</label><input name="name" required value="'+esc(m.name||'')+'" placeholder="নাম লিখুন">'
 +'<label>মোবাইল নম্বর *</label><span class="profPhoneRow"><input name="phone" id="profPhone" type="tel" required inputmode="tel" autocomplete="tel" value="'+esc(m.phone||'')+'" placeholder="01XXXXXXXXX" oninput="profPhoneChanged()">'
 +'<button type="button" class="btn ghost profOtpBtn" id="profOtpBtn" onclick="memberProfileOtp(this)" style="display:none">OTP পাঠান</button></span>'
 +'<span id="profOtpWrap" style="display:none"><label>নতুন নম্বরের OTP কোড</label><input name="otpCode" id="profOtpCode" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" placeholder="৬ সংখ্যার OTP কোড"><small class="profHint">নম্বর বদলাতে নতুন নম্বরে পাঠানো OTP লাগবে। OTP না গেলে WhatsApp-এ মেসেজ করুন।</small></span>'
 +'<label>ঠিকানা</label><input name="address" value="'+esc(m.address||'')+'" placeholder="গ্রাম, ডাকঘর, উপজেলা">'
 +'<label>জেলা</label><select name="district">'+opts+'</select>'
 +'<label>পেশা</label><input name="occupation" value="'+esc(m.occupation||'')+'" placeholder="যেমন: শিক্ষক / ব্যবসা / ছাত্র">'
 +'<label>নিজের সম্পর্কে লিখুন</label><textarea name="about" rows="3" maxlength="2000" placeholder="আপনার সম্পর্কে কিছু লিখুন…">'+esc(m.about||'')+'</textarea>'
 +'</form><div class="profSaveState" id="profSaveState2" aria-live="polite"></div>';
}
window.profPhoneChanged=function(){var inp=document.getElementById('profPhone');var btn=document.getElementById('profOtpBtn');var wrap=document.getElementById('profOtpWrap');
 var changed=inp&&normPhoneClient(inp.value)!==window.__profPhone0;if(btn)btn.style.display=changed?'':'none';if(wrap)wrap.style.display=changed?'':'none';};
window.memberProfilePhotoRemove=function(){var v=document.getElementById('profPhotoVal');if(v)v.value='';
 var p=document.getElementById('profPhotoPrev');if(p)p.innerHTML='<span>স</span>';profAutosave();};
window.memberProfilePhoto=function(inp){
 var file=inp.files&&inp.files[0];if(!file)return;
 memMsg('profMsg','ছবি আপলোড হচ্ছে…',1);
 var img=new Image();var url=URL.createObjectURL(file);
 img.onload=function(){
  var size=500,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  var ctx=canvas.getContext('2d');var side=Math.min(img.width,img.height);
  ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,size,size);
  URL.revokeObjectURL(url);
  var dataUrl=canvas.toDataURL('image/jpeg',0.85);
  fetch('/api/member/profile/photo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dataUrl:dataUrl})})
   .then(function(r){return r.json()}).then(function(d){
    if(d.ok){document.getElementById('profPhotoVal').value=d.url;
     document.getElementById('profPhotoPrev').innerHTML='<img src="'+esc(d.url)+'" alt="প্রোফাইল ছবি">';
     profAutosave();}
    else memMsg('profMsg',d.error||'ছবি আপলোড হয়নি',0);
   }).catch(function(){memMsg('profMsg','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});
 };
 img.onerror=function(){URL.revokeObjectURL(url);memMsg('profMsg','ছবিটি পড়া যায়নি — অন্য ছবি দিন',0)};
 img.src=url;inp.value='';
};
window.memberProfileOtp=function(btn){
 var phone=normPhoneClient(document.getElementById('profPhone').value);
 if(!phone){memMsg('profMsg','সঠিক নতুন মোবাইল নম্বর দিন (01XXXXXXXXX)',0);return}
 btn.disabled=true;btn.textContent='OTP পাঠানো হচ্ছে…';
 memFetch('/api/member/profile/phone-otp',{phone:phone}).then(function(d){
  btn.disabled=false;btn.textContent='আবার OTP পাঠান';
  if(d.ok)memMsg('profMsg','নতুন নম্বরে OTP পাঠানো হচ্ছে ✓ SMS দেখে কোডটি বসান',1);
  else memMsg('profMsg',d.offline?'OTP যাচ্ছে না, দয়া করে WhatsApp-এ মেসেজ করুন':(d.error||'OTP পাঠানো যায়নি'),0);
 }).catch(function(){btn.disabled=false;btn.textContent='OTP পাঠান';memMsg('profMsg','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});
};
var profSaveTimer=null,profSaving=false,profSaveQueued=false;
function profState(t,cls){['profSaveState','profSaveState2'].forEach(function(id){var e=document.getElementById(id);if(e){e.textContent=t;e.className='profSaveState '+(cls||'')}})}
window.profAutosaveSoon=function(){if(profSaveTimer)clearTimeout(profSaveTimer);profState('লেখা হচ্ছে…','');profSaveTimer=setTimeout(function(){profAutosave()},700)};
window.profAutosave=function(){
 var f=document.getElementById('profForm');if(!f)return;
 if(profSaving){profSaveQueued=true;return}
 var b={};new FormData(f).forEach(function(v,k){b[k]=v});
 var newPhone=normPhoneClient(b.phone);
 if(!String(b.name||'').trim()){profState('নাম লিখুন','err');return}
 var phoneChanged=newPhone&&newPhone!==window.__profPhone0;
 var otp=String(b.otpCode||'').replace(/\D/g,'');
 if(phoneChanged&&otp.length!==6){b.phone=window.__profPhone0;delete b.otpCode;
  profState('বাকি তথ্য সেভ হচ্ছে… নম্বর বদলাতে OTP লাগবে','');}
 else{b.phone=newPhone||window.__profPhone0;if(!phoneChanged)delete b.otpCode}
 profSaving=true;if(!(phoneChanged&&otp.length!==6))profState('সেভ হচ্ছে…','');
 memFetch('/api/member/profile',b).then(function(d){profSaving=false;
  if(d.ok){if(d.member){memberCacheSet(d.member);window.__profPhone0=d.member.phone||window.__profPhone0;
    var pct=(d.member.completeness!=null?d.member.completeness:profilePct(d.member));
    var bar=document.querySelector('.profBar i');if(bar)bar.style.width=pct+'%';
    ['dashStatPct','dashHeadPct'].forEach(function(id){var e=document.getElementById(id);if(e)e.textContent=bn(pct)+'%'});
    var top=document.querySelector('.profCompleteTop b');if(top)top.textContent='প্রোফাইল সম্পূর্ণ: '+bn(pct)+'%';
    var sm=document.querySelector('.profCompleteTop small');if(sm)sm.textContent=pct>=100?'আলহামদুলিল্লাহ, প্রোফাইল সম্পূর্ণ ✓':'সব তথ্য দিলে ১০০% হবে';
    var notice=document.querySelector('.profNotice');if(notice){if(pct>=100)notice.remove();else{var ns=notice.querySelector('small');if(ns)ns.textContent='প্রোফাইল সম্পূর্ণ: '+bn(pct)+'% — ছবি, ঠিকানা, জেলা, পেশা ও নিজের সম্পর্কে লিখুন'}}
    var sb=document.querySelector('.acctProfile b');if(sb&&d.member.name)sb.textContent=d.member.name;
    var ss=document.querySelector('.acctProfile small');if(ss&&d.member.phone)ss.textContent=bnDigits(d.member.phone);
   }
   profState(phoneChanged&&otp.length!==6?'সেভ হয়েছে ✓ (নম্বর বদলাতে OTP দিন)':'সেভ হয়েছে ✓','ok');
  }else profState(d.error||'সেভ হয়নি — আবার চেষ্টা করুন','err');
  if(profSaveQueued){profSaveQueued=false;profAutosave()}
 }).catch(function(){profSaving=false;profState('নেটওয়ার্ক সমস্যা — সেভ হয়নি','err')});
};
window.memberProfileSave=function(ev){if(ev)ev.preventDefault();profAutosave();return false};


/* ===== Realtime 1-3: donation status->member, incoming->admin, profile/history->admin.
   WebSocket first, slow smart-check fallback only on account/admin. ===== */
var rtWs=null,rtRole='',rtRetry=0,rtPollTimer=null;
function rtRefreshDonHist(){
 fetch('/api/member/donations').then(function(r){return r.json()}).then(function(d){
  var el=document.getElementById('acctDonHistBody');
  if(el&&d&&d.items)el.innerHTML=donHistHtml(d.items,d.total||0);
 }).catch(function(){});
}
function rtAdminRefresh(tab){
 if(typeof admFetchRows!=='function')return;
 admFetchRows(tab).then(function(rows){
  if(typeof admSetCounts==='function')admSetCounts();
  var main=document.getElementById('adminMain');if(!main)return;
  var y=window.scrollY;
  if(adminTab===tab){
   adminRows=rows;
   if(tab==='members'&&typeof admMembersPage==='function')admMembersPage(main,rows);
   else if(tab==='donations'&&typeof admDonationsPage==='function')admDonationsPage(main,rows);
   else if(typeof admListPage==='function')admListPage(main,tab,rows);
   window.scrollTo(0,y);
  }else if(adminTab==='dashboard'&&typeof admDashboard==='function'){admDashboard(main);window.scrollTo(0,y)}
 });
}
function rtHandle(msg){
 var t=msg&&msg.type;if(!t)return;
 if(rtRole==='member'&&t==='notification-new'){try{window.dispatchEvent(new CustomEvent('dhifb:notif-refresh'))}catch(e){}return}
 if(rtRole==='member'&&t==='donation-status'){rtRefreshDonHist();return}
 if(rtRole!=='admin')return;
 var map={'donation-new':['donations','🤲 নতুন অনুদান এসেছে'],'message-new':['messages','✉️ নতুন বার্তা এসেছে'],
  'volunteer-new':['volunteers','🙋 নতুন স্বেচ্ছাসেবী আবেদন'],'member-updated':['members','👤 সদস্যের তথ্য আপডেট হয়েছে']};
 var m=map[t];if(!m)return;
 if(t!=='member-updated'&&window.admToast)admToast(m[1]);
 rtAdminRefresh(m[0]);
}
function rtStartPoll(){
 if(rtPollTimer)return;
 rtPollTimer=setInterval(function(){
  if(document.hidden||(rtWs&&rtWs.readyState===1))return;
  if(rtRole==='member')rtRefreshDonHist();
  else if(rtRole==='admin'){['donations','messages','volunteers','members'].forEach(function(tab){
   var before=(adminCache[tab]||[]).length;
   admFetchRows(tab).then(function(rows){admSetCounts();if(rows.length!==before)rtAdminRefresh(tab)});
  })}
 },20000);
}
function rtConnect(role){
 if(rtWs&&(rtWs.readyState===0||rtWs.readyState===1)&&rtRole===role)return;
 rtRole=role;rtStartPoll();
 try{
  var proto=location.protocol==='https:'?'wss:':'ws:';
  rtWs=new WebSocket(proto+'//'+location.host+'/api/realtime/ws');
 }catch(e){return}
 rtWs.onopen=function(){rtRetry=0};
 rtWs.onmessage=function(ev){try{rtHandle(JSON.parse(ev.data))}catch(e){}};
 rtWs.onclose=function(){
  rtWs=null;rtRetry=Math.min(rtRetry+1,6);
  var wait=Math.min(30000,1000*Math.pow(2,rtRetry));
  setTimeout(function(){
   if((rtRole==='member'&&location.pathname.indexOf('/account')===0)||
      (rtRole==='admin'&&location.pathname.indexOf('/admin')===0))rtConnect(rtRole);
  },wait);
 };
 rtWs.onerror=function(){try{rtWs.close()}catch(e){}};
}

function dashMenuBtn(sec,ico,label,first){return '<button type="button" class="dashMenuBtn'+(first?' first':'')+'" onclick="acctGo(\''+sec+'\')"><span class="dashMenuIco">'+ico+'</span><span>'+label+'</span></button>'}
function dashContinueHtml(hist){
 if(!hist||!hist.length)return '<a class="dashContinue" href="/publications"><span class="dashContinueCover dashContinueEmpty">📖</span><span class="dashContinueMain"><b>পড়া চালিয়ে যান</b><small>এখনো কোনো বই পড়া শুরু হয়নি — বই দেখুন</small></span><span class="dashContinueArrow">›</span></a>';
 var x=hist[0],pct=x.total>0?Math.min(100,Math.round(x.page/x.total*100)):0;
 return '<a class="dashContinue" href="/read?book='+encodeURIComponent(x.slug)+'&page='+encodeURIComponent(x.page)+'">'
  +thumbImg('dashContinueCover',x.cover||imgFor({slug:x.slug}),x.title)
  +'<span class="dashContinueMain"><b>পড়া চালিয়ে যান</b><small>'+esc(x.title||x.slug)+' - পৃষ্ঠা '+bn(x.page)+(x.total?' / '+bn(x.total):'')+'</small>'
  +(x.total?'<span class="dashBar"><i style="width:'+pct+'%"></i></span>':'')+'</span><span class="dashContinueArrow">›</span></a>';
}
function dashRecentHtml(dons){
 if(!dons||!dons.length)return '<small>এখনো কোনো অনুদান জমা হয়নি</small>';
 var x=dons[0];return '<b>৳ '+bn(x.amount)+'</b><small>'+esc(x.project||'সাধারণ অনুদান')+' • '+donDateBn(x.date)+'</small><span>'+donStatusBn(x.status)+'</span>';
}
function dashHtml(me,hist,dons,donTotal,pct,initial){
 var m=me.member;
 return '<div class="dashHead">'+(m.photo?'<img class="dashAvatar" src="'+esc(m.photo)+'" alt="প্রোফাইল ছবি">':'<span class="dashAvatar dashAvatarInit">'+initial+'</span>')
 +'<div class="dashHeadMain"><b>'+esc(m.name)+'</b><small>সদস্য • প্রোফাইল <span id="dashHeadPct">'+bn(pct)+'%</span></small><small class="dashPhone">'+esc(bnDigits(m.phone))+'</small></div></div>'
 +'<div class="dashStats">'
 +'<button type="button" class="dashStat" onclick="acctGo(\'history\')"><b id="dashStatBooks">'+bn(hist.length)+'টি</b><small>পড়া বই</small></button>'
 +'<button type="button" class="dashStat" onclick="acctGo(\'donhist\')"><b id="dashStatDon">৳'+bn(donTotal||0)+'</b><small>মোট অনুদান</small></button>'
 +'<button type="button" class="dashStat" onclick="acctGo(\'profile\')"><b id="dashStatPct">'+bn(pct)+'%</b><small>প্রোফাইল</small></button></div>'
 +'<div id="dashContinueWrap">'+dashContinueHtml(hist)+'</div>'
 +'<nav class="dashMenu" aria-label="ড্যাশবোর্ড মেনু">'
 +dashMenuBtn('books','📖','বই পড়ুন',1)+dashMenuBtn('history','🕘','আমার পড়া বই')+dashMenuBtn('continue','▶️','পড়া চালিয়ে যান')+dashMenuBtn('donate','🤲','অনুদান করুন')
 +dashMenuBtn('donhist','🧾','অনুদানের হিস্টোরি')+dashMenuBtn('profile','👤','প্রোফাইল এডিট')+dashMenuBtn('password','🔑','পাসওয়ার্ড পরিবর্তন')
 +'<button type="button" class="dashMenuBtn" onclick="memberLogoutStay()"><span class="dashMenuIco">🚪</span><span>লগআউট</span></button></nav>'
 +'<div class="dashExtra"><button type="button" class="dashExtraCard" onclick="acctGo(\'donhist\')"><h4>সাম্প্রতিক অনুদান</h4><span id="dashRecentDon">'+dashRecentHtml(dons)+'</span></button>'
 +'<div class="dashExtraCard"><h4>নোটিফিকেশন</h4><span id="dashNotifBody"><small>নতুন খবর ও আপডেট এখানে দেখা যাবে</small></span></div></div>';
}
function acctRender(me,hist,dons,donTotal){
  hist=hist||[];dons=dons||[];donTotal=donTotal||0;
  var panel=document.getElementById('acctPanel');if(!panel)return;
  var nav='',panes='',profile='';
  function navBtn(sec,ico,label){return '<button type="button" class="acctNavBtn" data-sec="'+sec+'" onclick="acctGo(\''+sec+'\')"><span class="acctNavIco">'+ico+'</span><span>'+label+'</span></button>'}
  function pane(sec,inner){return '<div class="acctPane" data-pane="'+sec+'" style="display:none">'+inner+'</div>'}
  if(me&&me.loggedIn&&me.member){
   var initial=esc(String(me.member.name||'স').trim().charAt(0)||'স');
   window.__profPhone0=me.member.phone||'';
   var pct=(me.member.completeness!=null?me.member.completeness:profilePct(me.member));
   profile='<div class="acctProfile">'+(me.member.photo?'<img class="acctAvatarImg" src="'+esc(me.member.photo)+'" alt="প্রোফাইল ছবি">':'<span class="sheetAvatar">'+initial+'</span>')+'<div><b>'+esc(me.member.name)+'</b><small>'+esc(bnDigits(me.member.phone))+'</small></div></div>';
   nav=navBtn('books','📖','বই পড়ুন')+navBtn('history','🕘','আমার পড়া বই')+navBtn('continue','▶️','পড়া চালিয়ে যান')+navBtn('donate','🤲','অনুদান করুন')+navBtn('donhist','🧾','অনুদানের হিস্টোরি')+navBtn('profile','👤','প্রোফাইল এডিট')+navBtn('password','🔑','পাসওয়ার্ড পরিবর্তন')
     +'<button type="button" class="acctNavBtn acctLogout" onclick="memberLogoutStay()"><span class="acctNavIco">🚪</span><span>লগআউট</span></button>';
   var profNotice=pct<100?'<button type="button" class="profNotice" onclick="acctGo(\'profile\')"><span>⚠️ অনুগ্রহ করে প্রোফাইল সম্পূর্ণ করুন</span><small>প্রোফাইল সম্পূর্ণ: '+bn(pct)+'% — ছবি, ঠিকানা, জেলা, পেশা ও নিজের সম্পর্কে লিখুন</small></button>':'';
   var histHtml=hist.length?'<div class="acctHistList">'+hist.map(function(x){return histRow(x,'acct')}).join('')+'</div>'+histClearBtns(hist,'acct')
     :'<div class="acctEmpty">📚<p>এখনো কোনো বই পড়া হয়নি।</p><p><a class="btn gold" href="/publications">বই দেখুন</a></p></div>';
   panes=pane('dashboard',dashHtml(me,hist,dons,donTotal,pct,initial))
    +pane('books','<h3 class="acctPaneT">📖 বই পড়ুন</h3><p class="acctPaneSub">সব দাওয়াহ প্রকাশনা ফ্রিতে অনলাইনে পড়ুন, ইনশাআল্লাহ।</p><p><a class="btn gold" href="/publications">সব বই দেখুন</a></p>')
    +   pane('history','<h3 class="acctPaneT">🕘 আমার পড়া বই</h3><div id="acctReadHistBody">'+histHtml+'</div>')
    +pane('continue','<h3 class="acctPaneT">▶️ পড়া চালিয়ে যান</h3><div id="acctContinueBody">'+(hist.length?'<div class="acctHistList">'+hist.map(function(x){return histRow(x,'acct')}).join('')+'</div>':'<div class="acctEmpty">📖<p>পড়া শুরু করলেই এখান থেকে চালিয়ে যেতে পারবেন।</p><p><a class="btn gold" href="/publications">বই পড়ুন</a></p></div>')+'</div>')
   +pane('donate',donatePaneHtml(me.member))
    +pane('donhist','<h3 class="acctPaneT">🧾 অনুদানের হিস্টোরি</h3><div id="acctDonHistBody">'+donHistHtml(dons,donTotal)+'</div>')
    +pane('profile',profilePaneHtml(me.member))
    +pane('password','<h3 class="acctPaneT">🔑 পাসওয়ার্ড পরিবর্তন</h3><form class="sheetPwForm acctPwForm" id="sheetPwForm" onsubmit="return memberChangePw(event)"><div class="msg" id="sheetPwMsg"></div>'
     +'<label>বর্তমান পাসওয়ার্ড</label><input name="current" type="password" required autocomplete="current-password" placeholder="বর্তমান পাসওয়ার্ড">'
     +'<label>নতুন পাসওয়ার্ড <small>(কমপক্ষে ৬ অক্ষর)</small></label><input name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="নতুন পাসওয়ার্ড">'
     +'<label>নতুন পাসওয়ার্ড আবার</label><input name="confirm" type="password" required autocomplete="new-password" placeholder="একই পাসওয়ার্ড আবার">'
     +'<p><button class="btn gold memBtn">পাসওয়ার্ড পরিবর্তন করুন</button></p></form>');
  }else{
   panel.classList.add('acctGuestPanel');
   panel.innerHTML='<div class="acctTabCard">'
    +'<div class="acctTabs" role="tablist"><button type="button" class="acctTab on" data-tab="login" onclick="acctTab(\'login\')">লগইন করুন</button>'
    +'<button type="button" class="acctTab" data-tab="register" onclick="acctTab(\'register\')">রেজিস্টার করুন</button></div>'
    +'<div class="acctTabBody">'
    +'<h2 id="acctTabTitle">লগইন</h2><p class="memSub" id="acctTabSub">আসসালামু আলাইকুম, আপনাকে স্বাগতম</p>'
    +'<form class="memForm acctTabForm" data-form="login" method="post" action="/login" onsubmit="return memberLogin(event)"><div class="msg" id="memMsg"></div><input name="_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
    +'<label>মোবাইল নম্বর</label><input name="phone" type="tel" required inputmode="tel" autocomplete="username" placeholder="01XXXXXXXXX">'
    +'<label>পাসওয়ার্ড</label><input name="password" type="password" required autocomplete="current-password" placeholder="পাসওয়ার্ড লিখুন">'
    +'<p><button class="btn acctTabBtn" type="submit">লগইন করুন</button></p>'
    +'<p class="memLinks"><a href="/forgot-password"><b>পাসওয়ার্ড ভুলে গেছেন?</b></a> · অ্যাকাউন্ট নেই? <a href="#" onclick="acctTab(\'register\');return false"><b>রেজিস্টার করুন</b></a></p></form>'
    +'<form class="memForm acctTabForm" data-form="register" method="post" action="/signup" onsubmit="return memberSignup(event)" style="display:none"><div class="msg" id="memMsgR"></div><input name="_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
    +'<label>আপনার নাম</label><input name="name" required autocomplete="name" placeholder="নাম লিখুন">'
    +'<label>মোবাইল নম্বর</label><input name="phone" type="tel" required inputmode="tel" autocomplete="username" placeholder="01XXXXXXXXX">'
    +'<label>পাসওয়ার্ড <small>(কমপক্ষে ৬ অক্ষর)</small></label><input name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="পাসওয়ার্ড লিখুন">'
    +'<label>পাসওয়ার্ড আবার লিখুন</label><input name="confirm" type="password" required autocomplete="new-password" placeholder="একই পাসওয়ার্ড আবার লিখুন">'
    +'<p><button class="btn acctTabBtn" type="submit">রেজিস্টার করুন</button></p>'
    +'<p class="memLinks">ইতিমধ্যে অ্যাকাউন্ট আছে? <a href="#" onclick="acctTab(\'login\');return false"><b>লগইন করুন</b></a></p></form>'
    +'</div></div>';
   pwEnhance(panel);prefillLoginId();var _at=(location.hash||'').replace('#','');if(_at==='register'||_at==='login')acctTab(_at);return;
  }
  panel.innerHTML='<aside class="acctSide">'+profile+'<nav class="acctNav" aria-label="অ্যাকাউন্ট মেনু">'+nav+'</nav></aside><div class="acctMain"><button type="button" id="dashBack" class="dashBack" onclick="acctGo(\'dashboard\')">← ড্যাশবোর্ড</button>'+((me&&me.loggedIn&&typeof profNotice!=='undefined')?profNotice:'')+panes+'</div>';
  var saved='';try{saved=(location.hash||'').replace('#','')||localStorage.getItem('dhifb-acct-sec')||''}catch(e){}
  var valid=[].slice.call(panel.querySelectorAll('.acctPane')).map(function(p){return p.dataset.pane});
  acctGo(valid.indexOf(saved)>=0?saved:(window.innerWidth<=1024?'dashboard':'books'));
  if(me&&me.loggedIn)rtConnect('member');
  pwEnhance(panel);

}
function initAccount(){
  /* Instant render from cache (member) or guest tabs — no spinner wait.
     APIs then verify/update in parallel in the background. */
  var cached=memberCacheGet();
  if(cached)acctRender({loggedIn:true,member:cached},histLocal(),[],0);
  else acctRender({loggedIn:false},[],[],0);
  Promise.all([
    fetch('/api/member/me').then(function(r){return r.json()}).catch(function(){return null}),
    fetch('/api/member/history').then(function(r){return r.json()}).catch(function(){return{items:[]}}),
    fetch('/api/member/donations').then(function(r){return r.json()}).catch(function(){return{items:[],total:0}}),
    fetch('/api/push/list').then(function(r){return r.json()}).catch(function(){return{items:[]}})
  ]).then(function(res){
    var me=res[0];if(!me)return; /* network fail: keep instant view */
    var hist=(res[1]&&res[1].items)||[],dons=(res[2]&&res[2].items)||[],donTotal=(res[2]&&res[2].total)||0;
    memberCacheSet(me.loggedIn&&me.member?me.member:null);
    var wasMember=!!cached,isMember=!!(me.loggedIn&&me.member);
    if(wasMember!==isMember||(isMember&&cached.phone!==me.member.phone)){acctRender(me,hist,dons,donTotal);return}
    if(!isMember)return; /* guest form already shown, keep typed input */
    /* same member: refresh data panes in place, never wipe typing */
    var hb=document.getElementById('acctReadHistBody');var cb=document.getElementById('acctContinueBody');if(cb&&hist.length)cb.innerHTML='<div class="acctHistList">'+hist.map(function(x){return histRow(x,'acct')}).join('')+'</div>';
    if(hb&&hist.length)hb.innerHTML='<div class="acctHistList">'+hist.map(function(x){return histRow(x,'acct')}).join('')+'</div>'+histClearBtns(hist,'acct');
    var db=document.getElementById('acctDonHistBody');if(db)db.innerHTML=donHistHtml(dons,donTotal);
    var sb2=document.getElementById('dashStatBooks');if(sb2)sb2.textContent=bn(hist.length)+'টি';
    var sd=document.getElementById('dashStatDon');if(sd)sd.textContent='৳'+bn(donTotal||0);
    var cw=document.getElementById('dashContinueWrap');if(cw)cw.innerHTML=dashContinueHtml(hist);
    var rd=document.getElementById('dashRecentDon');if(rd)rd.innerHTML=dashRecentHtml(dons);
    var notifs=(res[3]&&(res[3].items||res[3].notifications))||[];
    var nb=document.getElementById('dashNotifBody');
    if(nb)nb.innerHTML=notifs.length?'<b>'+esc(notifs[0].title||'নোটিফিকেশন')+'</b><small>'+esc(notifs[0].body||'')+'</small>':'<small>এখনো কোনো নোটিফিকেশন নেই</small>';
    var pp=document.querySelector('.acctPane[data-pane="profile"]');
    if(pp&&!pp.contains(document.activeElement)){pp.innerHTML=profilePaneHtml(me.member);pwEnhance(pp)}
    if(isMember)rtConnect('member');
  });
}
window.toggleChangePw=function(){acctGo('password')};
window.memberChangePw=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 if(b.password!==b.confirm){memMsg('sheetPwMsg','নতুন পাসওয়ার্ড দুইবার এক হয়নি',0);return false}
 fetch('/api/member/change-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  if(d.ok){memMsg('sheetPwMsg',d.message||'পাসওয়ার্ড পরিবর্তন হয়েছে ✓',1);ev.target.reset();setTimeout(function(){var f=document.getElementById('sheetPwForm');if(f)f.style.display='none'},1200)}
  else memMsg('sheetPwMsg',d.error||'সমস্যা হয়েছে',0);
 }).catch(function(){memMsg('sheetPwMsg','নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।',0)});return false};
window.memberLogoutStay=function(){if(!confirm('লগআউট করতে চাচ্ছেন কি?'))return;memberCacheSet(null);fetch('/api/member/logout',{method:'POST'}).then(function(){closeUserSheet();location.reload()}).catch(function(){closeUserSheet();location.reload()})};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeUserSheet();if(window.closeMenu)closeMenu()}});

function historyPage(){
 return head('আমার পড়া বই','সম্প্রতি যেসব বই পড়েছেন — যেখান থেকে ছেড়েছিলেন, সেখান থেকেই আবার শুরু করুন।')
 +'<section class="histSec"><div class="wrap"><div id="histBody"><div class="histLoading"><div class="lbSpin" style="position:static;margin:0 auto 14px"></div><p>হিস্টোরি লোড হচ্ছে…</p></div></div></div></section>';
}
function histRow(x,mode){
 var pct=x.total>0?Math.min(100,Math.round(x.page/x.total*100)):0;
 var cover=x.cover||imgFor({slug:x.slug});
 var href='/read?book='+encodeURIComponent(x.slug)+'&page='+encodeURIComponent(x.page);
 var done=x.total>0&&x.page>=x.total;
 var del=mode==='acct'?"acctHistDelete('"+esc(x.slug)+"',this)":"histDelete('"+esc(x.slug)+"')";
 return '<article class="histRow'+(mode==='acct'?' acctHistRowWrap':'')+(done?' histDone':'')+' reveal in" data-slug="'+esc(x.slug)+'" data-done="'+(done?'1':'0')+'"><a class="histRowCover" href="'+href+'" aria-label="'+esc(x.title||x.slug)+' পড়ুন">'+thumbImg('histCover',cover,x.title)+'</a>'
 +'<div class="histRowMain"><h3><a href="'+href+'">'+esc(x.title||x.slug)+'</a>'+'</h3>'
 +'<p class="histMeta">পৃষ্ঠা <b>'+bn(x.page)+'</b>'+(x.total?' / <b>'+bn(x.total)+'</b>':'')+' &nbsp;•&nbsp; '+esc(relTime(x.updated_at))+'</p>'
 +(x.total?'<div class="histBarRow"><div class="histBar"><i style="width:'+pct+'%"></i></div><span class="histPct">'+bn(pct)+'%</span>'+(done?'<span class="histDoneBadge">✦ পড়া শেষ ✦</span>':'')+'</div>':'')
 +'</div><span class="histActions"><a class="histReadBtn" href="'+href+'">পড়ুন</a>'
 +(done?'<button type="button" class="histDelDone" onclick="'+del+'" aria-label="শেষ হওয়া বই হিস্টোরি থেকে মুছুন" title="হিস্টোরি থেকে মুছুন">🗑 মুছুন</button>':'')+'</span></article>';
}
function histDoneCount(items){return (items||[]).filter(function(x){return x.total>0&&x.page>=x.total}).length}
function histClearBtns(items,mode){
 var done=histDoneCount(items);
 if(!done)return '';
 return '<p class="histClearWrap"><button type="button" class="histClearDone" onclick="histClearDone(\''+(mode||'')+'\')">শেষ হওয়া বই মুছুন ('+bn(done)+'টি)</button></p>';
}
window.histClearDone=function(mode){
 var items=histLocal(),done=items.filter(function(x){return x.total>0&&x.page>=x.total});
 if(!done.length)return;
 if(!confirm('শেষ হওয়া '+bn(done.length)+'টি বই হিস্টোরি থেকে মুছে ফেলবেন?'))return;
 var slugs={};done.forEach(function(x){slugs[x.slug]=1});
 document.querySelectorAll('.histRow[data-done="1"]').forEach(function(r){if(r.dataset.slug)slugs[r.dataset.slug]=1});
 Object.keys(slugs).forEach(function(slug){fetch('/api/member/history/'+encodeURIComponent(slug),{method:'DELETE'}).catch(function(){})});
 var rest=items.filter(function(x){return !slugs[x.slug]});histSaveLocal(rest);
 if(mode==='acct'){
  document.querySelectorAll('.histRow[data-done="1"]').forEach(function(r){r.remove()});
  var btn=document.querySelector('.histClearDone');if(btn)btn.remove();
  if(!rest.length){var el=document.getElementById('acctReadHistBody');if(el)el.innerHTML='<div class="acctEmpty">📚<p>এখনো কোনো বই পড়া হয়নি।</p><p><a class="btn gold" href="/publications">বই দেখুন</a></p></div>'}
 }else renderHistory(rest);
};
function renderHistory(items){
 var el=document.getElementById('histBody');if(!el)return;
 if(!items.length){
  el.innerHTML='<div class="histEmpty"><div class="histEmptyIco">📚</div><h3>এখনো কোনো বই পড়া হয়নি</h3><p>বই পড়া শুরু করলেই সম্প্রতি পড়া বইগুলো এখানে হিস্টোরিতে থাকবে, ইনশাআল্লাহ।</p><p><a class="btn gold" href="/publications">বই দেখুন</a></p></div>';return;
 }
 el.innerHTML='<div class="histHead"><span>মোট <b>'+bn(items.length)+'</b>টি বই</span></div><div class="histList">'+items.map(function(x){return histRow(x)}).join('')+'</div>'+histClearBtns(items);
}
function initHistory(){
 var el=document.getElementById('histBody');if(!el)return;
 fetch('/api/member/me').then(function(r){return r.json()}).then(function(me){
  if(!me||!me.loggedIn){
   el.innerHTML='<div class="memCard" style="margin:0 auto"><h2>হিস্টোরি দেখতে লগইন করুন</h2><p class="memSub">সদস্য অ্যাকাউন্ট ফ্রি — লগইন করলেই আপনার পড়া বইয়ের হিস্টোরি এখানে দেখতে পাবেন, ইনশাআল্লাহ।</p>'
   +'<p><a class="btn gold memBtn" href="/login?next='+encodeURIComponent('/history')+'">লগইন করুন</a></p>'
   +'<p class="memLinks">অ্যাকাউন্ট নেই? <a href="/signup?next='+encodeURIComponent('/history')+'"><b>ফ্রিতে অ্যাকাউন্ট করুন</b></a></p></div>';return;
  }
  fetch('/api/member/history').then(function(r){return r.json()}).then(function(d){
   var server=(d&&d.items)||[],bySlug={};
   server.forEach(function(x){bySlug[x.slug]=x});
   histLocal().forEach(function(x){var s=bySlug[x.slug];if(!s||(x.updated_at||0)>(s.updated_at||0))bySlug[x.slug]=x});
   var items=Object.keys(bySlug).map(function(k){return bySlug[k]}).sort(function(a,b){return (b.updated_at||0)-(a.updated_at||0)});
   histSaveLocal(items);renderHistory(items);
  }).catch(function(){renderHistory(histLocal())});
 }).catch(function(){renderHistory(histLocal())});
}
window.histDelete=function(slug){
 histSaveLocal(histLocal().filter(function(x){return x.slug!==slug}));
 fetch('/api/member/history/'+encodeURIComponent(slug),{method:'DELETE'}).catch(function(){});
 renderHistory(histLocal());
};
window.histClearAll=function(){
 if(!confirm('সব পড়ার হিস্টোরি মুছে ফেলবেন?'))return;
 histSaveLocal([]);
 fetch('/api/member/history',{method:'DELETE'}).catch(function(){});
 renderHistory([]);
};

/* ----- PDF reader (pdf.js, lazy-loaded only on /read) ----- */
var RD={doc:null,page:1,total:0,zoom:1,rendering:false,pending:null,slug:'',title:'',cover:'',open:false,confirm:false,closing:false,startPage:0,lastFocus:null};
function readPage(){
 /* Direct /read link fallback: publications behind, reader opens as fullscreen popup */
 return head('দাওয়াহ প্রকাশনা','বই, ক্যালেন্ডার, ডায়েরি ও দাওয়াহমূলক প্রকাশনা')
  +sec('আমাদের প্রকাশনাসমূহ','কুরআন ও সহীহ হাদীসের আলোকে প্রকাশিত বই ও দাওয়াহ সামগ্রী।','<div class="grid bookGrid">'+(D&&D.publications?D.publications.map(function(b){return bookCard(b)}).join(''):'')+'</div>',0,'✦ দাওয়াহ প্রকাশনা ✦');
}
function readerPopupHtml(){
 return '<div class="readerPop" id="readerPop" role="dialog" aria-modal="true" aria-label="অনলাইনে পড়ুন">'
 +'<div class="readerPopInner">'
 +'<div class="readerPopTop"><div class="readerTitle"><b id="readerBookTitle">📖 অনলাইনে পড়ুন</b></div>'
 +'<button type="button" class="readerCloseX" id="readerCloseX" onclick="readerAskClose()" aria-label="বন্ধ করুন" title="বন্ধ করুন"><span class="readerCloseRing" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></span></button></div>'
 +'<div class="readerLoad" id="readerLoad"><div class="lbSpin" style="position:static;margin:0 auto 14px"></div><p>বই লোড হচ্ছে…</p></div>'
 +'<div id="readerMain" style="display:none">'
 +'<div class="readerBar readerBarTop">'
 +'<span class="readerPageInfo"><input id="readerPageInput" type="number" min="1" inputmode="numeric" aria-label="পৃষ্ঠা নম্বর" onchange="readerJump(this.value)"> / <b id="readerTotal">—</b></span>'
 +'<span class="readerZoom"><button type="button" onclick="readerZoom(-0.2)" aria-label="ছোট করুন">−</button><b id="readerZoomVal">১০০%</b><button type="button" onclick="readerZoom(0.2)" aria-label="বড় করুন">+</button></span>'
 +'</div>'
 +'<div class="readerStageWrap"><div class="readerStage" id="readerStage"><canvas id="readerCanvas"></canvas></div>'
 +'<button type="button" class="readerArrow readerPrev" id="readerPrev" onclick="readerSlide(-1)" aria-label="আগের পৃষ্ঠা"><svg class="hChev" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 4.5 8 12l7.5 7.5" stroke="#fff3c4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".85" transform="translate(-.7,-.7)"/></svg></button>'
 +'<button type="button" class="readerArrow readerNext" id="readerNext" onclick="readerSlide(1)" aria-label="পরের পৃষ্ঠা"><svg class="hChev" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 4.5 16 12l-7.5 7.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 4.5 16 12l-7.5 7.5" stroke="#fff3c4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".85" transform="translate(-.7,-.7)"/></svg></button></div>'
 +'<div class="readerBar readerBarBottom"><span class="readerPageInfo2" id="readerPageInfo2"></span></div></div>'
 +'<div id="readerError" style="display:none"></div>'
 +'</div>'
 +'<div class="readerConfirm" id="readerConfirm" style="display:none" role="alertdialog" aria-modal="true" aria-labelledby="readerConfirmT">'
 +'<div class="readerConfirmCard"><div class="readerConfirmIco">📖</div><h3 id="readerConfirmT">বন্ধ করতে চাচ্ছেন কি?</h3>'
 +'<p>পড়া বন্ধ করে বইয়ের পেজে ফিরে যাবেন?</p>'
 +'<div class="readerConfirmBtns"><button type="button" class="btn ghost readerConfirmNo" onclick="readerConfirmNo()">না, পড়তে থাকি</button>'
 +'<button type="button" class="btn gold readerConfirmYes" onclick="readerConfirmYes()">হ্যাঁ, বন্ধ করুন</button></div></div></div>'
 +'</div>';
}
window.openReaderPopup=function(slug,page){
 if(!slug)return;
 var old=document.getElementById('readerPop');if(old)old.remove();
 RD.slug=slug;RD.doc=null;RD.page=1;RD.total=0;RD.zoom=1;RD.rendering=false;RD.pending=null;
 RD.startPage=parseInt(page)||0;RD.open=true;RD.confirm=false;RD.closing=false;
 RD.lastFocus=document.activeElement;
 var wrap=document.createElement('div');wrap.innerHTML=readerPopupHtml();
 document.body.appendChild(wrap.firstChild);
 document.body.classList.add('readerOpen');
 /* Back-button guard: push a same-URL entry; popstate re-pushes and shows close confirmation */
 try{history.pushState({dhifbReader:1},'',location.href)}catch(e){}
 var x=document.getElementById('readerCloseX');if(x)x.focus();
 initReader();
};
window.readerAskClose=function(){
 if(!RD.open)return;RD.confirm=true;
 var c=document.getElementById('readerConfirm');if(c)c.style.display='flex';
 var n=document.querySelector('.readerConfirmNo');if(n)n.focus();
};
window.readerConfirmNo=function(){
 RD.confirm=false;
 var c=document.getElementById('readerConfirm');if(c)c.style.display='none';
 var x=document.getElementById('readerCloseX');if(x)x.focus();
};
window.readerConfirmYes=function(){
 RD.confirm=false;RD.open=false;RD.closing=true;RD.doc=null;
 var pop=document.getElementById('readerPop');if(pop)pop.remove();
 document.body.classList.remove('readerOpen');
 if(RD.lastFocus&&RD.lastFocus.focus)try{RD.lastFocus.focus()}catch(e){}
 /* step back over the guard entry (same URL, no navigation) */
 try{history.back()}catch(e){}
 setTimeout(function(){RD.closing=false},350);
};
/* Outside/backdrop click must NOT close: clicks on popup background do nothing.
   Esc must NOT close. Phone back shows the close confirmation (popstate guard below). */
if(window.addEventListener)window.addEventListener('popstate',function(){
 if(RD.open&&!RD.closing){try{history.pushState({dhifbReader:1},'',location.href)}catch(e){}window.readerAskClose()}
});
/* Tab close / reload while reading: browser exit confirmation (where browser allows) */
if(window.addEventListener)window.addEventListener('beforeunload',function(e){
 if(RD.open&&!RD.closing){e.preventDefault();e.returnValue='';return ''}
});
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[href^="/read"]'):null;
 if(!a)return;
 var u;try{u=new URL(a.getAttribute('href'),location.origin)}catch(err){return}
 var slug=u.searchParams.get('book');if(!slug)return;
 e.preventDefault();e.stopPropagation();
 openReaderPopup(slug,u.searchParams.get('page'));
},true);
function readerFail(html){var l=document.getElementById('readerLoad'),e=document.getElementById('readerError');
 if(l)l.style.display='none';if(e){e.style.display='';e.innerHTML=html}}
function initReader(){
 var slug=RD.slug;
 if(!slug){readerFail('<div class="card" style="text-align:center"><p>কোন বই পড়তে চান, বেছে নিন।</p></div>');return}
 fetch('/api/member/read/'+encodeURIComponent(slug)).then(function(r){return r.json().then(function(d){return{status:r.status,d:d}})}).then(function(x){
  if(x.status===401){
   var next=encodeURIComponent('/read?book='+slug);
   readerFail('<div class="memCard" style="margin:0 auto"><h2>বই পড়তে লগইন করুন</h2><p class="memSub">সদস্য অ্যাকাউন্ট ফ্রি — লগইন করলেই সব বই পড়তে পারবেন, ইনশাআল্লাহ।</p>'
   +'<p><a class="btn gold memBtn" href="/login?next='+next+'">লগইন করুন</a></p>'
   +'<p class="memLinks">অ্যাকাউন্ট নেই? <a href="/signup?next='+next+'"><b>ফ্রিতে অ্যাকাউন্ট করুন</b></a></p></div>');
   return;
  }
  if(!x.d.ok){readerFail('<div class="card" style="text-align:center"><p>'+esc(x.d.error||'বই লোড করা যায়নি')+'</p></div>');return}
  RD.title=x.d.book.title;RD.cover=x.d.book.cover||imgFor({slug:slug});
  document.getElementById('readerBookTitle').textContent=x.d.book.title;
  loadPdf(x.d.pdfUrl);
 }).catch(function(){readerFail('<div class="card" style="text-align:center"><p>নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন।</p></div>')});
}
function loadPdf(url){
 var libUrl='/pdf.min.mjs';
 import(/* webpackIgnore: true */ libUrl).then(function(pdfjs){
  pdfjs.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs';
  return pdfjs.getDocument({url:url,withCredentials:true}).promise;
 }).then(function(doc){
  RD.doc=doc;RD.total=doc.numPages;
  var saved=1;try{saved=RD.startPage||parseInt(localStorage.getItem('dhifb-read-'+RD.slug))||1}catch(e){}
  RD.page=Math.min(Math.max(1,saved),RD.total);
  document.getElementById('readerLoad').style.display='none';
  document.getElementById('readerMain').style.display='';
  document.getElementById('readerTotal').textContent=bn(RD.total);
  renderReaderPage();
  initReaderGestures();
 }).catch(function(err){
  readerFail('<div class="card" style="text-align:center"><p>বইটি লোড করা যায়নি। আবার চেষ্টা করুন।</p></div>');
 });
}
function readerCaptureFocal(cx,cy){var stage=document.getElementById('readerStage'),canvas=document.getElementById('readerCanvas');if(!stage||!canvas)return;var r=stage.getBoundingClientRect();var fx=(cx==null?r.left+r.width/2:cx)-r.left,fy=(cy==null?r.top+r.height/2:cy)-r.top;var cw=canvas.clientWidth||1,ch=canvas.clientHeight||1;RD.focal={rx:(stage.scrollLeft+fx)/cw,ry:(stage.scrollTop+fy)/ch,fx:fx,fy:fy}}
function readerCapturePan(){var stage=document.getElementById('readerStage'),canvas=document.getElementById('readerCanvas');if(!stage||!canvas||RD.zoom<=1.01){RD.focal=null;return}var cw=canvas.clientWidth||1,ch=canvas.clientHeight||1;RD.focal={rx:(stage.scrollLeft+stage.clientWidth/2)/cw,ry:(stage.scrollTop+stage.clientHeight/2)/ch,fx:stage.clientWidth/2,fy:stage.clientHeight/2}}
function renderReaderPage(){
 if(!RD.doc)return;
 if(RD.rendering){RD.pending=RD.page;return}
 RD.rendering=true;
 var stage=document.getElementById('readerStage'),canvas=document.getElementById('readerCanvas');
 RD.doc.getPage(RD.page).then(function(page){
  var base=page.getViewport({scale:1});
  var cs=getComputedStyle(stage),pad=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
  var avail=Math.max(200,stage.clientWidth-pad);
  var cssW=Math.floor(avail*RD.zoom);
  var scale=cssW/base.width;
  var dpr=Math.min(window.devicePixelRatio||1,2);
  var vp=page.getViewport({scale:scale*dpr});
  canvas.width=Math.round(vp.width);canvas.height=Math.round(vp.height);
  canvas.style.width=cssW+'px';canvas.style.height=Math.floor(cssW*base.height/base.width)+'px';
  stage.style.touchAction=RD.zoom>1.01?'pan-x pan-y':'pan-y';if(RD.focal){stage.scrollLeft=Math.max(0,RD.focal.rx*cssW-RD.focal.fx);stage.scrollTop=Math.max(0,RD.focal.ry*(cssW*base.height/base.width)-RD.focal.fy)}
  return page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
 }).then(function(){
  RD.rendering=false;
  document.getElementById('readerPageInput').value=RD.page;
  document.getElementById('readerPageInfo2').innerHTML='পৃষ্ঠা <b>'+bn(RD.page)+'</b> / <b>'+bn(RD.total)+'</b>';
  document.getElementById('readerZoomVal').textContent=bn(Math.round(RD.zoom*100))+'%';var _rp=document.getElementById('readerPrev'),_rn=document.getElementById('readerNext');if(_rp)_rp.classList.toggle('dim',RD.page<=1);if(_rn)_rn.classList.toggle('dim',RD.page>=RD.total);
  recordHistory(RD.slug,RD.title,RD.cover,RD.page,RD.total);
  if(RD.pending!=null){var p=RD.pending;RD.pending=null;if(p!==RD.page){RD.page=p;renderReaderPage()}}
 }).catch(function(){RD.rendering=false});
}

window.readerSlide=function(dir){
 var canvas=document.getElementById('readerCanvas'),stage=document.getElementById('readerStage');
 if(!canvas||RD.rendering)return;
 readerCapturePan();var target=RD.page+dir;if(target<1||target>RD.total){canvas.style.transition='transform .25s ease';canvas.style.transform='';return}
 canvas.style.transition='transform .22s ease,opacity .22s ease';
 canvas.style.transform='translateX('+(dir>0?-46:46)+'px)';canvas.style.opacity='0.25';
 setTimeout(function(){
  RD.page=target;if(stage&&RD.zoom<=1.01){stage.scrollTop=0;stage.scrollLeft=0}
  canvas.style.transition='none';canvas.style.transform='translateX('+(dir>0?46:-46)+'px)';
  renderReaderPage();
  requestAnimationFrame(function(){requestAnimationFrame(function(){
   canvas.style.transition='transform .28s ease,opacity .28s ease';canvas.style.transform='';canvas.style.opacity='';
  })});
 },225);
};
function initReaderGestures(){
 var stage=document.getElementById('readerStage'),canvas=document.getElementById('readerCanvas');
 if(!stage||stage.dataset.gestures)return;stage.dataset.gestures='1';
 var sx=null,sy=null,st=0,dx=0,pinchD=0,pinchZ=1,lastTap=0,lastTapX=0,lastTapY=0,pinchCx=0,pinchCy=0;
 function dist(t){var a=t[0],b=t[1];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 stage.addEventListener('touchstart',function(e){
  if(e.touches.length===2){pinchD=dist(e.touches);pinchZ=RD.zoom;sx=null;pinchCx=(e.touches[0].clientX+e.touches[1].clientX)/2;pinchCy=(e.touches[0].clientY+e.touches[1].clientY)/2;var cr=canvas.getBoundingClientRect();canvas.style.transformOrigin=(pinchCx-cr.left)+'px '+(pinchCy-cr.top)+'px';canvas.style.transition='none'}
  else if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY;lastTapX=sx;lastTapY=sy;st=Date.now();dx=0}
 },{passive:true});
 stage.addEventListener('touchmove',function(e){
  if(e.touches.length===2&&pinchD>0){
   e.preventDefault();
   pinchCx=(e.touches[0].clientX+e.touches[1].clientX)/2;pinchCy=(e.touches[0].clientY+e.touches[1].clientY)/2;var z=Math.min(3,Math.max(0.5,pinchZ*dist(e.touches)/pinchD));
   canvas.style.transform='scale('+(z/RD.zoom)+')';canvas.dataset.pinchZoom=z;
   document.getElementById('readerZoomVal').textContent=bn(Math.round(z*100))+'%';
  }else if(sx!=null&&RD.zoom<=1.01&&e.touches.length===1){
   dx=e.touches[0].clientX-sx;var dy=e.touches[0].clientY-sy;
   if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>8){canvas.style.transition='none';canvas.style.transform='translateX('+(dx*0.55)+'px)'}
  }
 },{passive:false});
 stage.addEventListener('touchend',function(e){
  if(canvas.dataset.pinchZoom){
   readerCaptureFocal(pinchCx,pinchCy);RD.zoom=Math.round(parseFloat(canvas.dataset.pinchZoom)*20)/20;delete canvas.dataset.pinchZoom;pinchD=0;canvas.style.transformOrigin='';
   canvas.style.transform='';renderReaderPage();sx=null;return;
  }
  if(sx==null)return;
  var dt=Date.now()-st,adx=Math.abs(dx);sx=null;
  if(RD.zoom<=1.01&&(adx>64||(adx>34&&dt<260))){readerSlide(dx<0?1:-1);dx=0;return}
  canvas.style.transition='transform .25s ease';canvas.style.transform='';dx=0;
  var now=Date.now();
  if(now-lastTap<320){lastTap=0;readerCaptureFocal(lastTapX,lastTapY);RD.zoom=RD.zoom>1.01?1:2;if(RD.zoom<=1.01)RD.focal=null;renderReaderPage()}
  else lastTap=now;
 },{passive:true});
 var drag=null;
 stage.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&RD.zoom>1.01){drag={x:e.clientX,y:e.clientY,l:stage.scrollLeft,t:stage.scrollTop};stage.style.cursor='grabbing'}});
 stage.addEventListener('pointermove',function(e){if(drag){stage.scrollLeft=drag.l-(e.clientX-drag.x);stage.scrollTop=drag.t-(e.clientY-drag.y)}});
 ['pointerup','pointercancel','pointerleave'].forEach(function(ev){stage.addEventListener(ev,function(){drag=null;stage.style.cursor=''})});
}
window.readerGo=function(d){if(!RD.doc)return;readerCapturePan();var p=Math.min(RD.total,Math.max(1,RD.page+d));if(p!==RD.page){RD.page=p;renderReaderPage()}};
window.readerJump=function(v){if(!RD.doc)return;readerCapturePan();var p=Math.min(RD.total,Math.max(1,parseInt(v)||1));RD.page=p;renderReaderPage()};
window.readerZoom=function(d){readerCaptureFocal(null,null);RD.zoom=Math.min(3,Math.max(0.5,Math.round((RD.zoom+d)*10)/10));renderReaderPage()};
document.addEventListener('keydown',function(e){
 if(!RD.open)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return}
 if(RD.confirm)return;
 if(e.key==='ArrowRight')readerGo(1);else if(e.key==='ArrowLeft')readerGo(-1);
},true);
if(window.addEventListener)window.addEventListener('resize',function(){
 if(RD.open&&RD.doc)renderReaderPage();
});


/* skeleton screen (restored 2026-12-22) — only while data actually loading */
function skeletonHtml(path){var parts=(path||'/').split('/').filter(Boolean);var v=parts.length===0?'home':(parts.length>1?'detail':(['departments','activities','goals','faq','committee'].indexOf(parts[0])>=0?'list':'cards'));
 var L=function(c){return '<div class="skelLine '+c+'"></div>'};
 var hero=v==='home'?'<div class="skelHero"><div class="wrap">'+L('gold w30')+L('light big w70')+L('light big w50')+L('light w60')+'<div class="skelBtns"><div class="skelBtn"></div><div class="skelBtn ghost"></div></div></div></div>'
  :'<div class="skelPageHero"><div class="wrap">'+L('gold w30 center')+L('light big w50 center')+L('light w40 center')+'</div></div>';
 var body='',i;
 if(v==='detail')body='<div class="skelDetail"><div class="skelImg wide"></div>'+L('title w70')+L('w80')+L('w70')+L('w80')+L('short')+L('title w40')+L('w80')+L('w70')+L('short')+'<div class="skelBtns"><div class="skelBtn"></div><div class="skelBtn ghost"></div></div></div>';
 else if(v==='list'){body='<div class="skelList">';for(i=0;i<6;i++)body+='<div class="skelRow"><div class="skelDot"></div><div class="skelRowBody">'+L('w70')+L('w50')+'</div><div class="skelPill"></div></div>';body+='</div>'}
 else{body='<div class="skelHead">'+L('gold w30 center')+L('title w50 center')+'</div><div class="skelGrid">';for(i=0;i<6;i++)body+='<div class="skelCard"><div class="skelImg"></div>'+L('title w80')+L('w70')+L('short')+'<div class="skelBtn"></div></div>';body+='</div>'}
 return '<span class="skelSr" role="status">লোড হচ্ছে…</span><div class="skelWrap" aria-hidden="true">'+hero+'<section><div class="wrap">'+body+'</div></section></div>'}

function syncBottomBar(path){var u=document.getElementById('bbUser'),hst=document.getElementById('bbHistory');if(u)u.classList.toggle('on',['/login','/signup','/forgot-password','/account'].indexOf(path)>=0);if(hst)hst.classList.toggle('on',path==='/history'||path==='/read')}
function render(){
 if(window.closeUserSheet)closeUserSheet();if(window.closeMenu)closeMenu();
 var path=location.pathname.replace(/\/$/,'')||'/';
 document.querySelectorAll('.menu a').forEach(function(a){a.classList.toggle('on',a.getAttribute('href')===path)});
 document.body.classList.toggle('adminMode',path==='/admin');document.body.classList.toggle('homeMode',path==='/');document.body.style.overflow='';
 if(path==='/admin')return adminPage();
 if(D){var ae3=appEl();if(ae3)ae3.removeAttribute('aria-busy')}
 if(path==='/'&&window.__DHIFB_PRERENDER__){var ae=appEl();if(ae&&ae.querySelector('.hero')){observeReveals();return}}
 if(!D){var ae2=appEl();if(ae2)ae2.setAttribute('aria-busy','true');app.innerHTML=skeletonHtml(path);return}
 var parts=path.split('/').filter(Boolean),h='';
 if(path==='/')h=home();
 else if(path==='/about')h=aboutPage();
 else if(path==='/goals')h=head('লক্ষ্য ও উদ্দেশ্য','অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে')+goalsSection();
 else if(path==='/director')h=simplePage('পরিচালকের বাণী','','<div class="two"><div class="portrait"><img class="faceImg" src="'+esc(S('director_photo','/img/director-photo.webp'))+'" alt="এম ওমর ফারুক" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/img/director-photo.webp\'"><h3 style="color:#f5d67b">'+esc(S('director_name','এম ওমর ফারুক'))+'</h3><p>প্রতিষ্ঠাতা ও পরিচালক<br>কামিল মাস্টার্স (প্রথম শ্রেণি), হাদীস বিভাগ<br>ইসলামি আরবি বিশ্ববিদ্যালয়, ঢাকা<br>ডিপ্লোমা ইন লাইব্রেরি অ্যান্ড সায়েন্স</p></div><div><p class="quote">“'+esc(S('director_message','আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা। জ্ঞান, আমল, চরিত্র ও মানবসেবার সমন্বয়ে একটি আল্লাহভীরু প্রজন্ম তৈরি করাই আমাদের প্রচেষ্টা। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা আমাদের এই পথচলাকে এগিয়ে নেবে, ইনশাআল্লাহ।'))+'”</p><p>যোগাযোগ: '+esc(S('mobile','01744-976077'))+'</p></div></div>');
 else if(path==='/committee')h=head('কমিটি ও দায়িত্বশীল','পরিচালনা কমিটি ও দায়িত্বশীল ব্যক্তিবর্গ')+sec('পরিচালনা কমিটি','','<div class="grid">'+D.committee.map(function(c,ci){return '<div class="card committeeCard cardClickable reveal">'+cardLink('/committee/'+(ci+1),c.name+' — বিস্তারিত')+(c.photo?'<img class="cardImg" src="'+esc(c.photo)+'" alt="'+esc(c.name)+'" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/img/logo.webp\'">':'<div class="avatarFallback">👤</div>')+'<h3>'+esc(c.name)+'</h3><p><b style="color:#92700c">'+esc(c.designation)+'</b><br>'+esc(c.duty||'')+(c.phone?'<br>'+esc(c.phone):'')+'</p></div>'}).join('')+'</div>');
 else if(parts[0]==='committee'&&parts[1]){var ci2=parseInt(parts[1],10)-1;var cm=D.committee[ci2];h=cm?simplePage(esc(cm.name),esc(cm.designation),'<div class="card" style="text-align:center">'+(cm.photo?'<img class="faceImg" src="'+esc(cm.photo)+'" alt="'+esc(cm.name)+'">':'<div class="avatarFallback" style="margin:0 auto">👤</div>')+'<h3>'+esc(cm.name)+'</h3><p><b style="color:#92700c">'+esc(cm.designation)+'</b>'+(cm.duty?'<br>'+esc(cm.duty):'')+(cm.phone?'<br>📞 '+esc(cm.phone):'')+'</p><p><a class="btn ghost" href="/committee">সব কমিটি</a></p></div>'+shareBox()):simplePage('পাওয়া যায়নি','','<p><a href="/committee">কমিটি দেখুন</a></p>')}
 else if(parts[0]==='services'&&parts[1]){var si=parseInt(parts[1],10)-1;h=(si>=0&&si<svcList().length)?svcDetail(si):simplePage('পাওয়া যায়নি','','<p><a href="/departments">সব সেবা</a></p>')}
 else if(path==='/departments')h=head('সেবা ও বিভাগসমূহ','দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ-এর সেবা সমূহ')+servicesSection();
 else if(path==='/activities')h=head('কার্যক্রম','শিক্ষা, দাওয়াহ, প্রকাশনা, মানবিক সেবা ও মিডিয়া।')+activitiesSection()+sec('বার্ষিক কর্মসূচি','','<div class="tableWrap"><table><tr><th>সময়</th><th>কর্মসূচি</th></tr>'+[['রমজান','ইফতার ও খাদ্য সহযোগিতা, কুরআন বিতরণ'],['ঈদুল ফিতর','ঈদ উপহার বিতরণ'],['ঈদুল আজহা','কুরবানির গোশত বিতরণ'],['সারা বছর','বিনামূল্যে বই বিতরণ ও অনলাইন দাওয়াহ'],['অক্টোবর–নভেম্বর','ইসলামী মহাসম্মেলন'],['নভেম্বর–ডিসেম্বর','শীতবস্ত্র বিতরণ']].map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'}).join('')+'</table></div>',1);
 else if(parts[0]==='activities'&&parts[1]){var ai=parseInt(parts[1],10)-1;h=(ai>=0&&ai<actList().length)?actDetail(ai):simplePage('পাওয়া যায়নি','','<p><a href="/activities">সব কার্যক্রম</a></p>')}
 else if(path==='/projects')h=head('প্রকল্প','চলমান ও পরিকল্পনাধীন প্রকল্পসমূহ।')+sec('সব প্রকল্প','','<div class="grid projGrid">'+D.projects.map(function(p){return projCard(p)}).join('')+'</div>');
 else if(parts[0]==='projects'&&parts[1]){var p=D.projects.find(function(x){return x.slug===parts[1]});h=p?projDetail(p):simplePage('পাওয়া যায়নি','','<p>প্রকল্পটি পাওয়া যায়নি। <a href="/projects">সব প্রকল্প</a></p>')}
 else if(path==='/publications')h=head('দাওয়াহ প্রকাশনা','বই, ক্যালেন্ডার, ডায়েরি ও দাওয়াহমূলক প্রকাশনা')+sec('আমাদের প্রকাশনাসমূহ','কুরআন ও সহীহ হাদীসের আলোকে প্রকাশিত বই ও দাওয়াহ সামগ্রী।','<div class="grid bookGrid">'+D.publications.map(function(b){return bookCard(b)}).join('')+'</div>',0,'✦ দাওয়াহ প্রকাশনা ✦');
 else if(parts[0]==='publications'&&parts[1]){var b=D.publications.find(function(x){return x.slug===parts[1]});h=b?bookDetail(b):simplePage('পাওয়া যায়নি','','<p><a href="/publications">সব দাওয়াহ প্রকাশনা</a></p>')}
 else if(path==='/education')h=simplePage('শিক্ষা কার্যক্রম','আল-ফালাহ মাদ্রাসা কোচিং সেন্টার ও ভবিষ্যৎ শিক্ষা প্রতিষ্ঠান।','<div class="grid"><div class="card"><h3>আল-ফালাহ মাদ্রাসা কোচিং সেন্টার</h3><p>স্থান: কামদেবপুর, বিরল, দিনাজপুর<br>শিক্ষক: এম ওমর ফারুক<br>শ্রেণি: ষষ্ঠ থেকে দাখিল<br>বিষয়: আরবি, কুরআন, হাদীস, ফিকহ, বাংলা, ইংরেজি, গণিত<br>সময়: বিকাল ৩টা – সন্ধ্যা ৭টা<br>মাসিক বেতন: ৫০০ টাকা</p><a class="btn" href="/contact">ভর্তির যোগাযোগ</a></div><div class="card"><h3>Darul Hadith Ideal School</h3><p>Knowledge, Discipline, Excellence — জ্ঞান, শৃঙ্খলা, উৎকর্ষ। বাংলা, ইংরেজি ও আরবি সমন্বয়ে আধুনিক মাদ্রাসা/স্কুল গড়ার পরিকল্পনা।</p><span class="badge">পরিকল্পনাধীন — ভর্তি শুরু হয়নি</span></div><div class="card"><h3>কুইজ প্রতিযোগিতা</h3><p>ষষ্ঠ থেকে দশম শ্রেণির শিক্ষার্থীদের জন্য কুরআন, হাদীস, সীরাত ও ইসলামি ইতিহাস বিষয়ে প্রতিযোগিতা। পুরস্কার: বই, সনদ ও ক্রেস্ট।</p><a class="btn" href="/activities">বিস্তারিত দেখুন</a></div></div>');
 else if(path==='/library')h=simplePage('পাঠাগার','কামদেবপুর যুব কল্যাণ সংঘ ও পাঠাগার','<div class="card"><p style="font-size:18px">বই সংখ্যা: ১,০০০+<br>বিভাগ: কুরআন-হাদীস, ফিকহ, সীরাত, ইতিহাস, সাধারণ জ্ঞান, শিশু বই<br>খোলার সময়: বিকাল ৩টা – রাত ৮টা<br>সদস্য ফি: মাসে ৫০ টাকা<br>বই ধার: ৭ দিনের জন্য ২টি বই</p></div>');
 else if(path==='/news')h=head('খবর ও অনুষ্ঠান','সর্বশেষ খবর, ঘোষণা ও অনুষ্ঠান')+sec('সর্বশেষ খবর','ফাউন্ডেশনের কার্যক্রম, ঘোষণা ও অনুষ্ঠানের সর্বশেষ আপডেট।','<div class="grid newsGrid">'+D.news.map(function(n){return newsCard(n)}).join('')+'</div>',0,'✦ সর্বশেষ আপডেট ✦');
 else if(parts[0]==='news'&&parts[1]){var n=D.news.find(function(x){return x.slug===parts[1]});h=n?newsDetail(n):simplePage('পাওয়া যায়নি','','<p>খবরটি পাওয়া যায়নি। <a href="/news">সব খবর</a></p>')}
 else if(path==='/gallery')h=head('গ্যালারি','ফাউন্ডেশনের কার্যক্রমের আসল ছবি ও পোস্টার।')+sec('ছবির অ্যালবাম','','<div class="grid galGrid">'+D.gallery.filter(function(g){return g.image}).map(function(g){return galTile(g,D.gallery.indexOf(g),D.gallery.indexOf(g)<12)}).join('')+'</div>');
 else if(path==='/video')h=head('ভিডিও','Darul Hadith Media / Darul Hadeeth TV')+sec('ভিডিও ও মিডিয়া','','<div class="grid">'+[['▶️','দাওয়াহ ভিডিও','Facebook পেজে দেখুন','https://www.facebook.com/dhifb'],['▶️','Darul Hadeeth TV','Instagram-এ দেখুন','https://www.instagram.com/darulhadeethtv'],['🎙️','ইসলামি আলোচনা','সম্মেলন ও আলোচনার ভিডিও শীঘ্রই যোগ হবে','/news']].map(function(v){return '<div class="card" style="text-align:center"><div style="font-size:56px">'+v[0]+'</div><h3>'+v[1]+'</h3><p>'+v[2]+'</p><a class="btn" href="'+v[3]+'" target="_blank" rel="noopener">দেখুন</a></div>'}).join('')+'</div>');
 else if(path==='/donate'||path==='/monthly-donor'){
  var monthly=path==='/monthly-donor';
  h=head(monthly?'মাসিক দাতা হোন':'অনুদান করুন',monthly?'মাসে মাত্র ১০০ টাকা থেকে শুরু করে নিয়মিত সহযোগিতা করুন।':'আপনার সাদাকাহ হতে পারে সাদাকায়ে জারিয়া।')
  +'<section><div class="wrap"><div class="two" style="align-items:start"><div class="card"><h3>অনুদান পাঠানোর নম্বর</h3>'
  +payRow('বিকাশ (পার্সোনাল)',S('bkash','01730-590728'),'')+payRow('রকেট (পার্সোনাল)',S('rocket','01748-304274+1'),'')+payRow('নগদ (পার্সোনাল)',S('nagad','01744-976077'),'')
  +'<p><b>ব্যাংক:</b> '+esc(S('bank','ইসলামী ব্যাংক বাংলাদেশ, বিরল শাখা — অ্যাকাউন্ট: 2050-XXXX-XXXX-XXXX'))+'</p>'
  +'<h3>নির্দেশনা</h3><ol><li>পছন্দের মাধ্যমে টাকা পাঠান।</li><li>রেফারেন্সে খাত লিখুন: WINTER / BOOK / MONTHLY / GENERAL</li><li>স্ক্রিনশটসহ WhatsApp-এ জানান: '+esc(S('mobile','01744-976077'))+'</li><li>রসিদ/নিশ্চিতকরণ চেয়ে নিন।</li></ol><p><span class="badge">সতর্কতা</span> টাকা পাঠানোর আগে নম্বর নিশ্চিত করে নিন।</p></div>'
  +'<form class="form" onsubmit="return submitForm(event,\'/api/donation\',\'dmsg\')"><h3>'+(monthly?'মাসিক দাতার তথ্য দিন':'অনুদানের তথ্য জানান')+'</h3>'+formMsg('dmsg')
  +'<label>আপনার নাম</label><input name="donor_name" placeholder="নাম প্রকাশে অনিচ্ছুক হলে খালি রাখুন">'
  +'<label>মোবাইল নম্বর *</label><input name="phone" required placeholder="01XXXXXXXXX">'
  +'<label>অনুদানের পরিমাণ (টাকা) *</label><input name="amount" type="number" min="1" required value="'+(monthly?'100':'')+'">'
  +'<label>মাধ্যম</label><select name="method"><option>বিকাশ</option><option>রকেট</option><option>নগদ</option><option>ব্যাংক</option><option>নগদ অর্থ</option></select>'
  +'<label>খাত / প্রকল্প</label><select name="project"><option>'+(monthly?'মাসিক অনুদান':'সাধারণ অনুদান')+'</option>'+D.projects.map(function(p){return '<option>'+esc(p.title)+'</option>'}).join('')+'</select>'
  +'<label>রেফারেন্স / TrxID</label><input name="reference" placeholder="WINTER / BOOK / MONTHLY">'
  +'<p><button class="btn gold" style="width:100%">তথ্য জমা দিন</button></p></form></div></div></section>';
 }
 else if(path==='/volunteer')h=simplePage('আমাদের সঙ্গে যুক্ত হোন','সময়, শ্রম, দক্ষতা ও দোয়ার মাধ্যমে অংশ নিন।',unifiedForm('vmsg',true));
 else if(path==='/faq')h=simplePage('সাধারণ প্রশ্ন','','<div>'+[['দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ কোথায় অবস্থিত?','দিনাজপুর জেলার বিরল উপজেলার কামদেবপুর এলাকায়।'],['এটি কি সরকারি ইসলামিক ফাউন্ডেশন?','না। এটি সরকারি ইসলামিক ফাউন্ডেশন বাংলাদেশ থেকে আলাদা একটি প্রতিষ্ঠান।'],['প্রতিষ্ঠানটির মূল লক্ষ্য কী?','অহিভিত্তিক জীবন ও সমাজ গড়া — কুরআন ও সহীহ হাদীসের আলোকে শিক্ষা, দাওয়াহ, প্রকাশনা ও মানবিক সেবা।'],['কীভাবে অনুদান দিতে পারি?','অনুদান পেজে দেওয়া বিকাশ/রকেট নম্বরে টাকা পাঠিয়ে WhatsApp-এ জানাতে হবে। টাকা পাঠানোর আগে নম্বর নিশ্চিত করে নিন।'],['মাসিক অনুদান দেওয়া যায় কি?','হ্যাঁ, মাসে মাত্র ১০০ টাকা থেকেও মাসিক সহযোগিতা করা যায়।'],['বিনামূল্যে বই কীভাবে পাব?','01744-976077 নম্বরে কল বা WhatsApp করে বই পাওয়া যাবে কিনা জেনে নিন।'],['স্কুল/মাদ্রাসায় ভর্তি কবে?','শিক্ষা প্রতিষ্ঠানটি এখনো পরিকল্পনাধীন। ভর্তির তথ্য নিশ্চিত হলে ওয়েবসাইটে প্রকাশ করা হবে।'],['স্বেচ্ছাসেবী হিসেবে কীভাবে যুক্ত হব?','“যুক্ত হোন” পেজের ফরম পূরণ করুন অথবা WhatsApp-এ মেসেজ করুন।']].map(function(f){return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'}).join('')+'</div>');
 else if(path==='/contact'){var mob1=S('mobile','০১৭৪৪-৯৭৬০৭৭'),mob2=S('mobile2','০১৯৪৪-৯৭৬০৭৭'),med=S('media_phone','০১৭৩০-৯০৫৯২৮'),em=S('email','info@darulhadeethbd.com');
 var waNum=String(S('whatsapp','')).trim();
 var waHref=/^https?:\/\//.test(waNum)?waNum:'https://wa.me/88'+String(waNum||mob1).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/\D/g,'').replace(/^88/,'');
 var fbHref=S('facebook','https://www.facebook.com/dhifb'),igHref=S('instagram','https://www.instagram.com/darulhadeethtv');
 var ci=function(icon,label,val){var nw=/^[০-৯0-9+\-\s]+$/.test(val);if(val.indexOf('@')>0)val=val.replace('@','@<wbr>');if(label==='ঠিকানা')val=val.replace(/ ([^ ]+)$/,'&nbsp;$1');return '<div class="ciCard"><div class="ciTxt"><small>'+label+'</small><b'+(nw?' class="ciNowrap'+(val.indexOf('@')>0?' ciEmail':'')+'"':'')+'>'+val+'</b></div><span class="ciIcon">'+icon+'</span></div>'};
 h=head('যোগাযোগ করুন','')+'<section class="contactSec"><div class="wrap"><div class="two contactTwo" style="align-items:start"><div class="ciPanel reveal"><span class="kicker ciBadge">✦ যোগাযোগ তথ্য ✦</span><h2>যোগাযোগের তথ্য</h2><p class="ciSub">যেকোনো প্রয়োজনে যোগাযোগ করুন — আমরা আছি আপনার পাশে।</p><div class="ciGrid">'
 +ci('📍','ঠিকানা',esc(S('address','কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০')))
 +ci('📞','মোবাইল ১',esc(mob1))
 +ci('📱','মোবাইল ২',esc(mob2))
 +ci('🎥','দারুল হাদীছ মিডিয়া',esc(med))
 +ci('✉️','ইমেইল',esc(em))
 +ci('🕘','অফিস সময়',esc(S('office_time','শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা')))
 +'</div><div class="ciSocial"><a class="ciSoc ciFb" href="'+esc(fbHref)+'" target="_blank" rel="noopener">f&nbsp; Facebook</a><a class="ciSoc ciIg" href="'+esc(igHref)+'" target="_blank" rel="noopener">◎&nbsp; Instagram</a><a class="ciSoc ciWa2" href="'+esc(waHref)+'" target="_blank" rel="noopener">💬&nbsp; WhatsApp</a></div></div>'
 +unifiedForm('cmsg',false)+'</div></div></section>'}
 else if(path==='/login')h=loginPage();
 else if(path==='/signup')h=signupPage();
 else if(path==='/forgot-password')h=forgotPage();
 else if(path==='/read')h=readPage();
 else if(path==='/history')h=historyPage();
 else if(path==='/account')h=accountPage();
 else if(path==='/privacy')h=simplePage('গোপনীয়তা নীতি','','<div class="card"><p>দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ ওয়েবসাইট ব্যবহারকারীদের ব্যক্তিগত তথ্যের গোপনীয়তাকে সম্মান করে। যোগাযোগ, অনুদান ও স্বেচ্ছাসেবী ফরমে দেওয়া তথ্য শুধুমাত্র প্রতিষ্ঠানের কাজে ব্যবহার করা হবে এবং তৃতীয় পক্ষের কাছে বিক্রি বা হস্তান্তর করা হবে না।</p></div>');
 else if(path==='/terms')h=simplePage('শর্তাবলি','','<div class="card"><p>এই ওয়েবসাইটের লেখা, ছবি ও প্রকাশনা প্রতিষ্ঠানের অনুমতি ছাড়া বাণিজ্যিক কাজে ব্যবহার করা যাবে না। দ্বীনি প্রচারের উদ্দেশ্যে সূত্র উল্লেখ করে শেয়ার করা যাবে।</p><h3>অনুদান ফেরত নীতি</h3><p>ভুলবশত অনুদান পাঠালে ৭ দিনের মধ্যে প্রমাণসহ যোগাযোগ করলে যাচাই সাপেক্ষে ফেরতের ব্যবস্থা করা হবে।</p></div>');
 else h=simplePage('পেজ পাওয়া যায়নি (404)','','<div class="card" style="text-align:center"><div style="font-size:64px">🕌</div><p>আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি।</p><a class="btn" href="/">হোমে ফিরুন</a></div>');
 app.innerHTML=h;observeReveals();
 if(path==='/read'){var _q=new URLSearchParams(location.search);if(_q.get('book'))setTimeout(function(){openReaderPopup(_q.get('book'),_q.get('page'))},30)}
 if(path==='/history')initHistory();
 if(path==='/account')initAccount();
 syncBottomBar(path);
}
var ADMIN_TABLES={services:['title','description','content','icon','link','serial','image'],activities:['title','description','content','icon','link','serial'],goals:['title','serial'],news:['title','slug','category','image','summary','content','date','status'],projects:['title','slug','image','description','content','goal_amount','collected_amount','goal_label','status','serial'],publications:['title','slug','author','cover','pages','price','description','content','pdf','status'],gallery:['title','album','image','description'],committee:['name','designation','photo','phone','duty','serial']};
var adminTab='dashboard',adminRows=[],adminUser='',adminCache={},adminPendingEdit=null,adminPendingAdd=false;
var ADM_MANAGE=['projects','news','publications','gallery','committee','services','activities','goals','volunteers'];
var ADM_TABS=[['dashboard','ড্যাশবোর্ড','home'],['projects','প্রকল্প','mosque'],['news','খবর','news'],['publications','দাওয়াহ প্রকাশনা','book'],['gallery','গ্যালারি','image'],['committee','কমিটি','users'],['services','সেবা সমূহ','grid'],['activities','কার্যক্রম','hand'],['goals','লক্ষ্য ও উদ্দেশ্য','check'],['donations','অনুদান','heart'],['messages','বার্তা','mail'],['volunteers','স্বেচ্ছাসেবী','hand'],['members','সদস্য','users'],['push','নোটিফিকেশন','bell'],['sms','SMS ডিভাইস','mail'],['settings','সেটিংস','gear']];
var ADM_SUB={dashboard:'সব তথ্য এক নজরে',projects:'প্রকল্প যোগ, সম্পাদনা ও অগ্রগতি',news:'খবর প্রকাশ ও পরিচালনা',publications:'বই ও পত্রিকা পরিচালনা',gallery:'ছবি ও অ্যালবাম পরিচালনা',committee:'কমিটি ও দায়িত্বশীলগণ',services:'১৪টি সেবা ও বিভাগ পরিচালনা',activities:'কার্যক্রমসমূহ পরিচালনা',goals:'৯টি লক্ষ্য ও উদ্দেশ্য পরিচালনা',donations:'দাতাদের অনুদানের তথ্য',messages:'ওয়েবসাইট থেকে আসা বার্তা',volunteers:'স্বেচ্ছাসেবী আবেদনসমূহ',members:'বই পড়ার সদস্য অ্যাকাউন্ট',push:'Web Push নোটিফিকেশন ও পরিসংখ্যান',sms:'OTP SMS ডিভাইস ও লগ',settings:'ওয়েবসাইটের সব তথ্য বদলান'};
var ADM_ICON={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
 mosque:'<path d="M12 3v3"/><path d="M12 6c2.8 1.6 4.5 3.4 4.5 5.5H7.5C7.5 9.4 9.2 7.6 12 6Z"/><path d="M6 21v-7.5M18 21v-7.5M4 21h16"/><path d="M10 21v-3.2a2 2 0 0 1 4 0V21"/><path d="M3.5 21V9m17 12V9M2.5 9h2m15 0h2"/>',
 news:'<rect x="3" y="4" width="15" height="16" rx="2"/><path d="M18 8h2a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2"/><path d="M6.5 8h8M6.5 12h8M6.5 16h5"/>',
 book:'<path d="M12 6c-1.8-1.6-4.2-2.2-8-2v14c3.8-.2 6.2.4 8 2 1.8-1.6 4.2-2.2 8-2V4c-3.8-.2-6.2.4-8 2Z"/><path d="M12 6v14"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3.5 3.5L16 13l4 4"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 5.9M17.8 15.3c2 .7 3.2 2.2 3.7 4.7"/>',
 heart:'<path d="M12 20.5C6 16.5 3 13.3 3 9.6 3 6.9 5 5 7.6 5c1.7 0 3.4 1 4.4 2.5C13 6 14.7 5 16.4 5 19 5 21 6.9 21 9.6c0 3.7-3 6.9-9 10.9Z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
 hand:'<path d="M8 12V5.8a1.6 1.6 0 0 1 3.2 0V11m0-6.2v-1a1.6 1.6 0 0 1 3.2 0V11m0-5.6a1.6 1.6 0 0 1 3.2 0V13m0-4.4a1.6 1.6 0 0 1 3.2 0v5.2c0 4-2.8 7.2-7 7.2-3.4 0-5.2-1.5-7.2-4.6L4 12.6c-.6-1 .1-2.2 1.2-2.2.6 0 1.1.3 1.5.9L8 13.5"/>',
 gear:'<path d="M4 7h8.5M17.5 7H20M4 12h2.5M11.5 12H20M4 17h10.5M19.5 17H20"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="12" r="2.3"/><circle cx="17" cy="17" r="2.3"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.6 3.2H4.4L6 16Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
 logout:'<path d="M14 4h5a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20h-5"/><path d="m10 8-4 4 4 4M6 12h11"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.7 3.9 9S14.6 18.4 12 21c-2.6-2.6-3.9-5.7-3.9-9S9.4 5.6 12 3Z"/>',
 edit:'<path d="M14.5 5.5 18.5 9.5 9 19H5v-4l9.5-9.5Z"/><path d="m12.8 7.2 4 4"/>',
 trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
 check:'<path d="m4.5 12.5 5 5 10-11"/>',
 cal:'<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.6-4.6"/>',
 doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h5M10 17h5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5"/>'
};
function admIco(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ADM_ICON[n]||ADM_ICON.doc)+'</svg>'}
function admTabName(t){var f=ADM_TABS.find(function(x){return x[0]===t});return f?f[1]:t}
function admTabIcon(t){var f=ADM_TABS.find(function(x){return x[0]===t});return f?f[2]:'doc'}
function admThumb(src){src=String(src||'');if(/^\/img\/[^\/]+\.webp$/.test(src)&&src.indexOf('-43.webp')<0)return src.replace(/\.webp$/,'-43.webp');return src}
function admImg(src,alt,cls){var full=src||'/img/logo.webp';var th=admThumb(full);return '<img class="'+cls+'" src="'+esc(th)+'" alt="'+esc(alt||'')+'" loading="lazy" onerror="this.onerror=null;this.src=\''+esc(full)+'\'">'}
var ADM_AVA=['linear-gradient(145deg,#2BC48D,#065F46)','linear-gradient(145deg,#5B9BFF,#1D4ED8)','linear-gradient(145deg,#E9C85C,#92700C)','linear-gradient(145deg,#C084FC,#7E22CE)','linear-gradient(145deg,#F08BB4,#BE185D)','linear-gradient(145deg,#38BDF8,#0369A1)'];
function admAva(name,i){var ch=String(name||'?').trim().charAt(0)||'?';return '<span class="admRowAva" style="background:'+ADM_AVA[(i||0)%ADM_AVA.length]+'">'+esc(ch)+'</span>'}
function admDateBn(v){if(!v)return '';var s=String(v);var d=new Date(s.replace(' ','T')+(s.indexOf('T')<0&&s.length>10?'Z':''));if(isNaN(d))return s;try{return new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){return s}}
function admIsToday(v){if(!v)return false;var s=String(v);var d=new Date(s.replace(' ','T')+(s.indexOf('T')<0&&s.length>10?'Z':''));if(isNaN(d))return false;var n=new Date();return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate()}
function admStatusPill(st){var s=String(st||'').trim();if(!s)return '';var low=s.toLowerCase();var cls='gray',label=s;
 if(low==='pending'||s==='অপেক্ষমাণ'){cls='amber';label='⏳ অপেক্ষমাণ'}
 else if(low==='approved'||s==='অনুমোদিত'){cls='green';label='✅ অনুমোদিত'}
 else if(low==='rejected'||s==='প্রত্যাখ্যাত'){cls='red';label='❌ প্রত্যাখ্যাত'}
 else if(low==='new'){cls='pink';label='নতুন'}
 else if(low==='published'){cls='green';label='প্রকাশিত'}
 else if(low==='draft'){cls='amber';label='খসড়া'}
 else if(low==='completed'||low==='confirmed'||low==='paid'||low==='done'||s==='সম্পন্ন'){cls='green';label='সম্পন্ন'}
 else if(s.indexOf('চলমান')>=0)cls='green';
 else if(s.indexOf('পরিকল্পনা')>=0)cls='amber';
 else if(s.indexOf('সম্পন্ন')>=0)cls='blue';
 return '<span class="admPill '+cls+'">'+esc(label)+'</span>'}
function adminPage(){
 document.body.classList.add('adminMode');
 app.innerHTML='<div class="adm"><div class="admAuthWrap"><div style="width:100%;max-width:470px"><div class="admSkel"></div><div class="admSkel" style="height:120px"></div></div></div></div>';
 fetch('/api/admin/status').then(function(r){return r.json()}).then(function(s){
  if(s.needsSetup){admAuthForm('/api/admin/setup','প্রথমবার অ্যাডমিন তৈরি করুন','নিজের ইউজারনেম ও শক্তিশালী পাসওয়ার্ড সেট করুন','অ্যাডমিন তৈরি করুন',true);return}
  if(!s.loggedIn){admAuthForm('/api/admin/login','অ্যাডমিন লগইন','আসসালামু আলাইকুম, স্বাগতম','লগইন করুন',false);return}
  adminUser=s.username||'admin';admShell();rtConnect('admin');var ht=(location.hash||'').replace('#','');var lt='';try{lt=localStorage.getItem('dhifb-admin-tab')||''}catch(e){}adminLoad(ADM_TABS.some(function(t){return t[0]===ht})?ht:(ADM_TABS.some(function(t){return t[0]===lt})?lt:'dashboard'));
 }).catch(function(){app.innerHTML='<div class="adm"><div class="admAuthWrap"><div class="admEmpty" style="max-width:470px;width:100%"><b>তথ্য লোড করা যায়নি</b>পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।<p><button class="admBtn" onclick="adminPage()">আবার চেষ্টা করুন</button></p></div></div></div>'});
}
function admAuthForm(url,title,sub,btn,setup){
 app.innerHTML='<div class="adm"><div class="admAuthWrap"><form class="admAuth admAnim" method="post" action="/admin" onsubmit="return adminAuth(event,\''+url+'\')">'
 +'<div class="admAuthTop"><img src="/img/logo-192.webp" alt="DHIFB লোগো"><h2>'+title+'</h2><p>'+sub+'</p></div>'
 +'<div class="admAuthBody"><div class="msg" id="amsg"></div><input name="_hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'
 +(setup?'<p style="color:var(--mut);font-weight:600;margin:16px 0 0">এই পাসওয়ার্ড কারও সঙ্গে শেয়ার করবেন না।</p>':'')
 +'<label>ইউজারনেম</label><input name="username" required autocomplete="username" placeholder="ইউজারনেম লিখুন">'
 +'<label>পাসওয়ার্ড'+(setup?' <small>(কমপক্ষে ৮ অক্ষর)</small>':'')+'</label><input name="password" type="password" required autocomplete="'+(setup?'new-password':'current-password')+'"'+(setup?' minlength="8"':'')+' placeholder="পাসওয়ার্ড লিখুন">'
 +'<button class="admBtn gold">'+btn+' →</button>'
 +'<p class="admAuthFoot">📍 কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০<br><a href="/">← ওয়েবসাইটে ফিরুন</a></p></div></form></div></div>';
}
window.adminAuth=function(ev,url){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  if(d.ok){savePasswordCredential(b.username,b.password,b.username);adminPage()}else{var m=document.getElementById('amsg');if(m){m.className='msg err';m.textContent=d.error||'সমস্যা হয়েছে'}}}).catch(function(){var m=document.getElementById('amsg');if(m){m.className='msg err';m.textContent='নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।'}});return false};
window.adminLogout=function(){if(!confirm('লগআউট করতে চাচ্ছেন কি?'))return;try{localStorage.removeItem('dhifb-admin-tab')}catch(e){}admCloseSheets();fetch('/api/admin/logout',{method:'POST'}).then(adminPage)};
function admShell(){
 var admBtn=function(t){return '<button data-tab="'+t[0]+'" onclick="adminLoad(\''+t[0]+'\')">'+admIco(t[2])+'<span>'+t[1]+'</span><span class="admCount" id="admCount-'+t[0]+'" style="display:none"></span></button>'};
 var manageOpen=false;try{manageOpen=localStorage.getItem('dhifb-admin-manage-open')==='1'}catch(e){}
 var nav=ADM_TABS.filter(function(t){return t[0]==='dashboard'}).map(admBtn).join('')
  +'<button type="button" class="admManageBtn'+(manageOpen?' open':'')+'" id="admManageBtn" aria-expanded="'+manageOpen+'" onclick="admToggleManage()">'+admIco('grid')+'<span>ম্যানেজ করুন</span><span class="admChevron">›</span></button>'
  +'<div class="admSubNav'+(manageOpen?' open':'')+'" id="admSubNav">'+ADM_MANAGE.map(function(k){return admBtn(ADM_TABS.find(function(t){return t[0]===k}))}).join('')+'</div>'
  +ADM_TABS.filter(function(t){return t[0]!=='dashboard'&&ADM_MANAGE.indexOf(t[0])<0}).map(admBtn).join('');
 app.innerHTML='<div class="adm"><div class="admShell">'
 +'<aside class="admSide"><div class="admSideBrand"><img src="/img/logo-192.webp" alt="DHIFB লোগো"><span><b>অ্যাডমিন প্যানেল</b><small>ইসলামিক ফাউন্ডেশন • DHIFB</small></span></div>'
 +'<div class="admNavLabel">মেনু</div><nav class="admNav">'+nav+'</nav>'
 +'<div class="admNavLabel">অন্যান্য</div><nav class="admNav"><button onclick="location.href=\'/\'">'+admIco('globe')+'<span>ওয়েবসাইট দেখুন</span></button><button onclick="adminLogout()">'+admIco('logout')+'<span>লগআউট</span></button></nav>'
 +'<div class="admSideFoot">🕌 দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ<br>📍 কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০</div></aside>'
 +'<div class="admMainCol"><div class="admTop"><img class="admTopLogo" src="/img/logo-192.webp" alt="DHIFB লোগো">'
 +'<div class="admTopTitle"><b id="admTopTitle">অ্যাডমিন প্যানেল</b><small id="admTopSub">ইসলামিক ফাউন্ডেশন • DHIFB</small></div>'
 +'<button class="admIconBtn" onclick="adminLoad(\'messages\')" aria-label="বার্তা দেখুন">'+admIco('bell')+'<span class="admBellBadge" id="admBellBadge" style="display:none"></span></button>'
 +'<span class="admProfileWrap"><button type="button" class="admAvatar admTopAvatar" id="admTopAvatar" onclick="admProfileMenu(event)" aria-haspopup="true" aria-label="প্রোফাইল মেনু" title="'+esc(adminUser)+'">'+esc(String(adminUser||'A').charAt(0).toUpperCase())+'</button>'
 +'<span class="admProfileMenu" id="admProfileMenu"><span class="admProfileHead"><b id="admProfileName">'+esc(adminUser)+'</b><small id="admProfileEmail">অ্যাডমিন</small></span>'
 +'<button type="button" onclick="admOpenProfile()">✏️ Edit Profile</button>'
 +'<button type="button" onclick="admOpenProfile()">⚙️ Profile Settings</button>'
 +'<button type="button" class="danger" onclick="adminLogout()">🚪 Logout</button></span></span></div>'
 +'<div class="admContent" id="adminMain"><div class="admSkel"></div><div class="admSkel" style="height:130px"></div></div></div></div>'
 +'<nav class="admBottom" aria-label="অ্যাডমিন নেভিগেশন">'
 +'<button data-btab="dashboard" onclick="adminLoad(\'dashboard\')">'+admIco('home')+'হোম</button>'
 +'<button data-btab="projects" onclick="adminLoad(\'projects\')">'+admIco('mosque')+'প্রকল্প</button>'
 +'<span class="admPlusWrap"><button class="admPlus" onclick="admOpenSheet(\'add\')" aria-label="নতুন যোগ করুন">'+admIco('plus')+'</button><span class="admPlusLbl">যোগ করুন</span></span>'
 +'<button data-btab="donations" onclick="adminLoad(\'donations\')">'+admIco('heart')+'দান</button>'
 +'<button data-btab="more" onclick="admOpenSheet(\'more\')">'+admIco('grid')+'আরও</button></nav>'
 +'<div class="admSheetWrap" id="admSheetWrap"><div class="admSheetBg" onclick="admCloseSheets()"></div><div class="admSheet" id="admSheet"></div></div>'
 +'</div>';
}
var adminProfile=null;
window.admProfileMenu=function(ev){if(ev)ev.stopPropagation();var m=document.getElementById('admProfileMenu');if(m)m.classList.toggle('open');
 if(!adminProfile)fetch('/api/admin/profile').then(function(r){return r.json()}).then(function(d){if(d.ok){adminProfile=d.profile;admApplyProfile()}}).catch(function(){})};
window.admCloseProfileMenu=function(){var m=document.getElementById('admProfileMenu');if(m)m.classList.remove('open')};
document.addEventListener('click',function(e){var w=e.target.closest?e.target.closest('.admProfileWrap'):null;if(!w)admCloseProfileMenu()});
function admApplyProfile(){if(!adminProfile)return;var n=document.getElementById('admProfileName'),e=document.getElementById('admProfileEmail'),a=document.getElementById('admTopAvatar');
 if(n)n.textContent=adminProfile.name||adminProfile.username;if(e)e.textContent=adminProfile.email||'অ্যাডমিন';
 if(a&&adminProfile.photo)a.innerHTML='<img src="'+esc(adminProfile.photo)+'" alt="">';}
window.admOpenProfile=function(){admCloseProfileMenu();
 fetch('/api/admin/profile').then(function(r){return r.json()}).then(function(d){
  if(!d.ok){admToast(d.error||'প্রোফাইল লোড হয়নি','err');return}
  adminProfile=d.profile;admApplyProfile();var pr=d.profile;
  var wrap=document.getElementById('admModalWrap');
  if(!wrap){var main=document.getElementById('adminMain');if(main)main.insertAdjacentHTML('beforeend','<div class="admModalWrap" id="admModalWrap" aria-hidden="true"><div class="admModalBg"></div><div class="admModal" role="dialog" aria-modal="true" id="admModal"></div></div>');wrap=document.getElementById('admModalWrap')}
  var modal=document.getElementById('admModal');
  modal.innerHTML='<form id="admProfileForm" onsubmit="return admSaveProfile(event)">'
   +'<div class="admModalHead"><span class="admPHIco">'+admIco('users')+'</span><span class="admHeadTxt"><h3>Edit Profile</h3><p>নাম, ইমেইল, ছবি ও পাসওয়ার্ড বদলান</p></span><button type="button" class="admModalClose" onclick="admCloseForm()" aria-label="বন্ধ করুন">✕</button></div>'
   +'<div class="msg" id="admProfileMsg"></div><div class="admModalBody"><div class="admFields">'
   +'<div class="admField"><label>নাম</label><input name="name" value="'+esc(pr.name||'')+'" placeholder="আপনার নাম"></div>'
   +'<div class="admField"><label>ইমেইল</label><input name="email" type="email" value="'+esc(pr.email||'')+'" placeholder="email@example.com"></div>'
   +'<div class="admField wide"><label>প্রোফাইল ছবি</label>'+admUploadHtml('settings','photo',pr.photo||'')+'</div>'
   +'<div class="admField wide"><label>পাসওয়ার্ড পরিবর্তন <small>— বদলাতে না চাইলে খালি রাখুন</small></label></div>'
   +'<div class="admField"><label>বর্তমান পাসওয়ার্ড</label><input name="current" type="password" autocomplete="current-password"></div>'
   +'<div class="admField"><label>নতুন পাসওয়ার্ড <small>(কমপক্ষে ৮ অক্ষর)</small></label><input name="next" type="password" autocomplete="new-password"></div>'
   +'<div class="admField"><label>নতুন পাসওয়ার্ড আবার</label><input name="confirm" type="password" autocomplete="new-password"></div>'
   +'</div></div><div class="admModalFoot"><span class="admModalFootSpacer"></span><button type="button" class="admBtn ghost" onclick="admCloseForm()">Cancel</button><button class="admBtn gold">সেভ</button></div></form>';
  wrap.classList.add('open');wrap.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admSaveProfile=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 var msg=document.getElementById('admProfileMsg');
 var fail=function(t){if(msg){msg.className='msg err';msg.textContent=t}admToast(t,'err')};
 if(b.next&&b.next!==b.confirm){fail('নতুন পাসওয়ার্ড দুইবার এক হয়নি');return false}
 fetch('/api/admin/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:b.name,email:b.email,photo:b.photo})})
 .then(function(r){return r.json()}).then(function(d){
  if(!d.ok){fail(d.error||'সেভ হয়নি');return}
  var done=function(){admToast('প্রোফাইল সেভ হয়েছে ✓');adminProfile=null;admCloseForm();
   fetch('/api/admin/profile').then(function(r){return r.json()}).then(function(x){if(x.ok){adminProfile=x.profile;admApplyProfile()}}).catch(function(){})};
  if(b.next){fetch('/api/admin/profile/password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({current:b.current,next:b.next})})
   .then(function(r){return r.json()}).then(function(x){if(x.ok)done();else fail(x.error||'পাসওয়ার্ড বদলানো যায়নি')}).catch(function(){fail('নেটওয়ার্ক সমস্যা')})}
  else done();
 }).catch(function(){fail('নেটওয়ার্ক সমস্যা')});return false};
window.admOpenSheet=function(kind){
 var w=document.getElementById('admSheetWrap'),sh=document.getElementById('admSheet');if(!w||!sh)return;
 if(kind==='add'){
  var items=[['news','খবর যোগ','doc',''],['projects','প্রকল্প যোগ','mosque','gold'],['publications','বই যোগ','book','blue'],['gallery','গ্যালারি যোগ','image','pink'],['committee','কমিটি যোগ','users',''],['services','সেবা যোগ','grid','gold'],['activities','কার্যক্রম যোগ','hand','blue'],['goals','লক্ষ্য যোগ','check','pink']];
  sh.innerHTML='<div class="admSheetGrip"></div><h3>নতুন যোগ করুন</h3><p class="admSheetSub">কী যোগ করতে চান, বেছে নিন</p><div class="admSheetGrid">'
   +items.map(function(x){return '<button class="'+x[3]+'" onclick="admQuickAdd(\''+x[0]+'\')"><span class="admQTile">'+admIco(x[2])+'</span>'+x[1]+'</button>'}).join('')+'</div>';
 }else{
  var mItems=[['projects','প্রকল্প','mosque',''],['news','খবর','news','blue'],['publications','প্রকাশনা','book','gold'],['gallery','গ্যালারি','image','pink'],['committee','কমিটি','users',''],['services','সেবা সমূহ','grid','gold'],['activities','কার্যক্রম','hand','blue'],['goals','লক্ষ্য ও উদ্দেশ্য','check','pink'],['volunteers','স্বেচ্ছাসেবী','hand','']];
  var items2=[['messages','বার্তা','mail','pink'],['members','সদস্য','users','blue'],['sms','SMS ডিভাইস','mail','gold'],['settings','সেটিংস','gear','gray'],['__site','ওয়েবসাইট দেখুন','globe','gold'],['__logout','লগআউট','logout','red']];
  var mOpen=ADM_MANAGE.indexOf(adminTab)>=0;try{if(localStorage.getItem('dhifb-admin-manage-open')==='1')mOpen=true}catch(e){}
  var tile=function(x){return '<button class="'+x[3]+(adminTab===x[0]?' on':'')+'" onclick="admMoreGo(\''+x[0]+'\')"><span class="admQTile">'+admIco(x[2])+'</span>'+x[1]+'</button>'};
  sh.innerHTML='<div class="admSheetGrip"></div><h3>আরও অপশন</h3><p class="admSheetSub">সব বিভাগ এখানে পাবেন</p>'
   +'<button type="button" class="admSheetManage'+(mOpen?' open':'')+'" id="admSheetManage" aria-expanded="'+mOpen+'" onclick="admToggleSheetManage()">'+admIco('grid')+'<span>ম্যানেজ করুন</span><span class="admChevron">›</span></button>'
   +'<div class="admSheetSubGrid'+(mOpen?' open':'')+'" id="admSheetSubGrid"><div class="admSheetGrid">'+mItems.map(tile).join('')+'</div></div>'
   +'<div class="admSheetGrid" style="margin-top:13px">'+items2.map(tile).join('')+'</div>';
 }
 w.classList.add('open');document.body.style.overflow='hidden';
};
window.admToggleSheetManage=function(){var g=document.getElementById('admSheetSubGrid'),b=document.getElementById('admSheetManage');if(!g)return;var open=!g.classList.contains('open');g.classList.toggle('open',open);if(b){b.classList.toggle('open',open);b.setAttribute('aria-expanded',open)}try{localStorage.setItem('dhifb-admin-manage-open',open?'1':'0')}catch(e){}};
window.admCloseSheets=function(){var w=document.getElementById('admSheetWrap');if(w)w.classList.remove('open');document.body.style.overflow=''};
window.admQuickAdd=function(tab){admCloseSheets();adminPendingAdd=true;adminLoad(tab)};
window.admMoreGo=function(tab){admCloseSheets();if(tab==='__site'){location.href='/';return}if(tab==='__logout'){adminLogout();return}adminLoad(tab)};
window.adminGoEdit=function(tab,id){adminPendingEdit={tab:tab,id:id};adminLoad(tab)};
window.admToggleManage=function(force){var sub=document.getElementById('admSubNav'),btn=document.getElementById('admManageBtn');if(!sub)return;var open=typeof force==='boolean'?force:!sub.classList.contains('open');sub.classList.toggle('open',open);if(btn){btn.classList.toggle('open',open);btn.setAttribute('aria-expanded',open)}try{localStorage.setItem('dhifb-admin-manage-open',open?'1':'0')}catch(e){}};
function admSetNav(tab){
 if(ADM_MANAGE.indexOf(tab)>=0)admToggleManage(true);
 var mb=document.getElementById('admManageBtn');if(mb)mb.classList.toggle('child-on',ADM_MANAGE.indexOf(tab)>=0);
 document.querySelectorAll('.admNav button[data-tab]').forEach(function(b){b.classList.toggle('on',b.dataset.tab===tab)});
 document.querySelectorAll('.admBottom button[data-btab]').forEach(function(b){b.classList.toggle('on',b.dataset.btab===tab||(b.dataset.btab==='more'&&['news','publications','gallery','committee','services','activities','goals','messages','volunteers','members','sms','settings'].indexOf(tab)>=0))});
 var t=document.getElementById('admTopTitle'),s=document.getElementById('admTopSub');
 if(t)t.textContent=(tab==='dashboard'?'অ্যাডমিন প্যানেল':admTabName(tab));
 if(s)s.textContent=(tab==='dashboard'?'ইসলামিক ফাউন্ডেশন • DHIFB':ADM_SUB[tab]||'');
}
function admSetCounts(){
 ADM_TABS.forEach(function(t){var el=document.getElementById('admCount-'+t[0]);if(!el)return;var rows=adminCache[t[0]];
  if(rows&&t[0]!=='dashboard'&&t[0]!=='settings'){el.textContent=bn(rows.length);el.style.display=''}else el.style.display='none'});
 var msgs=adminCache.messages||[];var unread=msgs.filter(function(m){return String(m.status||'new')==='new'}).length;
 var bell=document.getElementById('admBellBadge');if(bell){bell.textContent=bn(unread);bell.style.display=unread?'grid':'none'}
}
function admFetchRows(tab){return fetch('/api/admin/'+tab).then(function(r){return r.json()}).then(function(d){var rows=d.rows||[];adminCache[tab]=rows;return rows}).catch(function(){return adminCache[tab]||[]})}
window.adminLoad=function(tab){
 adminTab=tab;try{localStorage.setItem('dhifb-admin-tab',tab);if(location.pathname.replace(/\/$/,'')==='/admin')history.replaceState({},'',location.pathname+'#'+tab)}catch(e){}admCloseSheets();admSetNav(tab);
 var main=document.getElementById('adminMain');if(!main)return;
 main.innerHTML='<div class="admSkel"></div><div class="admSkel" style="height:130px"></div><div class="admSkel" style="height:130px"></div>';
 window.scrollTo(0,0);
 if(tab==='dashboard'){
  Promise.all(['projects','news','publications','messages','donations','volunteers','gallery','committee','services','activities','goals','members','audit'].map(admFetchRows)).then(function(){
   admSetCounts();if(adminTab==='dashboard')admDashboard(main)});
  return;
 }
 if(tab==='sms'){
  fetch('/api/admin/sms').then(function(r){return r.json()}).then(function(d){
   if(adminTab!=='sms')return;
   if(d.ok)admSmsPage(main,d);else main.innerHTML='<div class="admEmpty"><b>তথ্য লোড করা যায়নি</b>'+esc(d.error||'')+'</div>';
  }).catch(function(){main.innerHTML='<div class="admEmpty"><b>নেটওয়ার্ক সমস্যা</b>আবার চেষ্টা করুন।</div>'});
  return;
 }
 if(tab==='push'){
  fetch('/api/admin/push').then(function(r){return r.json()}).then(function(d){
   if(adminTab!=='push')return;
   if(d.ok)admPushPage(main,d);else main.innerHTML='<div class="admEmpty"><b>তথ্য লোড করা যায়নি</b>'+esc(d.error||'')+'</div>';
  }).catch(function(){main.innerHTML='<div class="admEmpty"><b>নেটওয়ার্ক সমস্যা</b>আবার চেষ্টা করুন।</div>'});
  return;
 }
 admFetchRows(tab).then(function(rows){
  if(adminTab!==tab)return;
  adminRows=rows;admSetCounts();
  if(tab==='settings'){admSettings(main,rows);return}
  if(tab==='members'){admMembersPage(main,rows);return}
  if(tab==='donations'){admDonationsPage(main,rows);return}
  admListPage(main,tab,rows);
  if(adminPendingEdit&&adminPendingEdit.tab===tab){var pid=adminPendingEdit.id;adminPendingEdit=null;editRow(pid)}
  else if(adminPendingAdd){adminPendingAdd=false;admOpenForm()}
 });
};
window.admScrollForm=function(){admOpenForm()};
function admDashboard(main){
 var projects=adminCache.projects||[],news=adminCache.news||[],pubs=adminCache.publications||[],msgs=adminCache.messages||[],dons=adminCache.donations||[],vols=adminCache.volunteers||[];
 var unread=msgs.filter(function(m){return String(m.status||'new')==='new'}).length;
 var running=projects.filter(function(p){return String(p.status||'').indexOf('চলমান')>=0}).length;
 var published=news.filter(function(n){return String(n.status||'published')==='published'}).length;
 var todayDons=dons.filter(function(d){return admIsToday(d.date)});
 var todayTotal=todayDons.reduce(function(a,d){return a+(Number(d.amount)||0)},0);
 var totalDon=dons.reduce(function(a,d){return a+(Number(d.amount)||0)},0);
 var chipLabel=todayDons.length?'আজকের দান':'মোট দান',chipVal=todayDons.length?todayTotal:totalDon;
 var dateStr='';try{dateStr=new Intl.DateTimeFormat('bn-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())}catch(e){dateStr=admDateBn(new Date().toISOString())}
 var recentProj=projects.slice().sort(function(a,b){return (b.id||0)-(a.id||0)}).slice(0,4);
 var recentDon=dons.slice(0,5);
 var stats=[
  ['projects','s-em','mosque',projects.length,'প্রকল্প','মোট '+bn(projects.length)+'টি প্রকল্প'+(running?' • '+bn(running)+'টি চলমান':'')],
  ['news','s-blue','news',news.length,'খবর','মোট '+bn(news.length)+'টি খবর'+(published?' • '+bn(published)+'টি প্রকাশিত':'')],
  ['publications','s-gold','book',pubs.length,'দাওয়াহ প্রকাশনা','মোট '+bn(pubs.length)+'টি বই ও পত্রিকা'],
  ['messages','s-pink','mail',msgs.length,'বার্তা',unread?bn(unread)+'টি অপঠিত বার্তা ●':'সব বার্তা পড়া হয়েছে ✓']
 ];
 var h='<div class="admAnim">'
 +'<div class="admGreet"><div class="admGreetIn"><div class="admGreetTxt"><div class="admSalam">আসসালামু আলাইকুম 🌙</div><h2>স্বাগতম, অ্যাডমিন</h2>'
 +'<div class="admGreetDate">'+admIco('cal')+'<span>আজ '+esc(dateStr)+'</span></div>'+'</div>'
 +'<div class="admTodayChip"><span class="admChipIco">'+admIco('heart')+'</span><span><small>'+chipLabel+'</small><b>৳ '+bn(chipVal)+'</b></span></div>'
 +'</div></div>'
 +'<div class="admStats">'+stats.map(function(s){return '<button class="admStat '+s[1]+'" onclick="adminLoad(\''+s[0]+'\')"><span class="admStatIco">'+admIco(s[2])+'</span><span class="admStatNum">'+bn(s[3])+'</span><span class="admStatName">'+s[4]+'</span><span class="admStatSub">'+s[5]+'</span></button>'}).join('')+'</div>'
 +'<div class="admMiniStats">'
 +'<button class="admMini" onclick="adminLoad(\'donations\')"><span class="admStatIco" style="background:linear-gradient(145deg,#12A173,#065F46)">'+admIco('heart')+'</span><span><small>মোট অনুদান ('+bn(dons.length)+'টি)</small><b>৳ '+bn(totalDon)+'</b></span><span class="admGo">›</span></button>'
 +'<button class="admMini" onclick="adminLoad(\'volunteers\')"><span class="admStatIco" style="background:linear-gradient(145deg,#E9C85C,#92700C)">'+admIco('hand')+'</span><span><small>স্বেচ্ছাসেবী আবেদন</small><b>'+bn(vols.length)+' জন</b></span><span class="admGo">›</span></button>'
 +'</div>'
 +'<div class="admSecHead"><h3>দ্রুত অ্যাকশন</h3><button class="admSeeAll" onclick="admOpenSheet(\'more\')">সব দেখুন ›</button></div>'
 +'<div class="admQuick">'
 +'<button onclick="admQuickAdd(\'news\')"><span class="admQTile">'+admIco('doc')+'</span>খবর যোগ</button>'
 +'<button onclick="adminLoad(\'projects\')"><span class="admQTile">'+admIco('mosque')+'</span>প্রকল্প</button>'
 +'<button onclick="adminLoad(\'gallery\')"><span class="admQTile">'+admIco('image')+'</span>গ্যালারি</button>'
 +'<button onclick="adminLoad(\'services\')"><span class="admQTile">'+admIco('grid')+'</span>সেবা সমূহ</button>'
 +'<button onclick="adminLoad(\'activities\')"><span class="admQTile">'+admIco('hand')+'</span>কার্যক্রম</button>'
 +'<button onclick="adminLoad(\'goals\')"><span class="admQTile">'+admIco('check')+'</span>লক্ষ্য</button>'
 +'<button onclick="adminLoad(\'settings\')"><span class="admQTile">'+admIco('gear')+'</span>সেটিংস</button>'
 +'</div>'
 +'<div class="admSecHead"><h3>সাম্প্রতিক প্রকল্প</h3><button class="admSeeAll" onclick="adminLoad(\'projects\')">দেখুন সব ›</button></div>';
 if(recentProj.length){
  h+='<div class="admProjGrid">'+recentProj.map(function(p){
   return '<article class="admProj">'+admImg(imgFor(p),p.title,'')
    +'<div class="admProjBody"><h4>'+esc(p.title)+'</h4><div>'+admStatusPill(p.status||'চলমান')+'</div>'
    +'<div class="admBar"><i style="width:'+pct(p)+'%"></i></div>'
    +'<div class="admProjMeta"><span>সংগৃহীত <b>৳ '+bn(p.collected_amount)+'</b></span><span>/ লক্ষ্য <b>৳ '+bn(p.goal_amount)+'</b></span><span class="admProjPct">'+bn(pct(p))+'%</span></div>'
    +'<div class="admProjFoot"><button class="admBtn sm" onclick="adminGoEdit(\'projects\','+Number(p.id)+')">'+admIco('edit')+' এডিট</button></div>'
    +'</div></article>'}).join('')+'</div>';
 }else{
  h+='<div class="admEmpty"><span class="admEmptyIco">'+admIco('mosque')+'</span><b>এখনো কোনো প্রকল্প নেই</b>প্রথম প্রকল্পটি যোগ করে শুরু করুন।<p><button class="admBtn gold" onclick="admQuickAdd(\'projects\')">＋ প্রকল্প যোগ করুন</button></p></div>';
 }
 h+='<div class="admSecHead"><h3>সাম্প্রতিক দান</h3><button class="admSeeAll" onclick="adminLoad(\'donations\')">দেখুন সব ›</button></div>';
 if(recentDon.length){
  h+='<div class="admListCard">'+recentDon.map(function(d,i){
   return '<div class="admRow">'+admAva(d.donor_name,i)
    +'<div class="admRowMain"><b>'+esc(d.donor_name||'নাম প্রকাশে অনিচ্ছুক')+'</b><small>'+esc(d.project||'সাধারণ অনুদান')+(d.date?' • '+esc(admDateBn(d.date)):'')+(d.method?' • '+esc(d.method):'')+'</small></div>'
    +'<div class="admRowAmt"><b>৳ '+bn(d.amount)+'</b>'+admStatusPill(d.status||'pending')+'</div></div>'}).join('')+'</div>';
 }else{
  h+='<div class="admEmpty"><span class="admEmptyIco">'+admIco('heart')+'</span><b>এখনো কোনো অনুদানের তথ্য আসেনি</b>ওয়েবসাইট থেকে অনুদানের তথ্য জমা হলেই এখানে দেখা যাবে।</div>';
 }
 var auditRows=(adminCache.audit||[]).slice(0,8);
 h+='<div class="admSecHead"><h3>সাম্প্রতিক কার্যকলাপ</h3></div>';
 if(auditRows.length){
  var actLabel={login:'🔐 লগইন',login_failed:'⚠️ ভুল লগইন চেষ্টা',create:'➕ যোগ',update:'✏️ সম্পাদনা',delete:'🗑️ মুছুন',settings:'⚙️ সেটিংস',upload:'📤 ছবি আপলোড'};
  h+='<div class="admListCard">'+auditRows.map(function(r){
   var when='';try{when=new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(Number(r.created_at)))}catch(e){}
   return '<div class="admRow"><span class="admRowAva" style="background:linear-gradient(145deg,#2BC48D,#065F46);font-size:17px">•</span>'
    +'<div class="admRowMain"><b>'+esc(actLabel[r.action]||r.action)+'</b><small>'+esc(r.detail||'')+(r.username?' • '+esc(r.username):'')+'</small></div>'
    +'<div class="admRowAmt"><small>'+esc(when)+'</small></div></div>'}).join('')+'</div>';
 }else{
  h+='<div class="admEmpty"><b>এখনো কোনো কার্যকলাপ রেকর্ড হয়নি</b>অ্যাডমিনে কাজ করলেই এখানে ইতিহাস দেখা যাবে।</div>';
 }
 h+='</div>';
 main.innerHTML=h;
}
var ADM_FIELD_LABEL={title:'শিরোনাম',slug:'স্লাগ (ইংরেজি লিংক)',category:'বিভাগ',image:'ছবি',summary:'সংক্ষিপ্ত বিবরণ',content:'বিস্তারিত লেখা',date:'তারিখ',status:'অবস্থা',description:'বিবরণ',goal_amount:'লক্ষ্য বাজেট (টাকা)',collected_amount:'সংগৃহীত (টাকা)',goal_label:'লক্ষ্যের বিবরণ',serial:'ক্রমিক নম্বর',author:'লেখক / প্রকাশক',cover:'প্রচ্ছদের ছবি',pages:'পৃষ্ঠা সংখ্যা',price:'মূল্য',album:'অ্যালবাম',name:'নাম',designation:'পদবি',photo:'ছবি',phone:'মোবাইল নম্বর',duty:'দায়িত্ব',icon:'আইকন (ইমোজি)',link:'লিংক (যেমন /contact)',pdf:'PDF ফাইল'};
var ADM_FIELD_HINT={slug:'খালি রাখলে শিরোনাম থেকে নিজে তৈরি হবে',image:'যেমন: /img/winter.webp',cover:'যেমন: /img/tinoti-cover.webp',photo:'যেমন: /img/director.webp',status:'যেমন: চলমান / পরিকল্পনাধীন / সম্পন্ন',date:'যেমন: ২০২৬-১২-২০'};

/* ===== Admin image upload (device file -> compress -> D1 media) ===== */
function admImgKind(tab,c){if(c==='og_image')return 'og';if(c==='favicon_image')return 'favicon';if(c==='logo_image')return 'logo';if(c==='photo'||c==='developer_image'||c==='director_photo')return 'square';if(c==='about_intro_image')return 'portrait';return 'card'}
function admImgHint(kind){return kind==='og'?'প্রয়োজনীয় সাইজ: ১২০০×৬৩০ (OG শেয়ার ছবি)':kind==='favicon'?'প্রয়োজনীয় সাইজ: ১:১ বর্গ, ৫১২×৫১২':kind==='logo'?'প্রয়োজনীয় সাইজ: ১:১ বর্গ, ৭২০×৭২০ (লোগো)':kind==='square'?'প্রয়োজনীয় সাইজ: ১:১ বর্গ, ৭২০×৭২০':kind==='portrait'?'প্রয়োজনীয় সাইজ: পোর্ট্রেট, ৭৬০×১১১১':'প্রয়োজনীয় সাইজ: ৪:৩, ৯৬০×৭২০ (কার্ড ছবি)'}
function admUploadHtml(tab,c,value){
 var kind=admImgKind(tab,c);
 return '<div class="admUpload" data-kind="'+kind+'">'
 +'<span class="admUploadPrev kind-'+kind+'">'+(value?'<img src="'+esc(value)+'" alt="">':'<span class="admUploadEmpty">🖼️<small>ছবি নেই</small></span>')+'</span>'
 +'<span class="admUploadMain"><span class="admUploadBtns">'
 +'<label class="admBtn sm gold admUploadPick">📤 আপলোড করুন<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onchange="admUploadFile(this)"></label>'
 +'<button type="button" class="admBtn sm danger admUploadDel" onclick="admUploadRemove(this)" aria-label="ছবি সরান" title="ছবি সরান">🗑</button></span>'
 +'<input class="admUploadUrl" name="'+c+'" value="'+esc(value||'')+'" placeholder="অথবা ছবির লিংক বসান" oninput="admUploadUrlSync(this)">'
 +'<small class="admUploadHint">'+admImgHint(kind)+' — এই মাপের ছবি আপলোড করুন</small>'
 +'<small class="admUploadStatus"></small></span></div>';
}
window.admUploadUrlSync=function(inp){var w=inp.closest('.admUpload');if(!w)return;var prev=w.querySelector('.admUploadPrev');
 prev.innerHTML=inp.value?'<img src="'+esc(inp.value)+'" alt="">':'<span class="admUploadEmpty">🖼️<small>ছবি নেই</small></span>'};
window.admUploadRemove=function(btn){var w=btn.closest('.admUpload');if(!w)return;var inp=w.querySelector('.admUploadUrl');var old=inp.value;
 inp.value='';admUploadUrlSync(inp);
 var m=String(old||'').match(/^\/api\/media\/(\d+)$/);
 if(m)fetch('/api/admin/media/'+m[1],{method:'DELETE'}).catch(function(){});
 var st=w.querySelector('.admUploadStatus');if(st)st.textContent='ছবি সরানো হয়েছে — সংরক্ষণ করলেই কার্যকর হবে'};
function admCompressImage(file,kind){
 return new Promise(function(resolve,reject){
  var img=new Image();var url=URL.createObjectURL(file);
  img.onload=function(){URL.revokeObjectURL(url);
   var W=kind==='card'?960:kind==='portrait'?760:kind==='og'?1200:kind==='favicon'?512:720;
   var H=kind==='card'?720:kind==='portrait'?1111:kind==='og'?630:kind==='favicon'?512:720;
   var cv=document.createElement('canvas');cv.width=W;cv.height=H;
   var ctx=cv.getContext('2d');
   if(kind==='logo'||kind==='favicon'){
     var sc0=Math.min(W/img.width,H/img.height);
     ctx.drawImage(img,(W-img.width*sc0)/2,(H-img.height*sc0)/2,img.width*sc0,img.height*sc0);
   }else{
     /* blurred cover background + full image contained (no important crop) */
     var sc=Math.max(W/img.width,H/img.height);
     ctx.filter='blur(28px) brightness(.72)';
     ctx.drawImage(img,(W-img.width*sc)/2,(H-img.height*sc)/2,img.width*sc,img.height*sc);
     ctx.filter='none';
     var sc2=Math.min(W/img.width,H/img.height);
     ctx.drawImage(img,(W-img.width*sc2)/2,(H-img.height*sc2)/2,img.width*sc2,img.height*sc2);
   }
   var out=cv.toDataURL('image/webp',0.82);
   if(out.indexOf('data:image/webp')!==0)out=cv.toDataURL('image/jpeg',0.85);
   resolve(out)};
  img.onerror=function(){URL.revokeObjectURL(url);reject(new Error('bad image'))};
  img.src=url;
 });
}
window.admUploadFile=function(fileInp){
 var file=fileInp.files&&fileInp.files[0];if(!file)return;
 var w=fileInp.closest('.admUpload');var st=w.querySelector('.admUploadStatus');
 var inp=w.querySelector('.admUploadUrl');var kind=w.dataset.kind||'card';
 if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){st.textContent='শুধু JPG, PNG, WebP বা GIF ছবি দেওয়া যাবে';return}
 if(file.size>12*1024*1024){st.textContent='ছবি অনেক বড় (সর্বোচ্চ ১২MB)';return}
 st.textContent='ছবি সাজানো হচ্ছে…';
 admCompressImage(file,kind).then(function(dataUrl){
  st.textContent='আপলোড হচ্ছে…';
  return fetch('/api/admin/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dataUrl:dataUrl})})
   .then(function(r){return r.json()}).then(function(d){
     if(d.ok&&d.url){inp.value=d.url;admUploadUrlSync(inp);st.textContent='✓ ছবি আপলোড হয়েছে — সংরক্ষণ করলেই ওয়েবসাইটে দেখা যাবে';if(window.admToast)admToast('ছবি আপলোড হয়েছে ✓')}
     else st.textContent=d.error||'আপলোড হয়নি, আবার চেষ্টা করুন';
   });
 }).catch(function(){st.textContent='ছবিটি পড়া যায়নি, অন্য ছবি চেষ্টা করুন'});
 fileInp.value='';
};
window.admUploadPdf=function(fileInp){
 var file=fileInp.files&&fileInp.files[0];if(!file)return;
 var wrap=fileInp.closest('.admUpload'),inp=wrap.querySelector('.admPdfUrl'),st=wrap.querySelector('.admUploadStatus');
 if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name)){st.textContent='শুধু PDF ফাইল দেওয়া যাবে';fileInp.value='';return}
 if(file.size>25*1024*1024){st.textContent='PDF অনেক বড় — সর্বোচ্চ ২৫MB দেওয়া যাবে';fileInp.value='';return}
 var form=fileInp.closest('form');
 var slugEl=form?form.querySelector('[name="slug"]'):null;
 var titleEl=form?form.querySelector('[name="title"]'):null;
 var slug=((slugEl&&slugEl.value)||'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 if(!slug)slug=file.name.replace(/\.pdf$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 if(!slug)slug='book-'+Date.now().toString(36);
 st.textContent='PDF GitHub-এ আপলোড হচ্ছে… ০%';
 var xhr=new XMLHttpRequest();
 xhr.open('POST','/api/admin/book-pdf?slug='+encodeURIComponent(slug));
 xhr.setRequestHeader('Content-Type','application/pdf');
 xhr.upload.onprogress=function(e){if(e.lengthComputable)st.textContent='PDF GitHub-এ আপলোড হচ্ছে… '+bn(Math.round(e.loaded/e.total*100))+'%'};
 xhr.onload=function(){
  var d={};try{d=JSON.parse(xhr.responseText)}catch(e){}
  if(d.ok&&d.pdf){inp.value=d.pdf;
   st.innerHTML='✓ PDF GitHub-এ আপলোড হয়েছে — সেভ করলেই ওয়েবসাইটে অনলাইনে পড়ুন বাটন দেখাবে'
    +(d.liveUrl?'<br><a href="'+esc(d.liveUrl)+'" target="_blank" rel="noopener">GitHub লাইভ লিংক (প্রাইভেট)</a>':'');
   if(window.admToast)admToast('PDF GitHub-এ আপলোড হয়েছে ✓')}
  else st.textContent=d.error||'আপলোড হয়নি, আবার চেষ্টা করুন';
 };
 xhr.onerror=function(){st.textContent='আপলোড হয়নি, নেটওয়ার্ক দেখে আবার চেষ্টা করুন'};
 xhr.send(file);fileInp.value='';
};
window.admRemovePdf=function(btn){var wrap=btn.closest('.admUpload'),inp=wrap.querySelector('.admPdfUrl');var old=inp.value;inp.value='';
 var st=wrap.querySelector('.admUploadStatus');
 var m=String(old||'').match(/^\/api\/media\/(\d+)$/);if(m)fetch('/api/admin/media/'+m[1],{method:'DELETE'}).catch(function(){});
 if(/^github:/.test(String(old||''))){
  st.textContent='GitHub থেকে PDF মুছা হচ্ছে…';
  fetch('/api/admin/book-pdf',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({pdf:old})})
  .then(function(r){return r.json()}).then(function(d){st.textContent=d.ok?'PDF সরানো হয়েছে — সেভ করলেই কার্যকর হবে':(d.error||'GitHub থেকে মুছতে পারা যায়নি')})
  .catch(function(){st.textContent='GitHub থেকে মুছতে পারা যায়নি, আবার চেষ্টা করুন'});
 }else st.textContent='PDF সরানো হয়েছে — সেভ করলেই কার্যকর হবে';};
function admSyncUploads(scope){(scope||document).querySelectorAll('.admUploadUrl').forEach(function(inp){admUploadUrlSync(inp)})}

function admFieldHtml(tab,c){
 var label=ADM_FIELD_LABEL[c]||c,hint=ADM_FIELD_HINT[c];
 if(tab==='news'&&c==='status')hint='published = প্রকাশিত, draft = খসড়া';
 var wide=(c==='description'||c==='content'||c==='summary'||c==='title'||c==='goal_label'||c==='duty'||c==='link');
 var input;
 if(c==='pdf')return '<div class="admField wide"><label>'+esc(label)+' <small>— আপলোড করলেই প্রাইভেট GitHub-এ যাবে (সর্বোচ্চ ২৫MB, PDF ফাইল), থাকলে ওয়েবসাইটে অনলাইনে পড়ুন বাটন দেখাবে (সদস্য লগইন করে পড়বে, ডাউনলোড বাটন নেই)</small></label><div class="admUpload"><span class="admUploadMain"><span class="admUploadBtns"><label class="admBtn sm gold admUploadPick">📄 আপলোড করুন<input type="file" accept="application/pdf" hidden onchange="admUploadPdf(this)"></label><button type="button" class="admBtn sm danger admUploadDel" onclick="admRemovePdf(this)" aria-label="PDF সরান" title="PDF সরান">🗑</button></span><input class="admPdfUrl" name="pdf" value="" placeholder="আপলোডের পর GitHub পথ এখানে আসবে, অথবা PDF লিংক বসান"><small class="admUploadStatus"></small></span></div></div>';
 if(c==='image'||c==='cover'||c==='photo')return '<div class="admField wide"><label>'+esc(label)+' <small>— ডিভাইস থেকে আপলোড করুন অথবা লিংক বসান</small></label>'+admUploadHtml(tab,c,'')+'</div>';
 if(c==='description'||c==='content'||c==='summary')input='<textarea name="'+c+'" rows="'+(c==='content'?12:6)+'" maxlength="200000" placeholder="'+esc(label)+' লিখুন (৫,০০০–৭,০০০ শব্দ পর্যন্ত লেখা যাবে)"></textarea>';
 else if(c==='goal_amount'||c==='collected_amount'||c==='serial')input='<input name="'+c+'" type="number" min="0" inputmode="numeric" placeholder="0">';
 else input='<input name="'+c+'" placeholder="'+esc(label)+' লিখুন">';
 return '<div class="admField'+(wide?' wide':'')+'"><label>'+esc(label)+(hint?' <small>— '+esc(hint)+'</small>':'')+'</label>'+input+'</div>';
}
function admCardHtml(tab,r,i){
 var search=esc(Object.keys(r).map(function(k){return r[k]==null?'':String(r[k])}).join(' ').toLowerCase());
 if(tab==='gallery'){
  var gsrc=r.image||'/img/logo.webp',gth=admThumb(gsrc),gtitle=r.title||('#'+r.id);
  var gimg='<img class="admGalBlur" src="'+esc(gth)+'" alt="" aria-hidden="true" loading="lazy" onerror="this.onerror=null;this.src=\''+esc(gsrc)+'\'">'
   +'<img class="admGalImg" src="'+esc(gth)+'" alt="'+esc(gtitle)+'" loading="lazy" onerror="this.onerror=null;this.src=\''+esc(gsrc)+'\'">';
  return '<article class="admCard admGalTile" data-search="'+search+'">'+gimg
   +'<span class="admGalActions">'
   +'<button type="button" class="admGalBtn edit" onclick="editRow('+Number(r.id)+')" aria-label="এডিট" title="এডিট">'+admIco('edit')+'</button>'
   +'<button type="button" class="admGalBtn del" onclick="delRow('+Number(r.id)+')" aria-label="মুছুন" title="মুছুন">'+admIco('trash')+'</button>'
   +'</span><h4 class="admGalTitle">'+esc(gtitle)+'</h4></article>';
 }
 if(tab==='committee'){
  var cname=r.name||('#'+r.id),cdesc=[r.designation,r.duty].filter(Boolean).join(' • ');
  var cimg=r.photo?('<img class="admComBlur" src="'+esc(admThumb(r.photo))+'" alt="" aria-hidden="true" loading="lazy" onerror="this.onerror=null;this.src=\''+esc(r.photo)+'\'"><img class="admComImg" src="'+esc(admThumb(r.photo))+'" alt="'+esc(cname)+'" loading="lazy" onerror="this.onerror=null;this.src=\''+esc(r.photo)+'\'">')
   :'<span class="admComAva" style="background:'+ADM_AVA[(i||0)%ADM_AVA.length]+'">'+esc(String(cname).trim().charAt(0)||'?')+'</span>';
  return '<article class="admCard admComCard" data-search="'+search+'"><span class="admComMedia">'+cimg+'</span>'
   +'<span class="admComBody"><h4 class="admComTitle">'+esc(cname)+'</h4><span class="admComDesc">'+esc(cdesc)+'</span>'
   +'<span class="admComFoot"><button type="button" class="admBtn sm admComBtn" onclick="editRow('+Number(r.id)+')">'+admIco('edit')+' এডিট</button>'
   +'<button type="button" class="admBtn sm danger admComBtn" onclick="delRow('+Number(r.id)+')">'+admIco('trash')+' মুছুন</button></span></span></article>';
 }
 if(tab==='donations'){
  var dst=String(r.status||'pending').toLowerCase();
  var ddesc=[r.project,r.method,r.reference?('TrxID: '+r.reference):'',r.phone,admDateBn(r.date)].filter(Boolean).join(' • ');
  return '<article class="admCard" data-search="'+search+'">'+admAva(r.donor_name,i)
   +'<div class="admCardBody"><h4>'+esc(r.donor_name||'নাম প্রকাশে অনিচ্ছুক')+' — ৳ '+bn(r.amount)+'</h4><div class="admMeta">'+esc(ddesc)+'</div>'
   +'<div class="admDonStatusRow">'+admStatusPill(dst)
   +'<button type="button" class="admBtn sm donStBtn'+(dst==='approved'?' on':'')+'" onclick="admDonStatus('+Number(r.id)+',\'approved\')">✅ অনুমোদিত</button>'
   +'<button type="button" class="admBtn sm donStBtn'+(dst==='pending'?' on':'')+'" onclick="admDonStatus('+Number(r.id)+',\'pending\')">⏳ অপেক্ষমাণ</button>'
   +'<button type="button" class="admBtn sm danger donStBtn'+(dst==='rejected'?' on':'')+'" onclick="admDonStatus('+Number(r.id)+',\'rejected\')">❌ প্রত্যাখ্যাত</button>'
   +'<button type="button" class="admBtn sm danger" onclick="delRow('+Number(r.id)+')">'+admIco('trash')+' মুছুন</button>'
   +'</div></div></article>';
 }
 var head='';
 if(tab==='projects'||tab==='news'||tab==='publications')head=admImg(imgFor(r),r.title,'admThumb');
 else if(tab==='gallery')head=admImg(r.image||'/img/logo.webp',r.title,'admThumb');
 else if(tab==='committee')head=r.photo?admImg(r.photo,r.name,'admThumb'):admAva(r.name,i);
 else if(tab==='services'||tab==='activities')head='<span class="admRowAva" style="background:linear-gradient(145deg,#2BC48D,#065F46);font-size:22px">'+esc(r.icon||'✦')+'</span>';
 else if(tab==='goals')head='<span class="admRowAva" style="background:linear-gradient(145deg,#E9C85C,#92700C)">'+bn(r.serial||(i+1))+'</span>';
 else head=admAva(r.donor_name||r.name,i);
 var title=r.title||r.name||r.donor_name||('#'+r.id);
 var desc=String(r.description||r.summary||r.duty||r.message||r.project||'').slice(0,180);
 var cols=ADMIN_TABLES[tab];
 return '<article class="admCard" data-search="'+search+'">'+head
  +'<div class="admCardBody"><h4>'+esc(title)+'</h4>'+(desc?'<div class="admMeta">'+esc(desc)+'</div>':'')
  +'<div class="admCardFoot">'+(cols?'<button class="admBtn sm" onclick="editRow('+Number(r.id)+')">'+admIco('edit')+' এডিট</button>':'')
  +'<button class="admBtn sm danger" onclick="delRow('+Number(r.id)+')">'+admIco('trash')+' মুছুন</button>'
  +'</div></div></article>';
}

/* ===== Admin toast ===== */
window.admToast=function(msg,type){
 var box=document.getElementById('admToasts');
 if(!box){box=document.createElement('div');box.id='admToasts';box.className='admToasts';document.body.appendChild(box)}
 var t=document.createElement('div');t.className='admToast '+(type||'ok');
 t.innerHTML='<span>'+(type==='err'?'⚠️':'✅')+'</span><span>'+esc(msg)+'</span>';
 box.appendChild(t);
 requestAnimationFrame(function(){t.classList.add('show')});
 setTimeout(function(){t.classList.remove('show');setTimeout(function(){t.remove()},350)},3400);
};


/* ===== Admin: members + SMS device ===== */
function admMembersPage(main,rows){
 var h='<div class="admAnim"><div class="admPageHead"><span class="admPHIco">'+admIco('users')+'</span>'
  +'<span class="admHeadTxt"><h2>সদস্য</h2><p>বই পড়ার সদস্য অ্যাকাউন্ট • মোট '+bn(rows.length)+' জন</p></span></div>';
 h+='<div class="admSearch">'+admIco('search')+'<input type="search" placeholder="নাম, মোবাইল, জেলা, পেশা, ঠিকানা খুঁজুন…" oninput="admFilter(this.value)" aria-label="সদস্য খুঁজুন"></div>';
 if(rows.length){
  h+='<div class="admCards" id="admCards">'+rows.map(function(r,i){
   var search=esc((r.name+' '+r.phone+' '+(r.district||'')+' '+(r.occupation||'')+' '+(r.address||'')+' '+(r.about||'')).toLowerCase());
   return '<article class="admCard" data-search="'+search+'">'+(r.photo?'<img class="admMemberPhoto" src="'+esc(r.photo)+'" alt="'+esc(r.name)+'">':admAva(r.name,i))
   +'<div class="admCardBody"><h4>'+esc(r.name)+(r.blocked?' <span class="admPill pink">ব্লক</span>':' <span class="admPill green">সক্রিয়</span>')+'</h4>'
   +'<div class="admMeta">📞 '+esc(r.phone)+'<br>যোগদান: '+esc(admDateBn(r.created_at?new Date(r.created_at).toISOString():''))
   +(r.last_login_at?'<br>শেষ লগইন: '+esc(admDateBn(new Date(r.last_login_at).toISOString())):'<br>শেষ লগইন: —')
   +'<br>📚 পড়া বই: '+bn(r.reading_count||0)+'টি'+(r.last_read_at?' • শেষ পড়া: '+esc(relTime(r.last_read_at)):'')
   +'<br>🤲 অনুদান: '+bn(r.donation_count||0)+'টি • অনুমোদিত ৳ '+bn(r.donation_approved_total||0)+(r.donation_pending_total?' • অপেক্ষমাণ ৳ '+bn(r.donation_pending_total):'')
   +'<br>👤 প্রোফাইল সম্পূর্ণ: '+bn(r.completeness!=null?r.completeness:profilePct(r))+'%'+(r.district?' • জেলা: '+esc(r.district):'')+(r.occupation?' • পেশা: '+esc(r.occupation):'')
   +(r.address?'<br>📍 '+esc(r.address):'')+(r.about?'<br>📝 '+esc(String(r.about).slice(0,120))+(String(r.about).length>120?'…':''):'')+'</div>'
   +'<div class="admCardFoot">'
   +'<button class="admBtn sm gold" onclick="admMemberDetail('+Number(r.id)+')">👤 বিস্তারিত</button>'
   +'<button class="admBtn sm" onclick="admMemberReset('+Number(r.id)+')">🔑 পাসওয়ার্ড রিসেট</button>'
   +'<button class="admBtn sm" onclick="admMemberBlock('+Number(r.id)+','+(r.blocked?0:1)+')">'+(r.blocked?'✅ আনব্লক':'🚫 ব্লক')+'</button>'
   +'<button class="admBtn sm danger" onclick="admMemberDelete('+Number(r.id)+')">'+admIco('trash')+' মুছুন</button>'
   +'</div></div></article>'}).join('')+'</div>'
   +'<div class="admEmpty" id="admNoMatch" style="display:none;margin-top:16px"><b>কিছু পাওয়া যায়নি</b>অন্য নাম বা নম্বর দিয়ে খুঁজে দেখুন।</div>';
 }else{
  h+='<div class="admEmpty"><span class="admEmptyIco">'+admIco('users')+'</span><b>এখনো কোনো সদস্য নেই</b>ওয়েবসাইটে কেউ ফ্রি অ্যাকাউন্ট করলেই এখানে দেখা যাবে।</div>';
 }
 h+='</div><div class="admModalWrap" id="admModalWrap" aria-hidden="true"><div class="admModalBg"></div><div class="admModal" role="dialog" aria-modal="true" id="admModal"></div></div>';
 main.innerHTML=h;
}
var ADM_DON_FILTER='all';
window.admDonFilter=function(f){ADM_DON_FILTER=f;
 document.querySelectorAll('.admDonChip').forEach(function(c){c.classList.toggle('on',c.dataset.f===f)});
 document.querySelectorAll('#admCards .admCard').forEach(function(c){c.style.display=(f==='all'||c.dataset.status===f)?'':'none'})};
function admDonationsPage(main,rows){
 var approved=rows.filter(function(r){return String(r.status||'pending').toLowerCase()==='approved'});
 var pending=rows.filter(function(r){return String(r.status||'pending').toLowerCase()==='pending'});
 var rejected=rows.filter(function(r){return String(r.status||'pending').toLowerCase()==='rejected'});
 var sum=function(a){return a.reduce(function(x,r){return x+(parseInt(r.amount)||0)},0)};
 var chip=function(f,label){return '<button type="button" class="admDonChip'+(ADM_DON_FILTER===f?' on':'')+'" data-f="'+f+'" onclick="admDonFilter(\''+f+'\')">'+label+'</button>'};
 var h='<div class="admAnim"><div class="admPageHead"><span class="admPHIco">'+admIco('heart')+'</span>'
  +'<span class="admHeadTxt"><h2>অনুদান</h2><p>সব অনুদান • মোট '+bn(rows.length)+'টি</p></span></div>'
  +'<div class="admDonTotals"><div class="admDonTotalCard approved"><small>✅ অনুমোদিত ('+bn(approved.length)+'টি)</small><b>৳ '+bn(sum(approved))+'</b></div>'
  +'<div class="admDonTotalCard pending"><small>⏳ অপেক্ষমাণ ('+bn(pending.length)+'টি)</small><b>৳ '+bn(sum(pending))+'</b></div>'
  +'<div class="admDonTotalCard rejected"><small>❌ প্রত্যাখ্যাত ('+bn(rejected.length)+'টি)</small><b>৳ '+bn(sum(rejected))+'</b></div></div>'
  +'<div class="admDonChips">'+chip('all','সব')+chip('approved','✅ অনুমোদিত')+chip('pending','⏳ অপেক্ষমাণ')+chip('rejected','❌ প্রত্যাখ্যাত')+'</div>'
  +'<div class="admSearch">'+admIco('search')+'<input type="search" placeholder="নাম, মোবাইল, TrxID, প্রকল্প খুঁজুন…" oninput="admFilter(this.value)" aria-label="অনুদান খুঁজুন"></div>';
 if(rows.length){
  h+='<div class="admCards" id="admCards">'+rows.map(function(r,i){
    var card=admCardHtml('donations',r,i);
    return card.replace('class="admCard"','class="admCard" data-status="'+esc(String(r.status||'pending').toLowerCase())+'"');
  }).join('')+'</div><div class="admEmpty" id="admNoMatch" style="display:none;margin-top:16px"><b>কিছু পাওয়া যায়নি</b></div>';
 }else h+='<div class="admEmpty"><span class="admEmptyIco">'+admIco('heart')+'</span><b>এখনো কোনো অনুদান আসেনি</b>ওয়েবসাইট থেকে অনুদান জমা হলেই এখানে দেখা যাবে।</div>';
 h+='</div><div class="admModalWrap" id="admModalWrap" aria-hidden="true"><div class="admModalBg"></div><div class="admModal" role="dialog" aria-modal="true" id="admModal"></div></div>';
 main.innerHTML=h;admDonFilter(ADM_DON_FILTER);
}
window.admMemberDetail=function(id){
 fetch('/api/admin/members/'+id).then(function(r){return r.json()}).then(function(d){
  if(!d.ok){admToast(d.error||'সমস্যা হয়েছে','err');return}
  var m=d.member,wrap=document.getElementById('admModalWrap'),modal=document.getElementById('admModal');
  if(!wrap||!modal)return;
  var donTotal=(d.donations||[]).filter(function(x){return String(x.status||'pending').toLowerCase()==='approved'}).reduce(function(a,x){return a+(parseInt(x.amount)||0)},0);
  modal.innerHTML='<div class="admModalHead">'+(m.photo?'<img class="admMemberPhoto lg" src="'+esc(m.photo)+'" alt="'+esc(m.name)+'">':'<span class="admPHIco">'+admIco('users')+'</span>')+'<span class="admHeadTxt"><h3>'+esc(m.name)+'</h3><p>📞 '+esc(m.phone)+(m.blocked?' • ব্লক':' • সক্রিয়')+' • প্রোফাইল '+bn(m.completeness!=null?m.completeness:profilePct(m))+'%</p></span>'
   +'<button type="button" class="admModalClose" onclick="admCloseForm()" aria-label="বন্ধ করুন">✕</button></div>'
   +'<div class="admModalBody"><div class="admMeta">যোগদান: '+esc(admDateBn(m.created_at?new Date(m.created_at).toISOString():''))+'<br>শেষ লগইন: '+(m.last_login_at?esc(admDateBn(new Date(m.last_login_at).toISOString())):'—')
   +'<br>📍 ঠিকানা: '+esc(m.address||'—')+'<br>🗺️ জেলা: '+esc(m.district||'—')+'<br>💼 পেশা: '+esc(m.occupation||'—')
   +'<br>👤 প্রোফাইল সম্পূর্ণ: '+bn(m.completeness!=null?m.completeness:profilePct(m))+'%'+((m.completeness!=null?m.completeness:profilePct(m))>=100?' ✓ সম্পূর্ণ':' (অসম্পূর্ণ)')
   +(m.about?'<br>📝 নিজের সম্পর্কে: '+esc(m.about):'<br>📝 নিজের সম্পর্কে: —')+'</div>'
   +'<h4 class="admDetailH">🤲 অনুদান ('+bn((d.donations||[]).length)+'টি • অনুমোদিত ৳ '+bn(donTotal)+')</h4>'
   +((d.donations||[]).length?'<div class="admDonList">'+d.donations.map(function(x){return '<div class="acctDonRow"><div class="acctDonMain"><b>৳ '+bn(x.amount)+'</b><small>'+esc(x.project||'সাধারণ অনুদান')+'</small></div><div class="acctDonMeta"><span>'+esc(x.method||'—')+'</span>'+(x.reference?'<span>TrxID: '+esc(x.reference)+'</span>':'')+'<span>'+donDateBn(x.date)+'</span></div>'+donStatusBn(x.status)+'</div>'}).join('')+'</div>':'<p class="admMeta">কোনো অনুদান নেই।</p>')
   +'<h4 class="admDetailH">📚 পড়ার হিস্টোরি ('+bn((d.history||[]).length)+'টি)</h4>'
   +((d.history||[]).length?'<div class="acctHistList">'+d.history.map(function(x){return '<div class="acctHistRow">'+thumbImg('acctHistCover',x.cover||imgFor({slug:x.slug}),x.title)+'<span><b>'+esc(x.title||x.slug)+'</b><small>পৃষ্ঠা '+bn(x.page)+(x.total?' / '+bn(x.total):'')+' • '+esc(relTime(x.updated_at))+'</small></span></div>'}).join('')+'</div>':'<p class="admMeta">এখনো কোনো বই পড়েননি।</p>')
   +'</div><div class="admModalFoot"><button type="button" class="admBtn sm" onclick="admMemberReset('+Number(m.id)+')">🔑 পাসওয়ার্ড রিসেট</button>'
   +'<button type="button" class="admBtn sm" onclick="admMemberBlock('+Number(m.id)+','+(m.blocked?0:1)+')">'+(m.blocked?'✅ আনব্লক':'🚫 ব্লক')+'</button>'
   +'<button type="button" class="admBtn sm danger" onclick="admMemberDelete('+Number(m.id)+')">'+admIco('trash')+' মুছুন</button>'
   +'<span class="admModalFootSpacer"></span><button type="button" class="admBtn ghost" onclick="admCloseForm()">বন্ধ করুন</button></div>';
  wrap.classList.add('open');wrap.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};

function admPushPage(main,d){
 var t=d.totals||{};
 var stat=function(label,val){return '<div class="admDonTotalCard approved"><small>'+label+'</small><b>'+val+'</b></div>'};
 var h='<div class="admAnim"><div class="admPageHead"><span class="admPHIco">'+admIco('bell')+'</span>'
  +'<span class="admHeadTxt"><h2>নোটিফিকেশন</h2><p>Web Push • মেয়াদ ৪৮ ঘণ্টা (২ দিন)</p></span></div>'
  +'<div class="admDonTotals" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'
  +stat('👥 মোট সদস্য',bn(d.members||0))+stat('🔔 সাবস্ক্রাইবার',bn(d.subscribers||0))
  +stat('📤 পাঠানো',bn(t.sent||0))+stat('✅ গৃহীত (delivered)',bn(t.accepted||0))
  +stat('👆 ক্লিক',bn(t.clicked||0))+stat('📊 CTR',bn(t.ctr||0)+'%')+'</div>'
  +'<div class="acctGuestNote">ℹ️ iPhone/iOS-এ নোটিফিকেশন শুধু হোম স্ক্রিনে যোগ করা PWA থেকে কাজ করে (Safari ১৬.৪+)। Android/Chrome-এ সরাসরি কাজ করে। ২ দিনের বেশি পুরনো নোটিফিকেশন মেয়াদোত্তীর্ণ — আর পৌঁছাবে/দেখা যাবে না।</div>'
  +'<div class="admListCard" style="padding:20px"><h3 style="color:#065F46;margin-top:0">📣 নোটিফিকেশন পাঠান</h3>'
  +'<form class="acctDonForm" onsubmit="return admPushSend(event)"><div class="msg" id="admPushMsg"></div>'
  +'<label>শিরোনাম *</label><input name="title" required placeholder="যেমন: নতুন প্রকল্প শুরু হয়েছে">'
  +'<label>বিবরণ</label><input name="body" placeholder="সংক্ষিপ্ত লেখা">'
  +'<label>লিংক</label><input name="url" value="/" placeholder="/projects/...">'
  +'<label>কাদের কাছে যাবে</label><select name="audience"><option value="all">সব সাবস্ক্রাইবার</option><option value="members">শুধু সদস্যরা</option></select>'
  +'<p style="display:flex;gap:10px;flex-wrap:wrap"><button class="admBtn gold">📤 পাঠান</button>'
  +'<button type="button" class="admBtn" onclick="admPushTest(this)">🧪 টেস্ট পাঠান (সর্বশেষ ডিভাইসে)</button></p></form></div>'
  +'<div class="admSecHead"><h3>পাঠানো নোটিফিকেশন</h3></div>';
 if((d.items||[]).length){
  h+='<div class="admCards" id="admCards">'+d.items.map(function(r){
   return '<article class="admCard"><span class="admRowAva" style="background:linear-gradient(145deg,#E9C85C,#92700C);font-size:20px">🔔</span>'
   +'<div class="admCardBody"><h4>'+esc(r.title||'')+(r.expired?' <span class="admPill red">মেয়াদ শেষ</span>':' <span class="admPill green">সক্রিয়</span>')+'</h4>'
   +'<div class="admMeta">'+esc(r.body||'')+'<br>'+esc(r.url||'/')+' • '+esc(admDateBn(new Date(r.created_at).toISOString()))+'<br>'
   +'পাঠানো '+bn(r.sent||0)+' • গৃহীত '+bn(r.accepted||0)+' • ক্লিক '+bn(r.clicked||0)+' • CTR '+bn(r.ctr||0)+'%'+(r.created_by?' • '+esc(r.created_by):'')+'</div>'
   +'</div></article>'}).join('')+'</div>';
 }else h+='<div class="admEmpty"><b>এখনো কোনো নোটিফিকেশন পাঠানো হয়নি</b></div>';
 h+='</div>';main.innerHTML=h;
}
window.admPushSend=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 fetch('/api/admin/push/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 .then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast(d.message||'পাঠানো হয়েছে ✓');adminLoad('push')}
  else{admToast(d.error||'সমস্যা হয়েছে','err');memMsg('admPushMsg',d.error||'সমস্যা হয়েছে',0)}
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')});return false};
window.admPushTest=function(btn){if(btn)btn.disabled=true;
 fetch('/api/admin/push/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'টেস্ট নোটিফিকেশন 🔔',body:'DHIFB নোটিফিকেশন ঠিকভাবে কাজ করছে, আলহামদুলিল্লাহ।',url:'/'})})
 .then(function(r){return r.json()}).then(function(d){admToast(d.ok?(d.message||'টেস্ট পাঠানো হয়েছে ✓'):(d.error||'সমস্যা হয়েছে'),d.ok?'ok':'err');if(d.ok)adminLoad('push')})
 .catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')}).finally(function(){if(btn)btn.disabled=false})};

window.admMemberBlock=function(id,blocked){
 if(!confirm(blocked?'এই সদস্যকে ব্লক করবেন? তিনি আর লগইন/বই পড়তে পারবেন না।':'এই সদস্যকে আনব্লক করবেন?'))return;
 fetch('/api/admin/members/'+id+'/block',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({blocked:blocked})})
 .then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast(blocked?'সদস্য ব্লক হয়েছে':'সদস্য আনব্লক হয়েছে ✓');adminLoad('members')}
  else admToast(d.error||'সমস্যা হয়েছে','err')}).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admMemberDelete=function(id){
 if(!confirm('নিশ্চিতভাবে এই সদস্যের অ্যাকাউন্ট মুছে ফেলবেন?'))return;
 fetch('/api/admin/members/'+id,{method:'DELETE'}).then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast('সদস্য মুছে ফেলা হয়েছে');adminLoad('members')}else admToast(d.error||'সমস্যা হয়েছে','err')
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admMemberReset=function(id){
 if(!confirm('এই সদস্যের জন্য নতুন পাসওয়ার্ড তৈরি করবেন? আগের পাসওয়ার্ড আর কাজ করবে না।'))return;
 fetch('/api/admin/members/'+id+'/reset-password',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
 .then(function(r){return r.json()}).then(function(d){
  if(!d.ok){admToast(d.error||'সমস্যা হয়েছে','err');return}
  var wrap=document.getElementById('admModalWrap'),modal=document.getElementById('admModal');
  if(wrap&&modal){
   modal.innerHTML='<div class="admModalHead"><span class="admPHIco">'+admIco('users')+'</span><span class="admHeadTxt"><h3>নতুন পাসওয়ার্ড</h3><p>'+esc(d.member.name)+' • '+esc(d.member.phone)+'</p></span>'
   +'<button type="button" class="admModalClose" onclick="admCloseForm()" aria-label="বন্ধ করুন">✕</button></div>'
   +'<div class="admModalBody"><p>এই পাসওয়ার্ডটা সদস্যকে জানিয়ে দিন (WhatsApp/কল করে)। তিনি এই পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।</p>'
   +'<div class="admPairCode">'+esc(d.password)+'</div>'
   +'<p><button class="admBtn gold" onclick="admCopyText(this,\''+esc(d.password)+'\')">📋 পাসওয়ার্ড কপি করুন</button></p></div>'
   +'<div class="admModalFoot"><span class="admModalFootSpacer"></span><button type="button" class="admBtn ghost" onclick="admCloseForm()">বন্ধ করুন</button></div>';
   wrap.classList.add('open');wrap.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  }else alert('নতুন পাসওয়ার্ড: '+d.password);
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admCopyText=function(btn,text){
 if(navigator.clipboard)navigator.clipboard.writeText(text).then(function(){
  var o=btn.innerHTML;btn.innerHTML='✓ কপি হয়েছে';setTimeout(function(){btn.innerHTML=o},1800)})};

function admSmsPage(main,d){
 var dev=d.device||{},rows=d.rows||[];
 var online=dev.online,paired=dev.paired;
 var h='<div class="admAnim"><div class="admPageHead"><span class="admPHIco">'+admIco('mail')+'</span>'
  +'<span class="admHeadTxt"><h2>SMS ডিভাইস</h2><p>পাসওয়ার্ড রিকভারি OTP আপনার ফোনের সিম থেকে যাবে</p></span>'
  +'<button class="admBtn" onclick="adminLoad(\'sms\')">🔄 রিফ্রেশ</button></div>';
 h+='<div class="admSetGroup"><div class="admSetHead"><span class="admPHIco">'+admIco('mail')+'</span><span><h4>'
  +(online?'🟢 ডিভাইস অনলাইন':paired?'🔴 ডিভাইস অফলাইন':'⚪ ডিভাইস পেয়ার করা নেই')+'</h4><p>'
  +(paired?esc(dev.deviceName||'Android ফোন')+(dev.appVersion?' • অ্যাপ ভার্সন '+esc(dev.appVersion):'')
    +(dev.lastHeartbeat?'<br>শেষ যোগাযোগ: '+esc(new Date(dev.lastHeartbeat).toLocaleString('bn-BD')):'')
    :'নিচের পেয়ারিং কোড দিয়ে ফোনের DHIFB SMS OTP অ্যাপ যুক্ত করুন')
  +'</p></span></div>'
  +'<p style="color:var(--mut);font-weight:600">SMS আপনার নিজের নম্বর থেকেই যাবে (প্রাপক নম্বর দেখতে পাবেন)। ফোন বন্ধ/অফলাইন থাকলে OTP যাবে না — তখন ব্যবহারকারীকে WhatsApp-এ মেসেজ করতে বলা হবে।</p>'
  +'<div id="admPairBox"></div>'
  +(paired?'<div class="admFields"><div class="admField"><label>পেয়ারিং কোড (সক্রিয়)</label>'
    +'<input value="'+esc(dev.pairingHint||'••••••')+'" disabled readonly aria-label="পেয়ারিং কোড সক্রিয়"></div></div>'
    +'<p><button class="admBtn danger" onclick="admSmsUnpair()">Unpair করুন</button></p>':'')
  +'<p><button class="admBtn gold" onclick="admSmsPairingCode()">🔗 পেয়ারিং কোড তৈরি করুন</button></p>'
  +'<div class="admFields"><div class="admField"><label>টেস্ট SMS পাঠান (নিজের নম্বরে পরীক্ষা করুন)</label>'
  +'<input id="admSmsTestPhone" inputmode="tel" placeholder="01XXXXXXXXX"></div></div>'
  +'<p><button class="admBtn" onclick="admSmsTest()">📩 টেস্ট SMS পাঠান</button></p>'
  +'</div>';
 var cfg=d.config||{provider:'phone-app',senderId:'DHIFB',apiUrl:'',apiKeySet:false};
 var bulk=cfg.provider==='bulk-api';
 h+='<div class="admSetGroup"><div class="admSetHead"><span class="admPHIco">'+admIco('gear')+'</span><span><h4>SMS Provider সেটিংস</h4><p>এখন নিজের ফোনের অ্যাপ থেকে SMS যাবে। পরে masking bulk SMS নিলে এখানে API তথ্য বসালেই হবে।</p></span></div>'
  +'<div class="admFields">'
  +'<div class="admField"><label>SMS Provider</label><select id="admSmsProvider" onchange="admSmsProviderChange(this.value)">'
  +'<option value="phone-app"'+(!bulk?' selected':'')+'>নিজের ফোনের অ্যাপ (এখন চালু)</option>'
  +'<option value="bulk-api"'+(bulk?' selected':'')+'>Bulk SMS API — masking (পরে চালু হবে)</option></select></div>'
  +'<div class="admField"><label>Sender ID (masking নাম)</label><input id="admSmsSenderId" value="'+esc(cfg.senderId||'DHIFB')+'" '+(bulk?'':'disabled')+' placeholder="DHIFB"></div>'
  +'<div class="admField"><label>Bulk API Key '+(cfg.apiKeySet?'<small>— সেভ করা আছে, বদলাতে নতুনটা লিখুন</small>':'')+'</label><input id="admSmsApiKey" type="password" '+(bulk?'':'disabled')+' placeholder="'+(cfg.apiKeySet?'•••••••• (সেভ করা আছে)':'API key বসান')+'" autocomplete="off"></div>'
  +'<div class="admField"><label>Bulk API URL</label><input id="admSmsApiUrl" value="'+esc(cfg.apiUrl||'')+'" '+(bulk?'':'disabled')+' placeholder="https://..."></div>'
  +'</div>'
  +(bulk?'<p style="color:#92700c;font-weight:700">⚠️ Bulk API এখনো চালু নয় — OTP এখনো ফোন অ্যাপ থেকেই যাবে। Provider নিলে জানাবেন, তখন চালু করে দেওয়া হবে।</p>':'')
  +'<p><button class="admBtn gold" onclick="admSmsSaveConfig()">✓ Provider সেটিংস সেভ করুন</button></p></div>';
 h+='<div class="admSetGroup"><div class="admSetHead"><span class="admPHIco">'+admIco('doc')+'</span><span><h4>SMS লগ</h4><p>সর্বশেষ '+bn(rows.length)+'টি SMS</p></span></div>';
 if(rows.length){
  h+='<div class="admCards">'+rows.map(function(r){
   var pill=r.status==='sent'?'<span class="admPill green">পাঠানো হয়েছে</span>'
     :r.status==='failed'?'<span class="admPill pink">ব্যর্থ</span>'
     :r.status==='sending'?'<span class="admPill amber">পাঠানো হচ্ছে</span>'
     :'<span class="admPill amber">অপেক্ষমাণ</span>';
   return '<article class="admCard"><div class="admCardBody"><h4>📞 '+esc(r.phone)+' '+pill+'</h4>'
   +'<div class="admMeta">'+esc(r.kind==='test'?'টেস্ট SMS':'পাসওয়ার্ড রিকভারি OTP')+' • '
   +esc(new Date(r.created_at).toLocaleString('bn-BD'))
   +(r.error?'<br>সমস্যা: '+esc(r.error):'')+'</div></div></article>'}).join('')+'</div>';
 }else h+='<div class="admEmpty"><b>এখনো কোনো SMS পাঠানো হয়নি</b>টেস্ট SMS পাঠিয়ে পরীক্ষা করুন।</div>';
 h+='</div></div>';
 main.innerHTML=h;
}
window.admSmsProviderChange=function(v){var bulk=v==='bulk-api';
 ['admSmsSenderId','admSmsApiKey','admSmsApiUrl'].forEach(function(id){var el=document.getElementById(id);if(el)el.disabled=!bulk})};
window.admSmsSaveConfig=function(){
 var b={provider:(document.getElementById('admSmsProvider')||{}).value||'phone-app',
  senderId:(document.getElementById('admSmsSenderId')||{}).value||'DHIFB',
  apiKey:(document.getElementById('admSmsApiKey')||{}).value||'',
  apiUrl:(document.getElementById('admSmsApiUrl')||{}).value||''};
 fetch('/api/admin/sms/config',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 .then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast(d.message||'সেটিংস সেভ হয়েছে ✓');adminLoad('sms')}else admToast(d.error||'সমস্যা হয়েছে','err')
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admSmsPairingCode=function(){
 fetch('/api/admin/sms/pairing-code',{method:'POST'}).then(function(r){return r.json()}).then(function(d){
  if(!d.ok){admToast(d.error||'সমস্যা হয়েছে','err');return}
  var box=document.getElementById('admPairBox');
  if(box)box.innerHTML='<p><b>ফোনের DHIFB SMS OTP অ্যাপে এই কোডটা বসান</b> (১০ মিনিট কার্যকর):</p>'
   +'<div class="admPairCode">'+esc(d.code)+'</div>'
   +'<p><button class="admBtn" onclick="admCopyText(this,\''+esc(d.code)+'\')">📋 কোড কপি করুন</button></p>';
  admToast('পেয়ারিং কোড তৈরি হয়েছে');
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admSmsTest=function(){
 var phone=(document.getElementById('admSmsTestPhone')||{}).value||'';
 if(!phone){admToast('মোবাইল নম্বর লিখুন','err');return}
 fetch('/api/admin/sms/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:phone})})
 .then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast('টেস্ট SMS পাঠানো হচ্ছে…');setTimeout(function(){adminLoad('sms')},4000)}
  else admToast(d.error||'সমস্যা হয়েছে','err')}).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.admSmsUnpair=function(){
 if(!confirm('ডিভাইস আনপেয়ার করবেন? এরপর OTP যাবে না, আবার পেয়ার করতে হবে।'))return;
 fetch('/api/admin/sms/unpair',{method:'POST'}).then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast('আনপেয়ার হয়েছে');adminLoad('sms')}else admToast(d.error||'সমস্যা হয়েছে','err')
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};


function admListPage(main,tab,rows){
 var cols=ADMIN_TABLES[tab];
 var h='<div class="admAnim"><div class="admPageHead"><span class="admPHIco">'+admIco(admTabIcon(tab))+'</span>'
  +'<span class="admHeadTxt"><h2>'+admTabName(tab)+'</h2><p>'+(ADM_SUB[tab]||'')+' • মোট '+bn(rows.length)+'টি</p></span>'
  +(cols?'<button class="admBtn gold admAddBtn" onclick="admOpenForm()">＋ যোগ করুন</button>':'')+'</div>';
 if(rows.length>3)h+='<div class="admSearch">'+admIco('search')+'<input type="search" placeholder="খুঁজুন…" oninput="admFilter(this.value)" aria-label="খুঁজুন"></div>';
 if(rows.length){
  h+='<div class="admCards'+(tab==='gallery'?' admGalGrid':tab==='committee'?' admComGrid':'')+'" id="admCards">'+rows.map(function(r,i){return admCardHtml(tab,r,i)}).join('')+'</div>'
   +'<div class="admEmpty" id="admNoMatch" style="display:none;margin-top:16px"><b>কিছু পাওয়া যায়নি</b>অন্য শব্দ দিয়ে খুঁজে দেখুন।</div>';
 }else{
  h+='<div class="admEmpty"><span class="admEmptyIco">'+admIco(admTabIcon(tab))+'</span><b>কোনো তথ্য নেই</b>'+(cols?'উপরের যোগ করুন বাটনে চাপ দিয়ে প্রথমটি যোগ করুন।':'ওয়েবসাইট থেকে তথ্য এলেই এখানে দেখা যাবে।')+'</div>';
 }
 h+='</div><div class="admModalWrap" id="admModalWrap" aria-hidden="true"><div class="admModalBg"></div><div class="admModal" role="dialog" aria-modal="true" id="admModal"></div></div>';
 main.innerHTML=h;
}
window.admOpenForm=function(id){
 var tab=adminTab,cols=ADMIN_TABLES[tab];if(!cols)return;
 var r=(id!=null)?adminRows.find(function(x){return Number(x.id)===Number(id)}):null;
 var wrap=document.getElementById('admModalWrap'),modal=document.getElementById('admModal');if(!wrap||!modal)return;
 modal.innerHTML='<form id="crudForm" onsubmit="return saveRow(event)">'
  +'<div class="admModalHead"><span class="admPHIco">'+admIco(r?'edit':'plus')+'</span><span class="admHeadTxt"><h3 id="crudTitle">'+(r?('এডিট করুন — '+esc(r.title||r.name||('ID '+id))):('নতুন '+admTabName(tab)+' যোগ করুন'))+'</h3><p>সব তথ্য ঠিকভাবে লিখে সেভ করুন</p></span>'
  +'<button type="button" class="admModalClose" onclick="admCloseForm()" aria-label="বন্ধ করুন">✕</button></div>'
  +'<input type="hidden" name="id" value="'+(r?Number(r.id):'')+'"><div class="msg" id="crudMsg"></div>'
  +'<div class="admModalBody"><div class="admFields">'+cols.map(function(c){return admFieldHtml(tab,c)}).join('')+'</div></div>'
  +'<div class="admModalFoot">'
  +(r?'<button type="button" class="admBtn danger admModalDel" onclick="delRow('+Number(r.id)+')">মুছুন</button>':'')
  +'<span class="admModalFootSpacer"></span>'
  +'<button type="button" class="admBtn ghost" onclick="admCloseForm()">Cancel</button>'
  +'<button class="admBtn gold admModalSave">সেভ</button></div></form>';
 if(r){var f=document.getElementById('crudForm');Object.keys(r).forEach(function(k){if(f.elements[k])f.elements[k].value=r[k]==null?'':r[k]});admSyncUploads(f)}
 wrap.classList.add('open');wrap.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
 var first=modal.querySelector('input:not([type=hidden]),textarea,select');if(first)setTimeout(function(){first.focus({preventScroll:true})},80);
};
window.admCloseForm=function(){var w=document.getElementById('admModalWrap');if(w){w.classList.remove('open');w.setAttribute('aria-hidden','true')}document.body.style.overflow=''};
function admRefreshList(){try{localStorage.removeItem('dhifb-site-data-lite');localStorage.removeItem('dhifb-site-data-full');try{sessionStorage.removeItem('dhifb_site_data_at')}catch(e){}}catch(e){}
 loadData(true);
 var main=document.getElementById('adminMain');if(!main)return;
 admFetchRows(adminTab).then(function(rows){adminRows=rows;admSetCounts();admListPage(main,adminTab,rows)});}
window.admFilter=function(q){q=String(q||'').trim().toLowerCase().replace(/[০-৯]/g,function(c){return '০১২৩৪৫৬৭৮৯'.indexOf(c)});var qd=q.replace(/\D/g,'');if(qd.indexOf('880')===0&&qd.length>3)q='0'+qd.slice(3);else if(/^[\d\s+\-]+$/.test(q)&&qd)q=qd;var shown=0;
 document.querySelectorAll('#admCards .admCard').forEach(function(c){var ok=!q||(c.dataset.search||'').indexOf(q)>=0;c.style.display=ok?'':'none';if(ok)shown++});
 var nm=document.getElementById('admNoMatch');if(nm)nm.style.display=shown?'none':'block'};
window.admClearForm=function(){admCloseForm()};
window.editRow=function(id){admOpenForm(id)};
window.saveRow=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){if(v!=='')b[k]=v});if(adminTab==='publications'){var pf=ev.target.querySelector('[name="pdf"]');if(pf)b.pdf=pf.value}
 var id=b.id;delete b.id;
 fetch('/api/admin/'+adminTab+(id?'/'+id:''),{method:id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 .then(function(r){return r.json()}).then(function(d){if(d.ok){admToast('সেভ হয়েছে ✓');admCloseForm();admRefreshList()}else{admToast(d.error||'সমস্যা হয়েছে','err');var m=document.getElementById('crudMsg');if(m){m.className='msg err';m.textContent=d.error||'সমস্যা হয়েছে'}}})
 .catch(function(){var m=document.getElementById('crudMsg');if(m){m.className='msg err';m.textContent='নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।'}});return false};
window.admDonStatus=function(id,st){
 fetch('/api/admin/donations/'+id+'/status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:st})})
 .then(function(r){return r.json()}).then(function(d){
  if(d.ok){admToast(st==='approved'?'অনুমোদিত হয়েছে ✓':st==='rejected'?'প্রত্যাখ্যাত হয়েছে':'অপেক্ষমাণ করা হয়েছে');admRefreshList()}
  else admToast(d.error||'সমস্যা হয়েছে','err');
 }).catch(function(){admToast('নেটওয়ার্ক সমস্যা','err')})};
window.delRow=function(id){if(!confirm('নিশ্চিতভাবে মুছে ফেলবেন? এই তথ্য আর ফেরত পাওয়া যাবে না।'))return;
 fetch('/api/admin/'+adminTab+'/'+id,{method:'DELETE'}).then(function(){admToast('মুছে ফেলা হয়েছে');admCloseForm();admRefreshList()})};

function admSocSync(){var h=document.getElementById('socLinksJson');if(h)h.value=JSON.stringify(window._socRows||[])}
function admSocRender(){var box=document.getElementById('socRepeater');if(!box)return;var rows=window._socRows||[];
 box.innerHTML=rows.map(function(r,i){
  var opts=Object.keys(SOC_PLATFORMS).map(function(k){return '<option value="'+k+'"'+(r.platform===k?' selected':'')+'>'+SOC_PLATFORMS[k][1]+'</option>'}).join('');
  return '<div class="socRepRow"><span class="socRepIco '+(SOC_PLATFORMS[r.platform]?r.platform:'custom')+'">'+(SOC_PLATFORMS[r.platform]||SOC_PLATFORMS.custom)[0]+'</span>'
  +'<select aria-label="প্ল্যাটফর্ম" onchange="admSocSet('+i+',\'platform\',this.value)">'+opts+'</select>'
  +'<input aria-label="নাম" placeholder="নাম (যেমন Facebook)" value="'+esc(r.label||'')+'" oninput="admSocSet('+i+',\'label\',this.value)">'
  +'<input aria-label="লিংক" placeholder="https://..." value="'+esc(r.url||'')+'" oninput="admSocSet('+i+',\'url\',this.value)">'
  +'<span class="socRepBtns"><button type="button" title="উপরে" onclick="admSocMove('+i+',-1)">↑</button><button type="button" title="নিচে" onclick="admSocMove('+i+',1)">↓</button><button type="button" class="del" title="মুছুন" onclick="admSocRemove('+i+')">✕</button></span></div>'}).join('')
  ||'<p style="color:#64748b">কোনো সোশ্যাল লিংক নেই — নিচের বাটনে যোগ করুন।</p>';
 admSocSync()}
window.admSocSet=function(i,k,v){window._socRows[i][k]=v;if(k==='platform')admSocRender();else admSocSync()};
window.admSocAdd=function(){window._socRows.push({platform:'facebook',label:'',url:''});admSocRender()};
window.admSocRemove=function(i){window._socRows.splice(i,1);admSocRender()};
window.admSocMove=function(i,d){var j=i+d;if(j<0||j>=window._socRows.length)return;var t=window._socRows[i];window._socRows[i]=window._socRows[j];window._socRows[j]=t;admSocRender()};
function admSettings(main,rows){
 var vals={};rows.forEach(function(r){vals[r.key]=r.value});
 var FIELDS=[['প্রতিষ্ঠানের তথ্য','নাম, ঠিকানা ও যোগাযোগ','mosque',[['site_name','প্রতিষ্ঠানের নাম'],['site_name_en','ইংরেজি নাম'],['slogan','স্লোগান'],['address','ঠিকানা'],['mobile','মোবাইল ১'],['mobile2','মোবাইল ২'],['media_phone','দারুল হাদীছ মিডিয়া নম্বর'],['youth_library','যুব কল্যাণ সংঘ ও পাঠাগার'],['email','ইমেইল'],['office_time','অফিস সময়'],['founded','প্রতিষ্ঠার সাল'],['registration','নিবন্ধন নম্বর'],['facebook','Facebook লিংক'],['instagram','Instagram লিংক'],['youtube','YouTube লিংক (Darul Hadeeth TV)'],['whatsapp','WhatsApp লিংক']]],
 ['অনুদানের নম্বর','অনুদানের নম্বরগুলো এখান থেকে বদলানো যায়।','heart',[['bkash','বিকাশ নম্বর'],['rocket','রকেট নম্বর'],['nagad','নগদ নম্বর'],['bank','ব্যাংক তথ্য (ব্যাংক, শাখা, অ্যাকাউন্ট)']]],
 ['হোমপেজ পরিসংখ্যান','হোমপেজে দেখানো সংখ্যাগুলো এখান থেকে বদলানো যায়','doc',[['stat_books','বিনামূল্যে বিতরণকৃত বই'],['stat_people','উপকারভোগী মানুষ'],['stat_winter','শীতবস্ত্র পাওয়া পরিবার'],['stat_students','শিক্ষার্থী ও কুইজ অংশগ্রহণকারী'],['stat_volunteers','স্বেচ্ছাসেবী'],['stat_followers','অনলাইন অনুসারী']]],
 ['দেশবাসীর প্রতি আহ্বান','হোমপেজ ও অ্যাবাউট পেজের আহ্বান সেকশন','hand',[['appeal_title','আহ্বানের শিরোনাম'],['appeal_1','আহ্বান ১'],['appeal_2','আহ্বান ২'],['appeal_3','আহ্বান ৩']]],
 ['ওয়েবসাইটের লেখা','হিরো, পরিচালক ও ফুটারের লেখা','edit',[['hero_title','হিরো শিরোনাম'],['director_name','পরিচালকের নাম'],['director_title','পরিচালকের পদবি/শিক্ষা'],['director_message','পরিচালকের বাণী'],['footer_about','ফুটারের পরিচিতি লেখা']]],
 ['ওয়েবসাইটের ছবি','লোগো ও গুরুত্বপূর্ণ ছবি — ডিভাইস থেকে আপলোড করুন','image',[['logo_image','লোগো'],['about_intro_image','অ্যাবাউট পরিচিতি ছবি'],['developer_image','ডেভেলপার (Noman) ছবি'],['director_photo','পরিচালকের ছবি'],['favicon_image','ফেভিকন (খালি রাখলে আগেরটাই থাকবে)'],['og_image','শেয়ার ছবি (OG Image)']]],
 ['অ্যাবাউট পেজ','আমাদের সম্পর্কে পেজের পরিচিতি ও অনুদান আহ্বান','doc',[['about_intro_title','পরিচিতি শিরোনাম'],['about_intro_1','পরিচিতি অনুচ্ছেদ ১'],['about_intro_2','পরিচিতি অনুচ্ছেদ ২ (খালি রাখলে মূল লেখা)'],['about_cta_title','অনুদান আহ্বান শিরোনাম'],['about_cta_text','অনুদান আহ্বান বিবরণ']],
 ['হিরো ও মার্কি','হোমপেজের হিরো লেখা, বাটন ও উপরের ঘোষণা','edit',[['hero_subtitle','হিরো সাবটাইটেল'],['hero_btn1_text','হিরো বাটন ১ লেখা'],['hero_btn1_link','হিরো বাটন ১ লিংক'],['hero_btn2_text','হিরো বাটন ২ লেখা'],['hero_btn2_link','হিরো বাটন ২ লিংক'],['marquee_text','মার্কি ঘোষণা (| দিয়ে আলাদা করুন)']]],
 ['SEO','গুগল ও শেয়ারের শিরোনাম-বিবরণ','doc',[['seo_title','SEO শিরোনাম'],['seo_description','SEO বিবরণ']]],
 ['রঙ ও সেকশন','রঙ (hex, যেমন #065F46) ও হোমপেজ সেকশন দেখানো/লুকানো (1=দেখাও, 0=লুকাও)','grid',[['color_primary','প্রধান রঙ'],['color_gold','সোনালি রঙ'],['show_services','সেবা সেকশন (1/0)'],['show_projects','প্রকল্প সেকশন (1/0)'],['show_news','খবর সেকশন (1/0)'],['show_publications','প্রকাশনা সেকশন (1/0)'],['show_gallery','গ্যালারি সেকশন (1/0)']]],
 ['ফুটার','ফুটারের কপিরাইট লেখা','edit',[['footer_copyright','কপিরাইট লেখা (খালি রাখলে মূল লেখা)']]]]];
 var seen={social_links:1};
 var groups=FIELDS.map(function(g){return '<div class="admSetGroup"><div class="admSetHead"><span class="admPHIco">'+admIco(g[2])+'</span><span><h4>'+g[0]+'</h4><p>'+g[1]+'</p></span></div><div class="admFields">'
  +g[3].map(function(f){seen[f[0]]=1;var v=vals[f[0]]==null?'':vals[f[0]];
   var long=(f[0]==='appeal_1'||f[0]==='appeal_2'||f[0]==='appeal_3'||f[0]==='youth_library'||f[0]==='bank'||f[0]==='director_message'||f[0]==='footer_about'||f[0]==='address'||f[0]==='site_name'||f[0]==='slogan'||f[0]==='hero_title'||f[0]==='director_title'||f[0].indexOf('about_')===0||f[0]==='hero_subtitle'||f[0]==='marquee_text'||f[0]==='seo_title'||f[0]==='seo_description'||f[0]==='footer_copyright');
   if(/_image$|_photo$/.test(f[0]))return '<div class="admField wide"><label>'+f[1]+'</label>'+admUploadHtml('settings',f[0],v)+'</div>';
   return '<div class="admField'+(long?' wide':'')+'"><label>'+f[1]+'</label>'+(long?'<textarea name="'+f[0]+'" rows="'+(f[0]==='director_message'?8:4)+'" maxlength="200000">'+esc(v)+'</textarea>':'<input name="'+f[0]+'" value="'+esc(v)+'">')+'</div>'}).join('')
  +'</div></div>'}).join('');

 var socRows=[];try{socRows=JSON.parse(vals.social_links||'[]')}catch(e){socRows=[]}
 if(!Array.isArray(socRows)||!socRows.length)socRows=[{platform:'facebook',label:'Facebook',url:vals.facebook||'https://www.facebook.com/dhifb'},{platform:'instagram',label:'Instagram',url:vals.instagram||'https://www.instagram.com/darulhadeethtv'},{platform:'youtube',label:'YouTube',url:vals.youtube||'/video'},{platform:'whatsapp',label:'WhatsApp',url:vals.whatsapp||'https://wa.me/8801744976077'}];
 window._socRows=socRows;
 var socGroup='<div class="admSetGroup"><div class="admSetHead"><span class="admPHIco">'+admIco('globe')+'</span><span><h4>সোশ্যাল মিডিয়া লিংক</h4><p>ফুটারে দেখানো সোশ্যাল লিংক — যত খুশি যোগ, বাদ ও সাজানো যায়</p></span></div>'
  +'<input type="hidden" name="social_links" id="socLinksJson" value="'+esc(JSON.stringify(socRows))+'">'
  +'<div id="socRepeater"></div>'
  +'<button type="button" class="admBtn" onclick="admSocAdd()">＋ নতুন সোশ্যাল লিংক যোগ করুন</button></div>';
 var extra=rows.filter(function(r){return !seen[r.key]}).map(function(r){return '<div class="admField"><label>'+esc(r.key)+'</label><input name="'+esc(r.key)+'" value="'+esc(r.value)+'"></div>'}).join('');
 main.innerHTML='<div class="admAnim"><div class="admPageHead"><span class="admPHIco">'+admIco('gear')+'</span><span><h2>সেটিংস</h2><p>সব তথ্য এখান থেকে বদলানো যায়। বদলে সংরক্ষণ করলেই ওয়েবসাইটে দেখা যাবে।</p></span><button class="admBtn gold" type="submit" form="admSettingsForm">✓ সংরক্ষণ করুন</button></div>'
  +'<form id="admSettingsForm" onsubmit="return saveSettings(event)"><div class="msg" id="smsg"></div>'+groups
  +socGroup+(extra?'<div class="admSetGroup"><div class="admSetHead"><span class="admPHIco">'+admIco('grid')+'</span><span><h4>অন্যান্য সেটিংস</h4><p>অতিরিক্ত তথ্যসমূহ</p></span></div><div class="admFields">'+extra+'</div></div>':'')
  +'<div class="admSaveBar"><button class="admBtn gold">'+admIco('check')+' সব সেটিংস সংরক্ষণ করুন</button></div></form></div>';
 admSocRender();
}
window.saveSettings=function(ev){ev.preventDefault();var b={};new FormData(ev.target).forEach(function(v,k){b[k]=v});
 fetch('/api/admin/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
  var m=document.getElementById('smsg');if(m){m.className='msg '+(d.ok?'ok':'err');m.textContent=d.ok?'সংরক্ষণ হয়েছে ✓':(d.error||'সমস্যা হয়েছে')}
  if(d.ok){admToast('সব সেটিংস সংরক্ষণ হয়েছে ✓');loadData(true);window.scrollTo({top:0,behavior:'smooth'})}else admToast(d.error||'সমস্যা হয়েছে','err')}).catch(function(){var m=document.getElementById('smsg');if(m){m.className='msg err';m.textContent='নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।'}});return false};

function loadData(force){var path=location.pathname.replace(/\/$/,'');var full=(path==='/gallery'||path==='/admin');var url='/api/site-data'+(full?'':'?lite=1')+(force?(full?'?':'&')+'t='+Date.now():'');var key='dhifb-site-data-'+(full?'full':'lite');var cached=null;
 try{var ls=localStorage.getItem(key);if(ls)cached=ls}catch(e){}
 if(!D&&window.__DHIFB_SITE_DATA__&&!full){D=window.__DHIFB_SITE_DATA__;cached=JSON.stringify(D);applySettings();if(path!=='/admin')render()}
 else if(cached&&!D){try{D=JSON.parse(cached);applySettings();if(path!=='/admin')render()}catch(e){}}
 /* Speed: inline site-data already rendered instantly; skip the duplicate
    fetch when data was fetched within 5 minutes (admin edits force it).
    Full data (gallery) loads on demand only, never idle-prefetched. */
 var fresh=false;try{fresh=!!window.__DHIFB_SITE_DATA__&&!full&&(Date.now()-(+sessionStorage.getItem('dhifb_site_data_at')||0)<300000)}catch(e){}
 if(!force&&fresh)return Promise.resolve();
 document.body.classList.add('dataRefreshing');
 return fetch(url).then(function(r){return r.json()}).then(function(d){document.body.classList.remove('dataRefreshing');var str=JSON.stringify(d);try{localStorage.setItem(key,str);sessionStorage.setItem('dhifb_site_data_at',String(Date.now()))}catch(e){}var changed=!cached||cached!==str;D=d;applySettings();if(path!=='/admin'){if(changed){window.__DHIFB_PRERENDER__=0;render()}}else observeReveals();
 }).catch(function(){document.body.classList.remove('dataRefreshing');if(!D&&path!=='/admin')app.innerHTML='<section><div class="wrap"><div class="card">তথ্য লোড করা যায়নি। পেজটি রিফ্রেশ করুন।</div></div></section>'})}

/* ===== Password eye toggle: automatically on EVERY password field =====
   Central enhancer + MutationObserver, so future password inputs added
   anywhere (member, admin, popups) get the eye button automatically. */
var PW_EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7.5 11-7.5S23 12 23 12s-4 7.5-11 7.5S1 12 1 12z"/><circle cx="12" cy="12" r="3.2"/></svg>';
var PW_EYE_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.6 10.6 0 0 1 12 19.5c-7 0-11-7.5-11-7.5a18.6 18.6 0 0 1 4.06-4.94M9.9 5.24A9.5 9.5 0 0 1 12 4.5c7 0 11 7.5 11 7.5a18.4 18.4 0 0 1-2.16 3.19M14.12 14.12A3.2 3.2 0 1 1 9.88 9.88"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
function pwEnhanceOne(input){
 if(!input||input.dataset.eye||!input.parentNode)return;
 input.dataset.eye='1';
 var wrap=document.createElement('span');wrap.className='pwWrap';
 input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
 var btn=document.createElement('button');btn.type='button';btn.className='pwEye';
 var what=(input.id==='admSmsApiKey')?'API Key':'পাসওয়ার্ড';
 btn.setAttribute('aria-label',what+' দেখুন');btn.setAttribute('aria-pressed','false');btn.title=what+' দেখুন';
 btn.innerHTML=PW_EYE;if(input.disabled)btn.disabled=true;
 btn.addEventListener('mousedown',function(e){e.preventDefault()});
 btn.addEventListener('click',function(){
  if(input.disabled)return;
  var show=input.type==='password';
  var ss=null,se=null;try{ss=input.selectionStart;se=input.selectionEnd}catch(e){}
  input.type=show?'text':'password';
  btn.innerHTML=show?PW_EYE_OFF:PW_EYE;
  btn.setAttribute('aria-label',what+(show?' লুকান':' দেখুন'));
  btn.setAttribute('aria-pressed',show?'true':'false');btn.title=what+(show?' লুকান':' দেখুন');
  btn.classList.toggle('on',show);
  input.focus();try{if(ss!=null)input.setSelectionRange(ss,se)}catch(e){}
 });
 wrap.appendChild(btn);
}
function pwEnhance(root){
 if(!root)return;
 if(root.nodeType===1&&root.matches&&root.matches('input[type="password"]'))pwEnhanceOne(root);
 if(root.querySelectorAll)root.querySelectorAll('input[type="password"]:not([data-eye])').forEach(pwEnhanceOne);
}
if('MutationObserver' in window){
 new MutationObserver(function(muts){muts.forEach(function(m){
  m.addedNodes.forEach(function(n){if(n.nodeType===1)pwEnhance(n)});
  if(m.type==='attributes'&&m.target&&m.target.dataset&&m.target.dataset.eye){
   var b=m.target.parentNode&&m.target.parentNode.querySelector('.pwEye');if(b)b.disabled=!!m.target.disabled}
 })}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
}

/* bold digits everywhere */
function boldDigits(root){if(!root)return;var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
 if(!/[0-9০-৯]/.test(n.nodeValue))return NodeFilter.FILTER_REJECT;
 var p=n.parentNode;if(!p)return NodeFilter.FILTER_REJECT;
 var tag=p.nodeName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='TEXTAREA'||tag==='OPTION'||tag==='INPUT')return NodeFilter.FILTER_REJECT;
 if(p.classList&&p.classList.contains('num'))return NodeFilter.FILTER_REJECT;
 return NodeFilter.FILTER_ACCEPT}});
 var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){var frag=document.createDocumentFragment();
  n.nodeValue.split(/([0-9০-৯]+)/).forEach(function(part){if(!part)return;
   if(/^[0-9০-৯]+$/.test(part)){var b=document.createElement('b');b.className='num';b.textContent=part;frag.appendChild(b)}
   else frag.appendChild(document.createTextNode(part))});
  n.parentNode.replaceChild(frag,n)})}
var boldGuard=false;
function boldAll(){if(boldGuard)return;boldGuard=true;try{boldDigits(document.body)}finally{setTimeout(function(){boldGuard=false},50)}}
if('MutationObserver' in window){var boldTimer=null;var boldPending=[];new MutationObserver(function(muts){if(boldGuard)return;muts.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)boldPending.push(n)})});clearTimeout(boldTimer);boldTimer=setTimeout(function(){var nodes=boldPending;boldPending=[];nodes.forEach(function(n){if(n.isConnected)boldDigits(n)})},350)}).observe(document.body,{childList:true,subtree:true})}


export function startSite(){document.documentElement.classList.add('js-anim');applyMemberIdentity();verifyMemberIdentity();
 try{history.scrollRestoration='manual'}catch(e){}
 var skey='dhifb-scroll:'+location.pathname,sv=0;
 try{sv=parseInt(sessionStorage.getItem(skey)||'0',10)||0}catch(e){}
 var sTimer=null;window.addEventListener('scroll',function(){if(sTimer)return;sTimer=setTimeout(function(){sTimer=null;try{sessionStorage.setItem('dhifb-scroll:'+location.pathname,String(Math.round(window.scrollY)))}catch(e){}},250)},{passive:true});
 boldAll();render();pwEnhance(document);prefillLoginId();loadData();
 if(sv>0){var tries=0;var iv=setInterval(function(){tries++;window.scrollTo(0,sv);if(Math.abs(window.scrollY-sv)<4||tries>14)clearInterval(iv)},180)}}
export function renderSite(){render();pwEnhance(document);prefillLoginId();if(D)applySettings();boldAll();}
