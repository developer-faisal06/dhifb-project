import sys,json,pathlib,base64,urllib.request,urllib.error,mimetypes,subprocess
sys.path.insert(0,"/home/hatch/workspace/dhifb-project/scripts")
from cf import call,multipart,ACCOUNT
DB="8055d213-8226-4413-94da-8b8c51e7b4bc"
ROOT=pathlib.Path("/home/hatch/workspace/dhifb-project")
OUT=ROOT/"out"
branch=sys.argv[1] if len(sys.argv)>1 else "nextjs-preview"
subprocess.run(["node","scripts/prerender.mjs"],cwd=str(ROOT),check=True)
files={}
for f in sorted(OUT.rglob("*")):
    if f.is_file():
        rel="/"+str(f.relative_to(OUT))
        files[rel]=f.read_bytes()
print("files",len(files),"bytes",sum(len(v) for v in files.values()))
# preserve existing env vars/secrets (e.g. GITHUB_BOOKS_TOKEN) across deploys
s0,d0=call("GET",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb")
existing=((d0.get("result") or {}).get("deployment_configs") or {})
cfg={"deployment_configs":{}}
for env_name in ("production","preview"):
    prev=existing.get(env_name) or {}
    cfg["deployment_configs"][env_name]={"d1_databases":{"DB":{"id":DB}},"compatibility_date":"2025-12-01"}
    if prev.get("env_vars"): cfg["deployment_configs"][env_name]["env_vars"]=prev["env_vars"]
print("preserved env vars",{k:list((v.get("env_vars") or {}).keys()) for k,v in cfg["deployment_configs"].items()})
s,d=call("PATCH",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb",cfg)
print("pages config",s,d.get("success"))
s,d=call("GET",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb/upload-token")
jwt=(d.get("result") or {}).get("jwt")
if not jwt: raise SystemExit("no jwt")
inp={k:base64.b64encode(v).decode() for k,v in files.items()}
node_code="const {blake3}=require('hash-wasm');(async()=>{const inp=JSON.parse(require('fs').readFileSync(0,'utf8'));const out={};for(const [k,v] of Object.entries(inp)){const ext=k.split('.').pop();out[k]=(await blake3(v+ext)).slice(0,32)}console.log(JSON.stringify(out))})()"
r=subprocess.run(["node","-e",node_code],input=json.dumps(inp),capture_output=True,text=True,cwd="/home/hatch/workspace/sm-online-zone-job-circular/app")
hashes=json.loads(r.stdout)
class NR(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a): raise RuntimeError("redirect refused")
def raw(path,obj):
 req=urllib.request.Request("https://api.cloudflare.com"+path,data=json.dumps(obj).encode(),method="POST",headers={"Content-Type":"application/json","Authorization":f"Bearer {jwt}"})
 try:
  with urllib.request.build_opener(NR()).open(req,timeout=300) as resp: return resp.status,json.loads(resp.read() or b"{}")
 except urllib.error.HTTPError as e: return e.code,json.loads(e.read() or b"{}")
s,d=raw("/client/v4/pages/assets/check-missing",{"hashes":list(hashes.values())})
missing=set((d.get("result") or []))
print("missing",len(missing))
inv={v:k for k,v in hashes.items()}
batch=[]
for h in missing:
    k=inv[h]; ct=mimetypes.guess_type(k)[0] or "application/octet-stream"
    if k.endswith(".html"): ct="text/html; charset=utf-8"
    if k.endswith(".js"): ct="application/javascript"
    if k.endswith(".css"): ct="text/css"
    if k.endswith(".webp"): ct="image/webp"
    batch.append({"key":h,"value":base64.b64encode(files[k]).decode(),"metadata":{"contentType":ct},"base64":True})
for i in range(0,len(batch),40):
    s,d=raw("/client/v4/pages/assets/upload",batch[i:i+40]); print("upload",i,s,d.get("success"))
s,d=raw("/client/v4/pages/assets/upsert-hashes",{"hashes":list(hashes.values())}); print("upsert",s,d.get("success"))
code=(ROOT/"worker-next.js").read_text().replace('/*ROOT_HTML*/""',json.dumps((OUT/"index.html").read_text())).encode()
hashes["/"]=hashes["/index.html"]
body,ct=multipart([("manifest",None,"application/json",json.dumps(hashes).encode()),("branch",None,"text/plain",branch.encode()),("_worker.js","_worker.js","application/javascript+module",code)])
s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb/deployments",body,ct)
res=d.get("result") or {}
print("deployment",s,d.get("success"),res.get("url"),res.get("environment"),d.get("errors"))
