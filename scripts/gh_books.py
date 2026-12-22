#!/usr/bin/env python3
"""DHIFB books private repo helper. Uses existing custom.github-portfolio
classic token (repo scope) via surrogate; token never printed.
Commands: verify | ensure-repo | put <local.pdf> <repo-path> | get-meta <repo-path> | list"""
import base64, json, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

HOST = "api.github.com"
CRED = "custom.github-portfolio"
OWNER = "developer-faisal06"
REPO = "dhifb-books"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def call(method, path, payload=None, accept="application/vnd.github+json"):
    req = urllib.request.Request(
        f"https://{HOST}{path}",
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={"Content-Type": "application/json", "Accept": accept,
                 "X-GitHub-Api-Version": "2022-11-28",
                 "User-Agent": "dhifb-books"},
        method=method)
    add_surrogate_to_request(req, CRED, allowed_hosts=[HOST])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=300) as r:
            body = r.read()
            try: parsed = json.loads(body) if body else {}
            except Exception: parsed = {"bytes": len(body)}
            return r.status, parsed
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        try: parsed = json.loads(body)
        except Exception: parsed = {"message": body[:500]}
        return e.code, parsed

def ensure_repo():
    s, d = call("GET", f"/repos/{OWNER}/{REPO}")
    if s == 200:
        print(json.dumps({"state": "reused", "private": d.get("private"),
                          "html_url": d.get("html_url"), "default_branch": d.get("default_branch")}))
        return d
    s, d = call("POST", "/user/repos", {
        "name": REPO, "private": True,
        "description": "DHIFB book PDFs (private) - served to logged-in members via dhifb.pages.dev reader",
        "auto_init": True})
    print(json.dumps({"state": "created" if s in (200, 201) else "failed", "status": s,
                      "private": d.get("private"), "html_url": d.get("html_url"),
                      "message": d.get("message")}))
    return d

def put(local, path):
    data = open(local, "rb").read()
    if not data.startswith(b"%PDF"):
        print(json.dumps({"error": "not a PDF"})); return
    s, meta = call("GET", f"/repos/{OWNER}/{REPO}/contents/{path}")
    payload = {"message": f"Upload book PDF {path}", "branch": "main",
               "content": base64.b64encode(data).decode()}
    if s == 200 and meta.get("sha"):
        payload["sha"] = meta["sha"]
    s, d = call("PUT", f"/repos/{OWNER}/{REPO}/contents/{path}", payload)
    print(json.dumps({"status": s, "path": path, "size": len(data),
                      "html_url": (d.get("content") or {}).get("html_url"),
                      "message": d.get("message")}))

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "verify"
    if cmd == "verify":
        s, d = call("GET", "/user")
        print(json.dumps({"status": s, "login": d.get("login")}))
    elif cmd == "ensure-repo":
        ensure_repo()
    elif cmd == "put":
        put(sys.argv[2], sys.argv[3])
    elif cmd == "list":
        s, d = call("GET", f"/repos/{OWNER}/{REPO}/contents/books")
        items = [{"name": x.get("name"), "size": x.get("size"), "path": x.get("path")}
                 for x in d] if isinstance(d, list) else d
        print(json.dumps({"status": s, "items": items}))
    elif cmd == "get-meta":
        s, d = call("GET", f"/repos/{OWNER}/{REPO}/contents/{sys.argv[2]}")
        print(json.dumps({"status": s, "name": d.get("name"), "size": d.get("size"),
                          "html_url": d.get("html_url"), "message": d.get("message")}))
    else:
        print(json.dumps({"error": "unknown command"}))
