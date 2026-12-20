import json,sys,urllib.request,urllib.error,uuid
sys.path.insert(0,"/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request
ACCOUNT="aca8146b0355a535d7b29deea2aaceec"
class NR(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*a): raise RuntimeError("redirect refused")
def call(method,path,body=None,ctype="application/json"):
 data=None
 if body is not None: data=body if isinstance(body,(bytes,bytearray)) else json.dumps(body).encode()
 req=urllib.request.Request("https://api.cloudflare.com"+path,data=data,method=method)
 if data is not None: req.add_header("Content-Type",ctype)
 add_surrogate_to_request(req,"custom.cloudflare-dhifb",allowed_hosts=["api.cloudflare.com"])
 try:
  with urllib.request.build_opener(NR()).open(req,timeout=180) as r:
   raw=r.read(); return r.status,(json.loads(raw) if raw else {})
 except urllib.error.HTTPError as e:
  raw=e.read().decode(errors="replace")
  try: return e.code,json.loads(raw)
  except: return e.code,{"raw":raw[:2000]}
def multipart(parts):
 b="----dhifb"+uuid.uuid4().hex; out=bytearray()
 for name,fn,ct,data in parts:
  out+=f"--{b}\r\n".encode(); d=f'Content-Disposition: form-data; name="{name}"'
  if fn: d+=f'; filename="{fn}"'
  out+=(d+"\r\n").encode()+f"Content-Type: {ct}\r\n\r\n".encode()+data+b"\r\n"
 out+=f"--{b}--\r\n".encode(); return bytes(out),f"multipart/form-data; boundary={b}"
