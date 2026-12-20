# Push dhifb-project to PUBLIC repo developer-faisal06/dhifb-project via classic token surrogate. No secrets in repo.
import json,sys,urllib.request,urllib.error,base64,pathlib
sys.path.insert(0,"/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request
ROOT=pathlib.Path("/home/hatch/workspace/dhifb-project")
FILES=["README.md","worker.js","scripts/cf.py","scripts/seed.py","scripts/deploy.py","scripts/push_github.py","scripts/update_images.py","scripts/patch_hero.py","scripts/patch_header.py","scripts/update_settings.py","scripts/embed_images.py","scripts/remove_demo.py"]+[f"assets/{n}" for n in ["logo.webp","logo-192.webp","favicon.png","alfalah.webp","conference.webp","director-photo.webp","director.webp","donate-office.webp","tinoti-cover.webp","tinoti.webp","tv-logo.webp","viral.webp","winter.webp","alfalah-43.webp","conference-43.webp","director-photo-43.webp","director-43.webp","donate-office-43.webp","tinoti-cover-43.webp","tinoti-43.webp","tv-logo-43.webp","viral-43.webp","winter-43.webp"]]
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
for f in FILES:
 content=base64.b64encode((ROOT/f).read_bytes()).decode()
 s,d=call("GET",f"/repos/developer-faisal06/dhifb-project/contents/{f}")
 body={"message":f"DHIFB website: {f}","content":content,"branch":"main"}
 if s==200 and d.get("sha"): body["sha"]=d["sha"]
 s,d=call("PUT",f"/repos/developer-faisal06/dhifb-project/contents/{f}",body)
 print(f,s,(d.get("commit") or {}).get("sha","")[:8],d.get("message",""))
s,d=call("GET","/repos/developer-faisal06/dhifb-project")
print("FINAL",d.get("html_url"),"private=",d.get("private"),"default_branch=",d.get("default_branch"))
s,d=call("GET","/repos/developer-faisal06/dhifb-project/git/trees/main?recursive=1")
print("files",[t["path"] for t in d.get("tree",[])])
