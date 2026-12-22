import sys,json,pathlib,secrets,os
sys.path.insert(0,"/home/hatch/workspace/dhifb-project/scripts")
from cf import call,multipart,ACCOUNT
ROOT=pathlib.Path("/home/hatch/workspace/dhifb-project")
sec_file=ROOT/".rt-secret"
if sec_file.exists(): secret=sec_file.read_text().strip()
else:
    secret=secrets.token_hex(32); sec_file.write_text(secret); os.chmod(sec_file,0o600)
code=(ROOT/"realtime-worker.js").read_bytes()
meta={
 "main_module":"realtime-worker.js",
 "compatibility_date":"2025-12-01",
 "bindings":[
   {"type":"durable_object_namespace","name":"HUB","class_name":"Hub"},
   {"type":"secret_text","name":"RT_SECRET","text":secret},
 ],
 "migrations":{"new_tag":"v1","new_sqlite_classes":["Hub"]},
}
body,ct=multipart([("metadata",None,"application/json",json.dumps(meta).encode()),
                   ("realtime-worker.js","realtime-worker.js","application/javascript+module",code)])
s,d=call("PUT",f"/client/v4/accounts/{ACCOUNT}/workers/scripts/dhifb-realtime",body,ct)
print("worker deploy",s,d.get("success"),d.get("errors"))
# enable workers.dev subdomain for the script
s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/workers/scripts/dhifb-realtime/subdomain",{"enabled":True})
print("subdomain",s,d.get("success"),d.get("errors"))
# Pages: add RT_SECRET (only this key; merge keeps other secrets) + service binding RT
cfg={"deployment_configs":{}}
for env_name in ("production","preview"):
    cfg["deployment_configs"][env_name]={
      "env_vars":{"RT_SECRET":{"type":"secret_text","value":secret}},
      "services":{"RT":{"service":"dhifb-realtime","environment":"production"}},
    }
s,d=call("PATCH",f"/client/v4/accounts/{ACCOUNT}/pages/projects/dhifb",cfg)
print("pages binding+secret",s,d.get("success"),d.get("errors"))
