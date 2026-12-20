(() => {
  "use strict";
  const ID = "merry-christmas-tree-extension";
  if (window[ID]) return;
  window[ID] = true;

  const decorations = [
    ["star", "⭐", "星星"],
    ["red", "🔴", "红球"],
    ["gold", "🟡", "金球"],
    ["blue", "🔵", "蓝球"],
    ["bell", "🔔", "铃铛"],
    ["bow", "🎀", "蝴蝶结"],
    ["candy", "🍬", "糖果"],
    ["gift", "🎁", "礼物"],
    ["snow", "❄️", "雪花"],
    ["light", "✨", "闪光"],
  ];
  let items = [];
  let panel, tree, status;
  const key = () =>
    "mctree:" +
    (location.pathname || "st") +
    ":" +
    (document.querySelector("#character_name")?.textContent?.trim() ||
      document.title ||
      "default");
  const save = () => {
    try {
      localStorage.setItem(key(), JSON.stringify(items));
    } catch (_) {}
  };
  const load = () => {
    try {
      items = JSON.parse(localStorage.getItem(key()) || "[]");
      if (!Array.isArray(items)) items = [];
    } catch (_) {
      items = [];
    }
  };

  function svgTree() {
    const placed = items
      .map((it, i) => {
        const x = Number(it.x) || 150,
          y = Number(it.y) || 120;
        return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="${ it.kind === "star" ? 27 : 23 }" data-index="${i}">${it.emoji}</text>`;
      })
      .join("");
    return `<svg viewBox="0 0 300 340" role="img" aria-label="圣诞树"><defs><linearGradient id="mctg" x1="0" x2="1"><stop stop-color="#245b3b"/><stop offset="1" stop-color="#43875b"/></linearGradient><filter id="mctshadow"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".2"/></filter></defs><ellipse cx="150" cy="316" rx="92" ry="12" fill="#d8c7a8" opacity=".45"/><path d="M150 30 L77 145 H111 L48 235 H115 L83 292 H217 L185 235 H252 L189 145 H223 Z" fill="url(#mctg)" stroke="#17452e" stroke-width="3" stroke-linejoin="round" filter="url(#mctshadow)"/><rect x="132" y="286" width="36" height="34" rx="5" fill="#95623d"/><path d="M150 8 L156 22 L171 23 L160 33 L163 48 L150 40 L137 48 L140 33 L129 23 L144 22 Z" fill="#f4c95d" stroke="#d69d35" stroke-width="2"/>${placed}</svg>`;
  }
  function render() {
    if (!tree) return;
    tree.innerHTML = svgTree();
    const svg = tree.querySelector("svg");
    svg.addEventListener("click", (e) => {
      const rect = svg.getBoundingClientRect();
      const x = Math.max(
        48,
        Math.min(252, ((e.clientX - rect.left) / rect.width) * 300)
      );
      const y = Math.max(
        65,
        Math.min(285, ((e.clientY - rect.top) / rect.height) * 340)
      );
      const chosen =
        decorations.find((d) => d[0] === panel.dataset.chosen) ||
        decorations[0];
      items.push({
        kind: chosen[0],
        emoji: chosen[1],
        x: Math.round(x),
        y: Math.round(y),
      });
      save();
      render();
      setStatus("装饰已添加！");
    });
  }
  function setStatus(s) {
    if (status) status.textContent = s;
  }
  function makePanel() {
    panel = document.createElement("section");
    panel.id = "mct-panel";
    panel.className = "mct-panel";
    panel.dataset.chosen = "star";
    panel.innerHTML = `<header class="mct-head"><div><strong>🎄 圣诞共创树</strong><small>点选装饰，再点树放置</small></div><button class="mct-close" aria-label="关闭">×</button></header><div class="mct-tree"></div><div class="mct-tools"></div><div class="mct-actions"><button data-act="undo">撤销</button><button data-act="clear">清空</button><button data-act="export">导出 SVG</button></div><p class="mct-status" aria-live="polite">选择装饰，点树上的位置即可放置</p><details class="mct-ai"><summary>AI 共创指令</summary><p>让角色在回复中输出类似 <code>[TREE_ACTION:{"item":"star"}]</code> 的指令，即可尝试自动添加装饰。</p></details>`;
    document.body.appendChild(panel);
    tree = panel.querySelector(".mct-tree");
    status = panel.querySelector(".mct-status");
    const tools = panel.querySelector(".mct-tools");
    decorations.forEach((d) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = d[1] + " " + d[2];
      b.addEventListener("click", () => {
        panel.dataset.chosen = d[0];
        tools
          .querySelectorAll("button")
          .forEach((x) => x.classList.toggle("selected", x === b));
      });
      tools.appendChild(b);
    });
    tools.firstChild?.classList.add("selected");
    panel
      .querySelector(".mct-close")
      .addEventListener("click", () => panel.classList.remove("open"));
    panel.querySelector(".mct-actions").addEventListener("click", (e) => {
      const act = e.target.dataset.act;
      if (!act) return;
      if (act === "undo") items.pop();
      if (act === "clear" && confirm("确定清空这棵圣诞树吗？")) items = [];
      if (act === "export") {
        const blob = new Blob([svgTree()], {
          type: "image/svg+xml;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "my-christmas-tree.svg";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      save();
      render();
    });
    load();
    render();
  }
  function addFromAI(raw) {
    try {
      const obj = JSON.parse(raw);
      const d = decorations.find((x) => x[0] === obj.item || x[2] === obj.item);
      if (!d) return;
      const n = items.length,
        angle = n * 2.399,
        radius = 35 + (n % 4) * 17;
      items.push({
        kind: d[0],
        emoji: d[1],
        x: Math.round(150 + Math.cos(angle) * radius),
        y: Math.round(155 + Math.sin(angle) * radius),
      });
      save();
      render();
      setStatus("AI 帮你添加了：" + d[2]);
    } catch (_) {}
  }
  function watchChat() {
    const root =
      document.querySelector("#chat") || document.querySelector("#chat_holder");
    if (!root || root.dataset.mctWatching) return;
    root.dataset.mctWatching = "1";
    const scan = (node) => {
      if (!node) return;
      const text = node.nodeType === 3 ? node.textContent : node.textContent;
      if (!text) return;
      const re = /\[TREE_ACTION:(\{[^\]]+\})\]/g;
      let m;
      while ((m = re.exec(text))) addFromAI(m[1]);
    };
    new MutationObserver((records) =>
      records.forEach((r) => r.addedNodes.forEach(scan))
    ).observe(root, { childList: true, subtree: true });
  }
  function init() {
    if (!document.body || document.getElementById("mct-launch")) return;
    const launch = document.createElement("button");
    launch.id = "mct-launch";
    launch.className = "mct-launch";
    launch.type = "button";
    launch.textContent = "🎄";
    launch.title = "打开圣诞共创树";
    launch.addEventListener("click", () => {
      if (!panel) makePanel();
      panel.classList.toggle("open");
      load();
      render();
    });
    document.body.appendChild(launch);
    watchChat();
    new MutationObserver(watchChat).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
