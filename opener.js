// The opening: one sentence, five projects side by side, each one playable.
// Swipe, use the arrow keys, press 1 to 5, or press a verb in the sentence.
(() => {
  const { list, clamp, still } = Demos;
  const root = document.getElementById("open");
  const reel = document.getElementById("reel");
  const who = document.getElementById("who");
  const field = new Field(document.getElementById("field"));
  const el = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };

  /* ---------- the five panels ---------- */
  const pages = list.map((p) => ({ id: p.id, p }));
  for (const page of pages) {
    const { id, p } = page;
    const panel = (page.panel = el("section", { className: "panel", id }));
    panel.setAttribute("aria-label", p.name);
    panel.style.setProperty("--bg", WORLDS[id][0]);
    panel.style.setProperty("--fg", WORLDS[id][2]);

    page.stage = el("div", { className: "stage" });
    page.stage.setAttribute("role", "img");
    page.stage.setAttribute("aria-label", p.demo.hint);
    panel.append(page.stage);
    if (id === "prompts") panel.append((page.prompt = el("p", { className: "prompt" })));
    panel.append(el("h2", { className: "clear", textContent: p.name }));

    const about = el("p", { className: "about" }, el("span", { className: "clear", textContent: `${p.line} ${p.code ? "" : p.demo.note} ` }));
    if (p.code) about.append(el("a", { className: "clear", href: p.code, target: "_blank", rel: "noopener", textContent: "See the code" }));
    page.say = el("p", { className: "say" }, el("span", { className: "clear" }));

    const c = p.demo.controls[0];
    const set = el("fieldset", { className: "controls clear" }, el("legend", { className: "sr", textContent: c.label }));
    if (c.type === "range") {
      const r = el("input", { type: "range", min: c.min, max: c.max, step: 1, value: c.get() });
      r.setAttribute("aria-label", c.label);
      r.oninput = () => (c.set(+r.value), r.setAttribute("aria-valuetext", p.demo.say()));
      set.append(r);
      page.refresh = () => { if (+r.value !== c.get()) r.value = c.get(); };
    } else {
      const keys = c.items.map((it) => {
        const b = el("button", { type: "button", textContent: it.text });
        b.setAttribute("aria-label", it.name);
        b.onclick = () => it.press();
        set.append(b);
        return [b, it];
      });
      page.refresh = () => keys.forEach(([b, it]) => {
        if (!it.get) return;
        const on = String(it.get());
        if (b.getAttribute("aria-pressed") !== on) b.setAttribute("aria-pressed", on);
      });
    }
    panel.append(about, el("div", { className: "play" }, page.say, set));
    reel.append(panel);
  }

  /* ---------- getting around ---------- */
  const W = () => reel.clientWidth || 1;
  function go(i, now) {
    reel.scrollTo({ left: clamp(i, 0, pages.length - 1) * W(), behavior: now || still ? "instant" : "smooth" });
  }
  const verbs = [...who.querySelectorAll("a")];
  verbs.forEach((a, i) => (a.onclick = (e) => (e.preventDefault(), go(i))));
  document.querySelectorAll("[data-open]").forEach((a) => (a.onclick = (e) => {
    e.preventDefault();
    go(pages.findIndex((p) => p.id === a.dataset.open), true);
    root.scrollIntoView({ behavior: still ? "instant" : "smooth" });
  }));
  let inView = true;
  new IntersectionObserver(([e]) => (inView = e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] }).observe(root);
  addEventListener("keydown", (e) => {
    if (!inView || e.metaKey || e.ctrlKey || e.altKey || e.target.type === "range") return;
    const i = Math.round(reel.scrollLeft / W());
    if (e.key === "ArrowRight") go(i + 1);
    else if (e.key === "ArrowLeft") go(i - 1);
    else if (/^[1-5]$/.test(e.key)) go(+e.key - 1);
    else return;
    e.preventDefault();
  });

  /* ---------- where the words are, so the code flows round them ---------- */
  let clear = [], wide = [];
  function measure() {
    const o = root.getBoundingClientRect(), base = reel.scrollLeft;
    const grab = (from, dx) => [...from.querySelectorAll(".clear")].flatMap((e) =>
      [...(e.matches("fieldset, button") ? [e.getBoundingClientRect()] : e.getClientRects())].map((r) => [r.left - o.left + dx - 9, r.top - o.top - 3, r.right - o.left + dx + 9, r.bottom - o.top + 3]));
    clear = pages.map(({ panel }, i) => grab(panel, base - i * W()));
    wide = grab(root.querySelector(".who"), 0);
    for (const page of pages) {
      const r = page.stage.getBoundingClientRect();
      page.box = { y: r.top - o.top, h: r.height };
    }
  }

  /* ---------- drawing ---------- */
  let clock = 0, mouse = null;
  // where the big answer stands: x, y, size, side
  const BIG = {
    guitar: (h) => (h < 320 ? [0.95, 0.87, 0.98, "right"] : [0.95, 0.76, 0.62, "right"]),
    signs: () => [0.82, 0.78, 0.8, "center"],
    trades: () => [0.035, 0.27, 0.3, "left"],
  };
  function scene({ id, p, box }) {
    if (id === "prompts") return field.draw(id, null);
    const w = field.w, h = box.h;
    field.draw(id, (g) => {
      g.save();
      p.demo.draw(g, w, h, id === "graph" ? 0 : clock);
      g.restore();
      const big = p.demo.big();
      if (!big) return;
      const [x, y, size, side] = BIG[id](h);
      const k = Math.min(h * size, w * (id === "trades" ? 0.13 : 0.42));
      g.font = `800 ${k}px "Mona Sans"`;
      const room = g.measureText(big).width / 2;
      stamp(g, big, side === "center" ? Math.min(w * x, w * 0.96 - room) : w * x, id === "signs" ? h * 0.5 + k * 0.36 : Math.max(k * 0.8, h * y), k, side);
    }, { top: box.y });
  }
  function paint() {
    const at = clamp(reel.scrollLeft / W(), 0, pages.length - 1);
    const a = Math.floor(at + 0.001), f = at - a < 0.002 ? 0 : at - a, b = Math.min(pages.length - 1, a + 1);
    scene(pages[a]);
    if (f > 0) scene(pages[b]);
    field.clear();
    field.cut(wide);
    field.cut(clear[a], -f * W());
    if (f > 0) field.cut(clear[b], (1 - f) * W());
    field.show(pages[a].id, pages[b].id, f, still ? null : mouse);
  }

  /* ---------- playing with a picture ---------- */
  for (const { p, stage } of pages) {
    const send = (kind) => (e) => {
      const r = stage.getBoundingClientRect();
      // a finger that moves is scrolling the page, so only a mouse can drag here
      if (kind === "down" && e.pointerType === "mouse") stage.setPointerCapture?.(e.pointerId);
      p.demo.pointer(kind, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      if (kind === "down" && e.pointerType !== "mouse") p.demo.pointer("up", 0, 0);
    };
    stage.addEventListener("pointerdown", send("down"));
    stage.addEventListener("pointermove", (e) => e.pointerType === "mouse" && send("move")(e));
    stage.addEventListener("pointerup", send("up"));
    stage.addEventListener("pointercancel", send("up"));
  }
  root.addEventListener("pointermove", (e) => {
    const o = root.getBoundingClientRect();
    mouse = e.pointerType === "mouse" ? [e.clientX - o.left, e.clientY - o.top] : null;
  });
  root.addEventListener("pointerleave", () => (mouse = null));

  /* ---------- words that change ---------- */
  let version = 0;
  function names(page) {
    const { box, panel, p } = page;
    const tags = p.demo.labels(0), key = tags.map((t) => t.text).join() + field.w + box.h;
    if (key === page.key) return;
    page.key = key;
    page.tags?.forEach((t) => t.remove());
    const taken = [], w = field.w, off = Math.min(w, box.h * 1.6) / 15;
    page.tags = tags.reverse().flatMap(({ text, at }) => {
      const x = at[0] * w, y = box.y + at[1] * box.h;
      if (taken.some((t) => Math.abs(t - y) < 26)) return [];
      taken.push(y);
      const t = el("span", { className: "tag clear", textContent: text });
      panel.append(t);
      const left = x + off + t.offsetWidth + 12 > w;
      t.style.transform = `translate(${left ? x - off - t.offsetWidth : x + off}px, ${y - t.offsetHeight / 2}px)`;
      return [t];
    });
    measure();
  }
  function step(page) {
    const said = page.p.demo.say(), span = page.say.firstChild;
    if (span.textContent !== said) (span.textContent = said), measure();
    page.refresh();
    if (page.id === "graph" && page.box) names(page);
    if (page.prompt && version !== page.p.demo.version()) {
      version = page.p.demo.version();
      page.prompt.replaceChildren(...page.p.demo.words().map(({ t, s }) => el(s === "add" ? "ins" : s === "del" ? "del" : "span", { textContent: t, className: `clear ${s}` })));
      measure();
    }
  }

  let here = -1;
  window.Opener = {
    root,
    resize() {
      const i = here;
      field.size(root.clientWidth, root.clientHeight, root.clientWidth > 820 ? 6.5 : 5);
      if (i >= 0) go(i, true);
      measure();
      pages.forEach(step);
      measure();
    },
    tick(dt) {
      clock += dt;
      const i = clamp(Math.round(reel.scrollLeft / W()), 0, pages.length - 1);
      if (i !== here) {
        here = i;
        root.style.setProperty("--bg", WORLDS[pages[i].id][0]);
        root.style.setProperty("--fg", WORLDS[pages[i].id][2]);
        verbs.forEach((a, k) => (k === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        pages.forEach(({ panel }, k) => (panel.inert = k !== i));
        measure();
      }
      pages[i].p.demo.tick(dt);
      step(pages[i]);
      paint();
    },
  };
})();
