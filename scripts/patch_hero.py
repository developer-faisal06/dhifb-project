import pathlib
p=pathlib.Path('/home/hatch/workspace/dhifb-project/worker.js'); s=p.read_text()
css='''
/* gorgeous hero */
.hero{background:linear-gradient(125deg,#032e21,#065F46 45%,#0a7a5c 70%,#92700c 130%);background-size:220% 220%;animation:heroGrad 14s ease-in-out infinite}
@keyframes heroGrad{0%,100%{background-position:0% 40%}50%{background-position:100% 60%}}
.hero:before{content:"";position:absolute;inset:-40%;background:radial-gradient(circle at 18% 30%,rgba(245,214,123,.28),transparent 34%),radial-gradient(circle at 84% 18%,rgba(110,231,183,.22),transparent 32%),radial-gradient(circle at 70% 88%,rgba(201,162,39,.25),transparent 36%);animation:heroGlow 9s ease-in-out infinite alternate;pointer-events:none}
@keyframes heroGlow{from{transform:translate3d(-2%,-1%,0) scale(1)}to{transform:translate3d(2%,2%,0) scale(1.06)}}
.hero:after{content:"✦ ✧ ✦ ✧ ✦";animation:heroStars 7s ease-in-out infinite alternate}
@keyframes heroStars{from{transform:translateY(0);opacity:.55}to{transform:translateY(16px);opacity:1}}
.heroPattern{position:absolute;inset:0;pointer-events:none;opacity:.16;background-image:radial-gradient(circle at center,transparent 9px,rgba(245,214,123,.9) 10px,transparent 11px),radial-gradient(circle at center,transparent 9px,rgba(255,255,255,.8) 10px,transparent 11px);background-size:56px 56px,56px 56px;background-position:0 0,28px 28px;animation:patternFloat 26s linear infinite}
@keyframes patternFloat{from{background-position:0 0,28px 28px}to{background-position:112px 56px,140px 84px}}
.hero h1{background:linear-gradient(100deg,#fff 20%,#f5d67b 42%,#fff7d6 52%,#f5d67b 62%,#fff 82%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 14px rgba(0,0,0,.35));animation:shimmer 5.5s linear infinite,fadeUp 1s .15s ease both}
@keyframes shimmer{to{background-position:-220% center}}
.bismillah{animation:fadeDown .9s ease both}
.hero p{animation:fadeUp 1s .35s ease both}
.heroBtns{animation:fadeUp 1s .55s ease both}
@keyframes fadeUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
@keyframes fadeDown{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:none}}
.heroImgWrap{position:relative;animation:fadeUp 1.1s .3s ease both}
.heroImgWrap:before{content:"";position:absolute;top:50%;left:50%;width:min(372px,92vw);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:conic-gradient(from 0deg,transparent 0 18%,rgba(245,214,123,.95) 26%,transparent 36% 58%,rgba(110,231,183,.9) 68%,transparent 78%);animation:ringSpin 9s linear infinite;filter:blur(1px)}
@keyframes ringSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}
.heroImg{position:relative;animation:heroFloat 5.5s ease-in-out infinite}
@keyframes heroFloat{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-13px) scale(1.018)}}
.btn{position:relative;overflow:hidden}
.btn:after{content:"";position:absolute;top:0;left:-70%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-22deg);transition:left .55s ease}
.btn:hover:after,.btn:active:after{left:125%}
.btn:active{transform:scale(.97)}
.stat{animation:fadeUp .9s ease both}
.pageHero{background:linear-gradient(125deg,#032e21,#065F46 55%,#92700c 135%);background-size:200% 200%;animation:heroGrad 16s ease-in-out infinite;position:relative;overflow:hidden}
@media(max-width:900px){.heroImg{width:min(272px,74vw)}.heroImgWrap:before{width:min(312px,86vw)}.hero h1{font-size:clamp(32px,9.5vw,44px);line-height:1.3}.hero p{font-size:17.5px}}
@media(max-width:380px){.heroImg{width:min(238px,72vw)}.heroImgWrap:before{width:min(274px,84vw)}}
@media(prefers-reduced-motion:reduce){.hero,.hero:before,.hero:after,.heroPattern,.hero h1,.heroImg,.heroImgWrap:before,.marqueeTrack,.bismillah,.hero p,.heroBtns,.heroImgWrap{animation:none!important}}
'''
if 'gorgeous hero' not in s:
    s=s.replace('</style></head>',css+'</style></head>',1)
    s=s.replace("var h='<div class=\"hero\"><div class=\"wrap reveal heroGrid\">","var h='<div class=\"hero\"><div class=\"heroPattern\"></div><div class=\"wrap reveal heroGrid\">",1)
    p.write_text(s)
print('hero ok',len(s))
