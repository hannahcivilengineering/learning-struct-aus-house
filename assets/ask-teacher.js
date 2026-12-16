/* ask-teacher.js — khung chat "Hỏi thầy" gắn vào mỗi bài học.
 * Gọi Hermes API server CHẠY TRÊN MÁY (http://127.0.0.1:8642), nên chỉ hoạt động
 * trên máy có Hermes + key. Trang public không chứa key: key lưu trong localStorage
 * của trình duyệt sau khi dán 1 lần.
 * Dùng: <script src="../assets/ask-teacher.js" data-lesson-file="lessons/0001-....html"></script>
 */
(function () {
  "use strict";
  var me = document.currentScript;
  var WORKSPACE = "E:\\1 - GOOGLE DRIVE\\My Drive\\03 - LEARNING\\LEARNING STRUCT - AUS HOUSE";
  var LS = "hoiThay.";
  var lessonFile = (me && me.dataset.lessonFile) || ("lessons/" + location.pathname.split("/").pop());
  var histKey = LS + "hist." + lessonFile;
  var endpoint = function () { return (localStorage.getItem(LS + "endpoint") || "http://127.0.0.1:8642").replace(/\/+$/, ""); };
  var getKey = function () { return localStorage.getItem(LS + "key") || ""; };

  var css = [
    ".ht-panel{position:fixed;z-index:50;top:16px;right:16px;bottom:16px;width:var(--ht-w,380px);display:flex;flex-direction:column;",
    "background:#fffff8;border:1px solid #d9d6c8;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.08);font:14px/1.5 system-ui,'Segoe UI',sans-serif;color:#1d1d1b}",
    ".ht-head{display:flex;align-items:center;gap:.5rem;padding:.6rem .8rem;border-bottom:1px solid #d9d6c8}",
    ".ht-head b{flex:1;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:#a3342b}",
    ".ht-head button{border:0;background:none;cursor:pointer;color:#6b6b66;font-size:.8rem;padding:.2rem .4rem;border-radius:4px}",
    ".ht-head button:hover{background:#f6e9e6;color:#a3342b}",
    ".ht-log{flex:1;overflow-y:auto;padding:.8rem;display:flex;flex-direction:column;gap:.6rem}",
    ".ht-msg{padding:.5rem .7rem;border-radius:8px;max-width:92%;white-space:normal;word-wrap:break-word}",
    ".ht-msg.u{align-self:flex-end;background:#f6e9e6}",
    ".ht-msg.a{align-self:flex-start;background:#fff;border:1px solid #ece9dc}",
    ".ht-msg.sys{align-self:center;background:none;color:#6b6b66;font-size:.8rem;text-align:center}",
    ".ht-msg.err{align-self:stretch;background:#f8e4e1;color:#a3342b;font-size:.85rem}",
    ".ht-msg code{background:#f3f1e7;padding:0 .25em;border-radius:3px;font-size:.9em}",
    ".ht-msg blockquote{margin:.2rem 0;padding-left:.6rem;border-left:3px solid #c58b4a;color:#6b6b66}",
    ".ht-msg ul,.ht-msg ol{margin:.3rem 0;padding-left:1.2rem}.ht-msg p{margin:.3rem 0}",
    ".ht-msg table{border-collapse:collapse;font-size:.85em}.ht-msg td,.ht-msg th{border:1px solid #d9d6c8;padding:.15rem .4rem}",
    ".ht-msg a{color:#a3342b}",
    ".ht-tool{font-size:.75rem;color:#8a5a2b;font-style:italic}",
    ".ht-quote{margin:0 .8rem;padding:.3rem .5rem;font-size:.8rem;color:#6b6b66;border-left:3px solid #c58b4a;background:#faf7ee;display:none;position:relative}",
    ".ht-quote span{display:block;max-height:3.6em;overflow:hidden}",
    ".ht-quote button{position:absolute;top:0;right:2px;border:0;background:none;cursor:pointer;color:#6b6b66}",
    ".ht-form{display:flex;gap:.4rem;padding:.6rem .8rem;border-top:1px solid #d9d6c8}",
    ".ht-form textarea{flex:1;resize:none;min-height:2.6rem;max-height:8rem;font:inherit;padding:.4rem .5rem;border:1px solid #d9d6c8;border-radius:6px;background:#fff}",
    ".ht-form button,.ht-setup button{border:0;background:#a3342b;color:#fff;border-radius:6px;padding:0 .9rem;cursor:pointer;font:inherit}",
    ".ht-form button:disabled{opacity:.5;cursor:default}",
    ".ht-setup{padding:.8rem;display:flex;flex-direction:column;gap:.5rem;font-size:.85rem}",
    ".ht-setup input{font:inherit;padding:.4rem;border:1px solid #d9d6c8;border-radius:6px}",
    ".ht-setup button{padding:.4rem .9rem;align-self:flex-start}",
    ".ht-fab{position:fixed;z-index:50;right:16px;bottom:16px;border:0;border-radius:24px;background:#a3342b;color:#fff;padding:.6rem 1rem;",
    "font:600 14px system-ui,'Segoe UI',sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;display:none}",
    ".ht-ask{position:absolute;z-index:60;border:0;border-radius:14px;background:#a3342b;color:#fff;padding:.25rem .7rem;font:600 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}",
    "@media (max-width:1279px){.ht-panel{top:auto;height:min(70vh,560px);width:min(420px,calc(100vw - 32px))}",
    ".ht-panel.ht-closed{display:none}.ht-fab.ht-show{display:block}}",
    "@media (min-width:1280px){.ht-panel{--ht-w:clamp(300px,calc((100vw - 760px)/2 - 32px),440px)}.ht-close{display:none}}",
    "@media print{.ht-panel,.ht-fab,.ht-ask{display:none!important}}"
  ].join("");

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Markdown tối giản: đoạn, list, quote, bảng, **đậm**, *nghiêng*, `code`, link.
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  }
  function md(src) {
    var lines = String(src).replace(/\r/g, "").split("\n"), out = [], i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (/^\s*$/.test(l)) { i++; continue; }
      if (/^\s*\|/.test(l)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var t = "<table>";
        rows.forEach(function (r, k) {
          if (/^\s*\|[\s:|-]+\|\s*$/.test(r)) return;
          var cells = r.trim().replace(/^\||\|$/g, "").split("|");
          t += "<tr>" + cells.map(function (c) { return (k === 0 ? "<th>" : "<td>") + inline(c.trim()) + (k === 0 ? "</th>" : "</td>"); }).join("") + "</tr>";
        });
        out.push(t + "</table>"); continue;
      }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) {
        var ordered = /^\s*\d/.test(l), items = [];
        while (i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, "")); i++; }
        out.push((ordered ? "<ol>" : "<ul>") + items.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + (ordered ? "</ol>" : "</ul>")); continue;
      }
      if (/^>\s?/.test(l)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, "")); i++; }
        out.push("<blockquote>" + inline(q.join(" ")) + "</blockquote>"); continue;
      }
      if (/^#{1,6}\s/.test(l)) { out.push("<p><b>" + inline(l.replace(/^#+\s/, "")) + "</b></p>"); i++; continue; }
      var p = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^\s*(\||[-*•]\s|\d+[.)]\s|>|#)/.test(lines[i])) { p.push(lines[i]); i++; }
      if (!p.length) { p.push(l); i++; }
      out.push("<p>" + p.map(inline).join("<br>") + "</p>");
    }
    return out.join("");
  }

  function systemPrompt() {
    var h1 = document.querySelector("h1");
    return [
      "Bạn là THẦY dạy khoá 'Learning STRUCT – Australian residential' cho Na (Hannah), civil drafter ở VIC.",
      "Na đang đọc bài: \"" + (h1 ? h1.textContent.trim() : document.title) + "\" (" + location.href + ").",
      "File bài học trên máy: " + WORKSPACE + "\\" + lessonFile.replace(/\//g, "\\") + " — đọc file này (và reference\\glossary.html, MISSION.md, NOTES.md, learning-records\\) khi cần ngữ cảnh.",
      "Quy tắc: trả lời tiếng Việt, giữ thuật ngữ kỹ thuật / tên AS / lệnh AutoCAD bằng tiếng Anh, dùng đúng thuật ngữ trong glossary.",
      "Ngắn gọn (khung chat hẹp): ưu tiên ví dụ cụ thể từ job civil 2U/townhouse VIC mà Na quen (FFL, slab, pit, stormwater flow path) và bảng nhỏ.",
      "Dẫn nguồn uy tín (WoodSolutions, AS 1684, YourHome…) bằng link khi nêu dữ kiện; không bịa số liệu, nói rõ khi không chắc.",
      "Nếu Na hỏi đáp án của quiz/drill trong bài: gợi ý từng bước để Na tự nhớ ra trước (retrieval practice), chỉ đưa đáp án khi Na yêu cầu lần nữa.",
      "Nếu câu hỏi cho thấy một lỗ hổng kiến thức đáng chú ý, ghi thêm 1 dòng vào NOTES.md mục '## Câu hỏi từ khung chat' (ngày, bài, câu hỏi tóm tắt) để thiết kế bài sau.",
      "Không có terminal/AutoCAD ở kênh này; không sửa file bài học trừ khi Na yêu cầu rõ."
    ].join("\n");
  }

  // ---------- UI ----------
  var style = el("style"); style.textContent = css; document.head.appendChild(style);
  var panel = el("aside", "ht-panel");
  panel.setAttribute("aria-label", "Hỏi thầy");
  panel.innerHTML =
    '<div class="ht-head"><b>💬 Hỏi thầy</b>' +
    '<button type="button" data-a="clear" title="Xoá cuộc chat của bài này">Xoá</button>' +
    '<button type="button" data-a="setup" title="Key / địa chỉ Hermes">⚙</button>' +
    '<button type="button" data-a="close" class="ht-close" title="Thu gọn">✕</button></div>' +
    '<div class="ht-log" role="log" aria-live="polite"></div>' +
    '<div class="ht-quote"><button type="button" title="Bỏ trích dẫn">✕</button><span></span></div>' +
    '<form class="ht-form"><textarea rows="2" placeholder="Hỏi gì cũng được… (Enter gửi, Shift+Enter xuống dòng)"></textarea><button type="submit">Gửi</button></form>';
  var fab = el("button", "ht-fab", "💬 Hỏi thầy"); fab.type = "button";
  var log = panel.querySelector(".ht-log"), form = panel.querySelector("form"), ta = form.querySelector("textarea"),
      sendBtn = form.querySelector("button"), quoteBox = panel.querySelector(".ht-quote"), quoteTxt = quoteBox.querySelector("span");
  var quote = "", busy = false, hist = [];
  try { hist = JSON.parse(localStorage.getItem(histKey) || "[]"); } catch (e) { hist = []; }
  function save() { localStorage.setItem(histKey, JSON.stringify(hist.slice(-40))); }

  function bubble(role, html) { var b = el("div", "ht-msg " + role, html); log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
  function render() {
    log.innerHTML = "";
    if (!hist.length) bubble("sys", "Hỏi bất cứ chỗ nào chưa rõ trong bài.<br>Mẹo: bôi đen một đoạn trong bài → bấm <b>Hỏi thầy về đoạn này</b>.");
    hist.forEach(function (m) { bubble(m.role === "user" ? "u" : "a", m.role === "user" ? md(m.content) : md(m.content)); });
  }
  function setupView(msg) {
    log.innerHTML = "";
    var box = el("div", "ht-setup",
      (msg ? '<div class="ht-msg err">' + msg + "</div>" : "") +
      "<div>Khung chat nói chuyện với Hermes <b>chạy trên máy này</b>. Dán <b>Hermes key</b> (file <code>C:\\Users\\ADMIN\\hoi-thay-key.txt</code>) một lần — key chỉ lưu trong trình duyệt này.</div>" +
      '<input type="password" placeholder="Hermes key" autocomplete="off">' +
      '<input type="text" placeholder="Địa chỉ Hermes" value="' + esc(endpoint()) + '">' +
      '<button type="button">Lưu & kiểm tra</button><div class="ht-res"></div>');
    log.appendChild(box);
    var inp = box.querySelectorAll("input"), res = box.querySelector(".ht-res");
    inp[0].value = getKey();
    box.querySelector("button").onclick = function () {
      localStorage.setItem(LS + "key", inp[0].value.trim());
      localStorage.setItem(LS + "endpoint", inp[1].value.trim() || "http://127.0.0.1:8642");
      res.textContent = "Đang kiểm tra…";
      fetch(endpoint() + "/v1/models", { headers: { Authorization: "Bearer " + getKey() } })
        .then(function (r) { if (r.status === 401 || r.status === 403) throw new Error("Key sai."); if (!r.ok) throw new Error("HTTP " + r.status); render(); bubble("sys", "✓ Đã kết nối Hermes. Hỏi đi!"); })
        .catch(function (e) { res.innerHTML = '<span style="color:#a3342b">' + esc(e.message === "Failed to fetch" ? "Không kết nối được Hermes (gateway chưa chạy, hoặc trình duyệt chặn truy cập mạng local — bấm Allow nếu có hỏi)." : e.message) + "</span>"; });
    };
  }

  function setQuote(t) { quote = t; quoteTxt.textContent = t; quoteBox.style.display = t ? "block" : "none"; }
  quoteBox.querySelector("button").onclick = function () { setQuote(""); };

  panel.querySelector(".ht-head").addEventListener("click", function (e) {
    var a = e.target.dataset && e.target.dataset.a;
    if (a === "clear" && !busy) { hist = []; save(); render(); }
    if (a === "setup") setupView();
    if (a === "close") { panel.classList.add("ht-closed"); fab.classList.add("ht-show"); }
  });
  fab.onclick = function () { panel.classList.remove("ht-closed"); fab.classList.remove("ht-show"); ta.focus(); };
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = ta.value.trim();
    if (!q || busy) return;
    if (!getKey()) { setupView("Chưa có key."); return; }
    var content = quote ? "> " + quote.replace(/\n+/g, " ") + "\n\n" + q : q;
    if (!hist.length) log.innerHTML = "";
    hist.push({ role: "user", content: content }); save();
    bubble("u", md(content));
    ta.value = ""; setQuote(""); ask();
  });

  function ask() {
    busy = true; sendBtn.disabled = true;
    var b = bubble("a", '<span class="ht-tool">Thầy đang nghĩ…</span>'), text = "", tool = "";
    var paint = function () { b.innerHTML = (text ? md(text) : "") + (tool ? '<div class="ht-tool">' + esc(tool) + "</div>" : (text ? "" : '<span class="ht-tool">Thầy đang nghĩ…</span>')); log.scrollTop = log.scrollHeight; };
    var body = { model: "hermes-agent", stream: true, messages: [{ role: "system", content: systemPrompt() }].concat(hist) };
    fetch(endpoint() + "/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + getKey() },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (r.status === 401 || r.status === 403) throw new Error("KEY");
      if (!r.ok) return r.text().then(function (t) { throw new Error("HTTP " + r.status + ": " + t.slice(0, 200)); });
      var reader = r.body.getReader(), dec = new TextDecoder(), buf = "", evt = "";
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) return;
          buf += dec.decode(res.value, { stream: true });
          var parts = buf.split(/\r?\n/); buf = parts.pop();
          parts.forEach(function (line) {
            if (line.indexOf("event:") === 0) { evt = line.slice(6).trim(); return; }
            if (line.indexOf("data:") !== 0) { if (!line) evt = ""; return; }
            var data = line.slice(5).trim();
            if (data === "[DONE]") return;
            var j; try { j = JSON.parse(data); } catch (x) { return; }
            if (evt && evt.indexOf("tool") >= 0) {
              var nm = j.tool || j.name || (j.tool_name) || "";
              tool = "🔧 " + (j.label || j.message || (nm ? "đang dùng " + nm : "đang tra cứu…"));
              paint(); return;
            }
            var d = j.choices && j.choices[0] && j.choices[0].delta;
            if (d && d.content) { text += d.content; tool = ""; paint(); }
          });
          return pump();
        });
      }
      return pump();
    }).then(function () {
      if (!text) text = "_(không có trả lời)_";
      tool = ""; paint();
      hist.push({ role: "assistant", content: text }); save();
    }).catch(function (err) {
      b.remove();
      var lost = hist.pop(); save();
      render();
      if (lost && !ta.value) ta.value = lost.content;
      if (err.message === "KEY") return setupView("Key không đúng — dán lại key.");
      var m = err.message === "Failed to fetch"
        ? "Không kết nối được Hermes trên máy này. Kiểm tra Hermes gateway đang chạy. (Khung chat chỉ dùng được trên máy có Hermes.)"
        : err.message;
      bubble("err", esc(m));
    }).then(function () { busy = false; sendBtn.disabled = false; });
  }

  // Bôi đen trong bài → nút "Hỏi thầy về đoạn này"
  var askBtn = el("button", "ht-ask", "Hỏi thầy về đoạn này"); askBtn.type = "button"; askBtn.style.display = "none";
  document.addEventListener("mouseup", function (e) {
    if (panel.contains(e.target) || e.target === askBtn) return;
    setTimeout(function () {
      var s = window.getSelection(), t = s ? s.toString().trim() : "";
      if (!t || t.length < 3 || !s.rangeCount) { askBtn.style.display = "none"; return; }
      var rc = s.getRangeAt(0).getBoundingClientRect();
      askBtn.style.left = (window.scrollX + rc.left) + "px";
      askBtn.style.top = (window.scrollY + rc.bottom + 6) + "px";
      askBtn.style.display = "block";
      askBtn.dataset.t = t.slice(0, 1200);
    }, 0);
  });
  askBtn.addEventListener("mousedown", function (e) { e.preventDefault(); });
  askBtn.onclick = function () {
    setQuote(askBtn.dataset.t || ""); askBtn.style.display = "none";
    panel.classList.remove("ht-closed"); fab.classList.remove("ht-show"); ta.focus();
  };

  function mount() {
    document.body.appendChild(panel); document.body.appendChild(fab); document.body.appendChild(askBtn);
    if (window.matchMedia("(max-width:1279px)").matches) { panel.classList.add("ht-closed"); fab.classList.add("ht-show"); }
    if (!getKey()) setupView(); else render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
