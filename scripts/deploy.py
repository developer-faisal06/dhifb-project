import sys,json,pathlib,base64,urllib.request,urllib.error,mimetypes
sys.path.insert(0,"/home/hatch/workspace/dhifb-project/scripts")
from cf import call,multipart,ACCOUNT
DB="8055d213-8226-4413-94da-8b8c51e7b4bc"
ROOT=pathlib.Path("/home/hatch/workspace/dhifb-project")
code=(ROOT/"worker.js").read_bytes()
# 1) Worker dhifb-project
meta={"main_module":"worker.js","compatibility_date":"2025-12-01","bindings":[{"type":"d1","name":"DB","id":DB}],"observability":{"enabled":True}}
body,ct=multipart([("metadata",None,"application/json",json.dumps(meta).encode()),("worker.js","worker.js","application/javascript+module",code)])
s,d=call("PUT",f"/client/v4/accounts/{ACCOUNT}/workers/scripts/dhifb-project",body,ct)
print("worker",s,d.get("success"),json.dumps(d.get("errors"))[:500])
s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/workers/scripts/dhifb-project/subdomain",{"enabled":True})
print("worker subdomain",s,d.get("success"),d.get("errors"))
# 2) Pages dhifb: D1 binding config
cfg={"deployment_configs":{"production":{"d1_databases":{"DB":{"id":DB}},"compatibility_date":"2025-12-01"},"preview":{"d1_databases":{"DB":{"id":DB}},"compatibility_date":"2025-12-01"}}}
s,d=call("PATCH",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb",cfg)
print("pages config",s,d.get("success"),json.dumps(d.get("errors"))[:800])
# 3) upload token + index.html asset (JSON upload API)
s,d=call("GET",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb/upload-token")
jwt=(d.get("result") or {}).get("jwt"); print("upload-token",s,d.get("success"),"jwt" if jwt else d.get("errors"))
if not jwt: raise SystemExit(1)
import subprocess
index=b"<!DOCTYPE html><html lang=\"bn\"><head><meta charset=\"utf-8\"><title>DHIFB</title></head><body>DHIFB</body></html>"
inp={"/index.html":base64.b64encode(index).decode()}
node_code="const {blake3}=require('hash-wasm');(async()=>{const inp=JSON.parse(require('fs').readFileSync(0,'utf8'));const out={};for(const [k,v] of Object.entries(inp)){const ext=k.split('.').pop();out[k]=(await blake3(v+ext)).slice(0,32)}console.log(JSON.stringify(out))})()"
r=subprocess.run(["node","-e",node_code],input=json.dumps(inp),capture_output=True,text=True,cwd="/home/hatch/workspace/sm-online-zone-job-circular/app")
hashes=json.loads(r.stdout); manifest=dict(hashes); print("manifest",manifest)
class NR(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a): raise RuntimeError("redirect refused")
def raw(path,obj):
 req=urllib.request.Request("https://api.cloudflare.com"+path,data=json.dumps(obj).encode(),method="POST",headers={"Content-Type":"application/json","Authorization":f"Bearer {jwt}"})
 try:
  with urllib.request.build_opener(NR()).open(req,timeout=180) as resp: return resp.status,resp.read()[:300]
 except urllib.error.HTTPError as e: return e.code,e.read()[:300]
print("check-missing",raw("/client/v4/pages/assets/check-missing",{"hashes":list(hashes.values())}))
print("upload",raw("/client/v4/pages/assets/upload",[{"key":hashes["/index.html"],"value":base64.b64encode(index).decode(),"metadata":{"contentType":"text/html"},"base64":True}]))
print("upsert",raw("/client/v4/pages/assets/upsert-hashes",{"hashes":list(hashes.values())}))
# 4) deployment with _worker.js as multipart part (advanced mode)
body,ct=multipart([("manifest",None,"application/json",json.dumps(manifest).encode()),("branch",None,"text/plain",b"main"),("_worker.js","_worker.js","application/javascript+module",code)])
s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb/deployments",body,ct)
print("deployment",s,d.get("success"),(d.get("result") or {}).get("url"),d.get("errors"))
print("LIVE https://dhifb.pages.dev and https://dhifb-project.dhifb.workers.dev")
