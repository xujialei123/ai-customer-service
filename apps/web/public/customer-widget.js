(function () {
  var script = document.currentScript;
  var apiBase = (script && script.dataset.apiBase) || "";
  var host = document.createElement("div");
  var root = host.attachShadow({ mode: "open" });
  var conversationId = "";
  root.innerHTML = '<style>button,input{font:14px sans-serif}.launch{position:fixed;right:20px;bottom:20px;width:56px;height:56px;border:0;border-radius:50%;background:#1f6feb;color:#fff;cursor:pointer}.panel{display:none;position:fixed;right:20px;bottom:86px;width:340px;max-width:calc(100vw - 24px);border:1px solid #ccd4e1;background:#fff;box-shadow:0 16px 40px #0002}.panel.open{display:block}.head{display:flex;justify-content:space-between;padding:12px;border-bottom:1px solid #ddd}.messages{height:300px;overflow:auto;padding:12px;background:#f7f9fc}.msg{margin:6px 0;padding:8px;background:#fff}.user{margin-left:40px;background:#1f6feb;color:#fff}.form{display:grid;grid-template-columns:1fr auto}.form input{padding:12px;border:0}.form button{border:0;padding:0 16px;background:#1f6feb;color:#fff}</style><button class="launch">客服</button><section class="panel"><div class="head"><strong>在线客服</strong><button class="close">×</button></div><div class="messages"><div class="msg">您好，请问有什么可以帮您？</div></div><form class="form"><input placeholder="请输入问题"><button>发送</button></form></section>';
  document.body.appendChild(host);
  var panel = root.querySelector(".panel");
  var messages = root.querySelector(".messages");
  var input = root.querySelector("input");
  root.querySelector(".launch").onclick = function () { panel.classList.toggle("open"); };
  root.querySelector(".close").onclick = function () { panel.classList.remove("open"); };
  root.querySelector("form").onsubmit = async function (event) {
    event.preventDefault();
    var text = input.value.trim(); if (!text) return;
    append(text, "user"); input.value = "";
    try {
      var response = await fetch(apiBase + "/api/channels/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ channel: "web", message: text, conversationId: conversationId || undefined, externalUserId: "embedded-widget" }) });
      var data = await response.json(); if (!response.ok) throw new Error(data.error || "请求失败");
      conversationId = data.conversationId; append(data.answer, "assistant");
    } catch (error) { append(String(error), "assistant"); }
  };
  function append(text, role) { var item = document.createElement("div"); item.className = "msg " + role; item.textContent = text; messages.appendChild(item); messages.scrollTop = messages.scrollHeight; }
})();
