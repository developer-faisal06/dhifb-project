# Push dhifb-project to PUBLIC repo developer-faisal06/dhifb-project via classic token surrogate. No secrets in repo.
import json,sys,urllib.request,urllib.error,base64,pathlib,hashlib
sys.path.insert(0,"/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request
ROOT=pathlib.Path("/home/hatch/workspace/dhifb-project")
FILES=['app/login/page.tsx', 'app/signup/page.tsx', 'app/forgot-password/page.tsx', 'app/read/page.tsx', 'app/history/page.tsx', 'app/account/page.tsx', 'package-lock.json', 'public/sw.js', 'public/pdf.min.mjs', 'public/pdf.worker.min.mjs', 'public/app/dhifb-sms-otp.apk', 'public/img/logo-384.webp', 'android-sms/build.sh', 'android-sms/app/src/main/AndroidManifest.xml', 'android-sms/app/src/main/java/com/dhifb/smsotp/Api.java', 'android-sms/app/src/main/java/com/dhifb/smsotp/ApkProvider.java', 'android-sms/app/src/main/java/com/dhifb/smsotp/BootReceiver.java', 'android-sms/app/src/main/java/com/dhifb/smsotp/MainActivity.java', 'android-sms/app/src/main/java/com/dhifb/smsotp/SmsService.java', 'android-sms/app/src/main/java/com/dhifb/smsotp/KeepAliveJob.java', 'android-sms/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png', 'README.md', '.gitignore', 'package.json', 'next.config.mjs', 'tsconfig.json', 'worker-next.js','realtime-worker.js','scripts/deploy_realtime.py', 'scripts/cf.py', 'scripts/deploy_next.py', 'scripts/prerender.mjs', 'scripts/update_real_content.py', 'scripts/update_project_content.py', 'scripts/update_project_descriptions.py', 'scripts/update_news_content.py', 'scripts/push_github.py', 'scripts/gh_books.py', 'app/about/page.tsx', 'app/activities/page.tsx', 'scripts/update_activities.py', 'scripts/update_service_content.py', 'scripts/update_service_titles.py', 'app/services/[slug]/page.tsx', 'app/activities/[slug]/page.tsx', 'app/admin/page.tsx', 'app/committee/page.tsx', 'app/committee/[slug]/page.tsx', 'app/contact/page.tsx', 'app/departments/page.tsx', 'app/director/page.tsx', 'app/donate/page.tsx', 'app/education/page.tsx', 'app/faq/page.tsx', 'app/gallery/page.tsx', 'app/globals.css', 'app/goals/page.tsx', 'app/layout.tsx', 'app/library/page.tsx', 'app/monthly-donor/page.tsx', 'app/news/[slug]/page.tsx', 'app/news/page.tsx', 'app/page.tsx', 'app/privacy/page.tsx', 'app/projects/[slug]/page.tsx', 'app/projects/page.tsx', 'app/publications/[slug]/page.tsx', 'app/publications/page.tsx', 'app/terms/page.tsx', 'app/video/page.tsx', 'app/volunteer/page.tsx', 'components/PageRenderer.tsx', 'components/Skeleton.tsx', 'app/loading.tsx', 'components/HeroLogoFx.tsx', 'components/StatsCounterFx.tsx', 'components/Shell.tsx', 'lib/site.ts', 'lib/meta.ts', 'public/og-image.jpg', 'public/img/about-intro.webp', 'components/CommitteeCarouselFx.tsx', 'public/img/developer-noman.webp', 'public/img/committee-avatar.webp', 'public/feature-image.jpg', 'public/img/alfalah-banner-43.webp', 'public/img/alfalah-43.webp', 'public/img/alfalah.webp', 'public/img/conference-43.webp', 'public/img/conference.webp', 'public/img/director-43.webp', 'public/img/director-photo-43.webp', 'public/img/director-photo.webp', 'public/img/director.webp', 'public/img/donate-office-43.webp', 'public/img/donate-office.webp', 'public/img/favicon.png', 'public/img/logo-192.webp', 'public/img/logo.webp', 'public/img/tinoti-43.webp', 'public/img/tinoti-cover-43.webp', 'public/img/tinoti-cover.webp', 'public/img/tinoti.webp', 'public/img/tv-logo-43.webp', 'public/img/tv-logo.webp', 'public/img/viral-43.webp', 'public/img/viral.webp', 'public/img/winter-43.webp', 'public/img/winter.webp', 'assets/alfalah-43.webp', 'assets/alfalah.webp', 'assets/conference-43.webp', 'assets/conference.webp', 'assets/director-43.webp', 'assets/director-photo-43.webp', 'assets/director-photo.webp', 'assets/director.webp', 'assets/donate-office-43.webp', 'assets/donate-office.webp', 'assets/favicon.png', 'assets/logo-192.webp', 'assets/logo.webp', 'assets/tinoti-43.webp', 'assets/tinoti-cover-43.webp', 'assets/tinoti-cover.webp', 'assets/tinoti.webp', 'assets/tv-logo-43.webp', 'assets/tv-logo.webp', 'assets/viral-43.webp', 'assets/viral.webp', 'assets/winter-43.webp', 'assets/winter.webp']
class NR(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a): raise RuntimeError("redirect refused")
def call(method,path,body=None):
 data=json.dumps(body).encode() if body is not None else None
 req=urllib.request.Request("https://api.github.com"+path,data=data,method=method,headers={"Accept":"application/vnd.github+json","Content-Type":"application/json"})
 add_surrogate_to_request(req,"custom.github-portfolio",allowed_hosts=["api.github.com"])
 try:
  with urllib.request.build_opener(NR()).open(req,timeout=120) as r: return r.status,json.loads(r.read() or b"{}")
 except urllib.error.HTTPError as e:
  raw=e.read().decode(errors="replace")
  try: return e.code,json.loads(raw)
  except: return e.code,{"raw":raw[:500]}
s,d=call("GET","/repos/developer-faisal06/dhifb-project")
if s==404:
 s,d=call("POST","/user/repos",{"name":"dhifb-project","private":False,"description":"Darul Hadeeth Islamic Foundation Bangladesh (DHIFB) website - Cloudflare Pages + D1","auto_init":False})
 print("create",s,d.get("html_url"),"private=",d.get("private"))
else:
 print("exists",s,d.get("html_url"),"private=",d.get("private"))
 if d.get("private"):
  s,d=call("PATCH","/repos/developer-faisal06/dhifb-project",{"private":False}); print("made public",s,d.get("private"))
s,d=call("PATCH","/repos/developer-faisal06/dhifb-project",{"description":"Darul Hadeeth Islamic Foundation Bangladesh (DHIFB) — official website for education, dawah, publications and human welfare from Kamdebpur, Biral, Dinajpur. Built by Noman (FS Noman) for human welfare and Islamic dawah.","homepage":"https://fsnoman.me"})
print("about",s,(d.get("description") or "")[:60])
FILES += sorted(str(x.relative_to(ROOT)) for x in (ROOT/'public/img/gallery').glob('*.webp'))
FILES += sorted(str(x.relative_to(ROOT)) for x in (ROOT/'public/img/thumb').rglob('*.webp'))
for f in FILES:
 raw=(ROOT/f).read_bytes(); content=base64.b64encode(raw).decode()
 s,d=call("GET",f"/repos/developer-faisal06/dhifb-project/contents/{f}")
 if s==200 and d.get("sha")==hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest():
  print(f,"unchanged"); continue
 body={"message":f"DHIFB website: {f}","content":content,"branch":"main"}
 if s==200 and d.get("sha"): body["sha"]=d["sha"]
 s,d=call("PUT",f"/repos/developer-faisal06/dhifb-project/contents/{f}",body)
 print(f,s,(d.get("commit") or {}).get("sha","")[:8],d.get("message",""))
for old in ["worker.js","scripts/deploy.py","scripts/seed.py","scripts/update_images.py","scripts/patch_hero.py","scripts/patch_header.py","scripts/update_settings.py","scripts/embed_images.py","scripts/remove_demo.py"]:
 s,d=call("GET",f"/repos/developer-faisal06/dhifb-project/contents/{old}")
 if s==200 and d.get("sha"):
  s2,d2=call("DELETE",f"/repos/developer-faisal06/dhifb-project/contents/{old}",{"message":f"Remove old single-file version: {old}","sha":d["sha"],"branch":"main"})
  print("deleted",old,s2)
s,d=call("GET","/repos/developer-faisal06/dhifb-project")
print("FINAL",d.get("html_url"),"private=",d.get("private"),"default_branch=",d.get("default_branch"))
s,d=call("GET","/repos/developer-faisal06/dhifb-project/git/trees/main?recursive=1")
print("files",[t["path"] for t in d.get("tree",[])])
