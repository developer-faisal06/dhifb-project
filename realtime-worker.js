// DHIFB realtime hub — separate Worker with one Durable Object.
// WebSocket Hibernation: idle connections cost no duration.
// Only the Pages worker may talk to it (shared secret header, set in CF secrets).
export class Hub {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    // Auto ping/pong without waking the object.
    try { this.state.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong")); } catch (e) {}
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
      const role = req.headers.get("x-rt-role") || "";
      const memberId = Number(req.headers.get("x-rt-member") || 0) || null;
      if (role !== "admin" && !(role === "member" && memberId)) return new Response("unauthorized", { status: 401 });
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.state.acceptWebSocket(server);
      server.serializeAttachment({ role, memberId });
      return new Response(null, { status: 101, webSocket: client });
    }
    if (url.pathname === "/publish" && req.method === "POST") {
      let b = {};
      try { b = await req.json(); } catch (e) {}
      const msg = JSON.stringify({ type: String(b.type || ""), data: b.data || {}, at: Date.now() });
      let sent = 0;
      for (const ws of this.state.getWebSockets()) {
        let att = null;
        try { att = ws.deserializeAttachment(); } catch (e) {}
        if (!att) continue;
        const ok = b.target === "admin" ? att.role === "admin"
          : b.target === "member" ? (att.role === "member" && att.memberId === Number(b.memberId))
          : b.target === "members" ? att.role === "member"
          : false;
        if (!ok) continue;
        try { ws.send(msg); sent++; } catch (e) {}
      }
      return new Response(JSON.stringify({ ok: true, sent }), { headers: { "Content-Type": "application/json" } });
    }
    if (url.pathname === "/stats") {
      return new Response(JSON.stringify({ ok: true, connections: this.state.getWebSockets().length }),
        { headers: { "Content-Type": "application/json" } });
    }
    return new Response("not found", { status: 404 });
  }
  async webSocketMessage(ws, message) { /* client messages ignored (ping auto-answered) */ }
  async webSocketClose(ws, code, reason, wasClean) { try { ws.close(code, reason); } catch (e) {} }
  async webSocketError(ws, error) {}
}
export default {
  async fetch(req, env) {
    if (!env.RT_SECRET || req.headers.get("x-rt-secret") !== env.RT_SECRET)
      return new Response("forbidden", { status: 403 });
    const id = env.HUB.idFromName("main");
    return env.HUB.get(id).fetch(req);
  }
};
