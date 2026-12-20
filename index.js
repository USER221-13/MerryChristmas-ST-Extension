(() => {
  "use strict";
  const ID = "merry-christmas-tree-extension";
  if (window[ID]?.initialized) return;
  window[ID] = { initialized: true, version: "1.0.1" };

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
  let items = [],
    panel = null,
    tree = null,
    status = null;
  const storageKey = () =>
    "mctree:" +
    location.pathname +
    ":" +
    (document.querySelector("#character_name")?.textContent?.trim() ||
      document.title ||
      "default");
  const save = () => {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(items));
    } catch (_) {}
  };
  const load = () => {
    try {
      const v = JSON.parse(localStorage.getItem(storageKey()) || "[]");
      items = Array.isArray(v) ? v : [];
    } catch (_) {
      items = [];
    }
  };
  const setStatus = (s) => {
    if (status) status.textContent = s;
  };

  function treeSvg() {
    const placed = items
      .map(
        (it, i) =>
          `<text x="${Number(it.x) || 150}" y="${ Number(it.y) || 120 }" text-anchor="middle" dominant-baseline="middle" font-size="${ it.kind === "star" ? 27 : 23 }">${it.emoji}</text>`
      )
      .join("");
    return `<svg viewBox="0 0 300 340" role="img" aria-label="圣诞树"><defs><linearGradient id="mctg101" x1="0" x2="1"><stop stop-color="#245b3b"/><stop offset="1" stop-color="#43875b"/></linearGradient></defs><ellipse cx="150" cy="316" rx="92" ry="12" fill="#d8c7a8" opacity=".45"/><path d="M150 30 L77 145 H111 L48 235 H115 L83 292 H217 L185 235 H252 L189 145 H223 Z" fill="url(#mctg101)" stroke="#17452e" stroke-width="3" stroke-linejoin="round"/><rect x="132" y="286" width="36" height="34" rx="5" fill="#95623d"/><path d="M150 8 L156 22 L171 23 L160 33 L163 48 L150 40 L137 48 L140 33 L129 23 L144 22 Z" fill="#f4c95d" stroke="#d69d35" stroke-width="2"/>${placed}</svg>`;
  }
  function render() {
    if (!tree) return;
    tree.innerHTML = treeSvg();
    const svg = tree.querySelector("svg");
    svg.addEventListener("click", (e) => {
      const r = svg.getBoundingClientRect();
      const x = Math.max(
        48,
        Math.min(252, ((e.clientX - r.left) / r.width) * 300)
      );
      const y = Math.max(
        65,
        Math.min(285, ((e.clientY - r.top) / r.height) * 340)
      );
      const d =
        decorations.find((x) => x[0] === panel.dataset.chosen) ||
        decorations[0];
      items.push({
        kind: d[0],
        emoji: d[1],
        x: Math.round(x),
        y: Math.round(y),
      });
      save();
      render();
      setStatus("装饰已添加！");
    });
  }
  function makePanel() {
    if (panel) return;
    panel = document.createElement("section");
    panel.id = "mct-panel";
    panel.className = "mct-panel";
    panel.dataset.chosen = "star";
    panel.innerHTML = `<header class="mct-head"><div><strong>🎄 圣诞共创树</strong><small>选择装饰，再点击树放置</small></div><button class="mct-close" type="button">×</button></header><div class="mct-tree"></div><div class="mct-tools"></div><div class="mct-actions"><button type="button" data-act="undo">撤销</button><button type="button" data-act="clear">清空</button><button type="button" data-act="export">导出 SVG</button></div><p class="mct-status">选择装饰，点击树上的位置即可放置</p>`;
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
      const a = e.target.dataset.act;
      if (!a) return;
      if (a === "undo") items.pop();
      if (a === "clear" && confirm("确定清空这棵圣诞树吗？")) items = [];
      if (a === "export") {
        const blob = new Blob([treeSvg()], {
          type: "image/svg+xml;charset=utf-8",
        });
        const u = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = u;
        link.download = "my-christmas-tree.svg";
        link.click();
        setTimeout(() => URL.revokeObjectURL(u), 1000);
      }
      save();
      render();
    });
    load();
    render();
  }
  function ensureLauncher() {
    if (!document.body) return false;
    let launch = document.getElementById("mct-launch");
    if (launch) return true;
    launch = document.createElement("button");
    launch.id = "mct-launch";
    launch.className = "mct-launch";
    launch.type = "button";
    launch.textContent = "🎄";
    launch.setAttribute("aria-label", "打开圣诞共创树");
    launch.title = "打开圣诞共创树";
    launch.addEventListener("click", () => {
      makePanel();
      load();
      render();
      panel.classList.toggle("open");
    });
    document.body.appendChild(launch);
    return true;
  }
  function boot() {
    if (!ensureLauncher()) return;
    // Re-check in case the host replaces the page body during startup/navigation.
    if (!window[ID].observer && document.documentElement) {
      window[ID].observer = new MutationObserver(() => {
        if (!document.getElementById("mct-launch")) ensureLauncher();
      });
      window[ID].observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  boot();
  // A few mobile forks build their UI after the extension script is evaluated.
  [300, 1000, 2500].forEach((ms) => setTimeout(boot, ms));
})();
