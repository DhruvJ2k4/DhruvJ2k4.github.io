(() => {
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function legacyCall() {
    if (location.pathname === "/work/ai-systems/" && location.hash === "#conversation")
      location.replace("/work/conversation-lab/#conversation");
  }
  legacyCall();
  addEventListener("hashchange", legacyCall);
  function reveal(el) {
    if (!reduced.matches)
      el.animate(
        [
          { opacity: 0.4, transform: "translateY(5px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 230, easing: "ease-out" },
      );
  }
  function choices(name, apply) {
    const options = [...document.querySelectorAll("[data-" + name + "]")];
    options.forEach((b) =>
      b.addEventListener("click", () => {
        options.forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
        apply(Number(b.dataset[name]));
      }),
    );
  }
  function draw(parent, type, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", type);
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
    parent.append(el);
    return el;
  }
  function follow(el) {
    if (reduced.matches) return;
    const length = el.getTotalLength();
    el.animate(
      [
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDasharray: length, strokeDashoffset: 0 },
      ],
      { duration: 430, easing: "ease-out" },
    );
  }
  if ($("date")) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const closes = [504, 510, 516, 508, 255];
    const notes = [
      "Only Monday’s price is available. Later filings are outside this snapshot.",
      "The last price is ₹510. A split announced tomorrow cannot change what an analyst knew today.",
      "The company announces a two-for-one split, effective Friday. The shares still trade on the old basis.",
      "A surveillance notice takes effect. A rule that excludes flagged shares would now remove this company.",
      "The split takes effect. Compare ₹255 with the split-adjusted previous close of ₹254, rather than ₹508.",
    ];
    function render() {
      const i = Number($("date").value);
      $("date").setAttribute("aria-valuetext", days[i]);
      $("day").textContent = days[i];
      // Divide the earlier closes by two only once the split takes effect.
      const chart = $("closes");
      chart.replaceChildren();
      const dots = closes.map((v, j) => [34 + j * 183, 108 - ((j === 4 ? v * 2 : v) - 504) * 5]);
      for (const [j, [x, y]] of dots.entries()) {
        draw(chart, "path", {
          d: "M" + x + " 14V132",
          stroke: "#58827a",
          "stroke-dasharray": "2 6",
        });
        const label = draw(chart, "text", {
          x,
          y: j <= i ? y - 16 : 74,
          fill: j <= i ? "#e5fae0" : "#b3cec7",
          "text-anchor": "middle",
          "font-family": "monospace",
          "font-size": 20,
        });
        label.textContent = j > i ? "?" : "₹" + (i === 4 && j !== 4 ? closes[j] / 2 : closes[j]);
      }
      const line = draw(chart, "polyline", {
        points: dots.slice(0, i + 1).join(" "),
        stroke: "#c9ff76",
        "stroke-width": 3,
        fill: "none",
      });
      if (i) follow(line);
      for (const [cx, cy] of dots.slice(0, i + 1))
        draw(chart, "circle", { cx, cy, r: 6, fill: "#c9ff76" });
      $("price").textContent = "₹" + closes[i];
      const quantity = i === 4 ? 2 : 1;
      const holding = quantity * closes[i];
      const change = i ? 100 * (holding / closes[i - 1] - 1) : 0;
      $("quantity").textContent = quantity;
      $("holding").textContent = "₹" + holding;
      $("daily").textContent = i ? (change > 0 ? "+" : "") + change.toFixed(2) + "%" : "N/A";
      $("flag").textContent = i < 3 ? "Clear" : "Flagged";
      $("split").textContent = i < 2 ? "Unknown" : i < 4 ? "Announced" : "Effective";
      $("explain").textContent = notes[i];
      document
        .querySelectorAll(".week span")
        .forEach((el, j) => el.classList.toggle("active", i === j));
      reveal($("explain"));
    }
    $("date").oninput = render;
    render();
  }
  choices("rev", (i) => {
    const r = $("revision");
    r.querySelector("del").hidden = i === 2;
    r.querySelector("ins").hidden = i === 0;
    r.classList.toggle("plain", i !== 1);
    reveal(r);
  });
  if (!window.Labs) return;
  const visible = new Set();
  let previous = performance.now(),
    raf = 0;
  function loop(t) {
    raf = 0;
    if (!visible.size || document.hidden) return;
    const dt = Math.min(0.06, (t - previous) / 1000);
    previous = t;
    for (const lab of visible) lab.tick(dt);
    raf = requestAnimationFrame(loop);
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(loop);
  }
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const lab = Labs.find((l) => l.root === e.target);
      if (e.isIntersecting) {
        visible.add(lab);
        lab.enter?.();
      } else visible.delete(lab);
    }
    wake();
  });
  const resize = new ResizeObserver((entries) => {
    for (const e of entries) Labs.find((l) => l.root === e.target).resize();
    wake();
  });
  document.addEventListener("visibilitychange", wake);
  document.fonts.ready.then(() => {
    for (const lab of Labs) {
      lab.resize();
      observer.observe(lab.root);
      resize.observe(lab.root);
    }
  });
})();
