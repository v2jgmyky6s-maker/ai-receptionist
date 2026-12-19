// Drop-in chat widget. Usage on any website:
// <script src="https://YOUR-SERVER/widget.js" data-client="demo-plumbing" data-name="Summit Plumbing"></script>
(function () {
  const me = document.currentScript;
  const clientId = me.dataset.client;
  const name = me.dataset.name || "us";
  const api = new URL(me.src).origin + "/chat/" + clientId;
  let sessionId = sessionStorage.getItem("air-" + clientId) || undefined;

  const css = `
  #air-btn{position:fixed;right:20px;bottom:20px;width:60px;height:60px;border-radius:50%;border:0;background:#1d4ed8;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);z-index:99999}
  #air-box{position:fixed;right:20px;bottom:92px;width:340px;max-width:calc(100vw - 40px);height:460px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden;font:14px system-ui;z-index:99999}
  #air-head{background:#1d4ed8;color:#fff;padding:12px 14px;font-weight:600}
  #air-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f8fafc}
  .air-m{max-width:80%;padding:8px 11px;border-radius:12px;line-height:1.35;white-space:pre-wrap}
  .air-bot{background:#e2e8f0;align-self:flex-start}.air-you{background:#1d4ed8;color:#fff;align-self:flex-end}
  #air-form{display:flex;border-top:1px solid #e2e8f0}#air-in{flex:1;border:0;padding:12px;font:inherit;outline:none}
  #air-form button{border:0;background:#1d4ed8;color:#fff;padding:0 16px;cursor:pointer}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  const btn = Object.assign(document.createElement("button"), { id: "air-btn", textContent: "💬", title: "Chat with us" });
  const box = document.createElement("div");
  box.id = "air-box";
  box.innerHTML = `<div id="air-head"></div><div id="air-log"></div>
    <form id="air-form"><input id="air-in" placeholder="Type a message…" autocomplete="off"><button>Send</button></form>`;
  document.body.append(btn, box);
  box.querySelector("#air-head").textContent = name;
  const log = box.querySelector("#air-log");
  const input = box.querySelector("#air-in");

  function add(text, who) {
    const d = document.createElement("div");
    d.className = "air-m air-" + who;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  let opened = false;
  btn.onclick = () => {
    box.style.display = box.style.display === "flex" ? "none" : "flex";
    if (!opened) { opened = true; add("Hi! How can we help you today?", "bot"); }
    input.focus();
  };
  box.querySelector("#air-form").onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    add(text, "you");
    const typing = add("…", "bot");
    try {
      const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, message: text }) });
      const j = await r.json();
      sessionId = j.sessionId;
      sessionStorage.setItem("air-" + clientId, sessionId);
      typing.textContent = j.reply;
    } catch {
      typing.textContent = "Sorry, I couldn't connect. Please call us instead.";
    }
  };
})();
