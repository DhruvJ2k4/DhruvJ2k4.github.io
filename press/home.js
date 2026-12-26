function init() {
  // Register the type once. The aperture moves, the characters stay put.
  const art = qs(".art"),
    hand = qs(".handset");
  qs(".print div").textContent = (reviewCode + " ").repeat(13);
  const rays = repeat(125, (i) => {
    const a = i * 0.026 - 2.5,
      r =
        255 +
        (15 + Math.sin(i * 0.32) * 13 + Math.cos(i * 0.77) * 13) * (0.4 + Math.sin(i * 0.068) ** 2);
    const dot = (r) => [340 + Math.cos(a) * r, 354 + Math.sin(a) * r];
    return "M" + dot(r) + "L" + dot(248);
  });
  $("signals").innerHTML =
    '<path d="' + rays + '" stroke="#241759" stroke-width="1.2" opacity=".63"/>';
  // Read position once per hover. No easing or delayed layout reads on pointermove.
  const aperture = qs(".print");
  let bounds;
  const reset = () => {
    bounds = null;
    art.classList.remove("scan");
  };
  hand.onpointermove = (e) => {
    if (e.pointerType === "touch" || media.matches) return;
    bounds ??= hand.getBoundingClientRect();
    aperture.style.clipPath =
      "circle(16% at " + (e.clientX - bounds.left) + "px " + (e.clientY - bounds.top) + "px)";
    art.classList.add("scan");
  };
  hand.onpointerleave = hand.onpointercancel = reset;
  addEventListener("resize", reset);
  addEventListener("scroll", reset, { passive: true });
  const copy = [
    ["question", "essay", "after"].map((id) => $(id).textContent),
    [
      "What changed on Monday?",
      "I ask people to walk me through the last time they used what I built. A pause, a workaround or an extra check tells me where to look next.",
      "Then I put a number next to that feedback. How much time did we save? How often did someone still have to step in? Did they come back the following week?",
    ],
    [
      "Keep the curve steep.",
      "I want to keep taking on problems that make me a beginner again. Lately that’s meant moving between how a model works and how a team actually uses it.",
      "I’m drawn to forward-deployed work because I get to learn both sides in the same room. I want to stay close enough to see the result and try again.",
    ],
  ];
  document.querySelectorAll(".topics button").forEach(
    (b, i) =>
      (b.onclick = () => {
        pick(".topics button", i);
        $("sheetNo").textContent = "0" + (i + 1) + " / 03";
        ["question", "essay", "after"].forEach((id, k) => ($(id).textContent = copy[i][k]));
        reveal(qs(".note article"));
      }),
  );
}
function guitar() {
  // The original Field + Demos canvas, taking its pixels from pitch.ts.
  const sound = $("sound");
  sound.onclick = () => {
    const muted = sound.textContent === "Sound on";
    sound.textContent = muted ? "Sound off" : "Sound on";
    Demos.mute(muted);
  };
  let raf = 0,
    last = 0,
    visible = false,
    dirty = true,
    until = 0;
  function draw(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (dirty) {
      Opener.resize();
      dirty = false;
    }
    Opener.tick(Math.min(0.05, (t - last) / 1000));
    last = t;
    if (!media.matches && t < until) wake();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  const root = $("open");
  const announce = qs(".say");
  announce.setAttribute("aria-live", "polite");
  let fret = 0;
  const strings = document.querySelectorAll(".controls button");
  const prompt = qs("#who span"),
    hint = prompt.textContent;
  const focus = () => {
    prompt.textContent =
      "Fret " + fret + " · Left and right select a fret. Press a string key to play.";
    Opener.resize();
    wake();
  };
  strings.forEach((b, j) => {
    const playOpen = b.onclick;
    const name = b.getAttribute("aria-label");
    b.addEventListener("focus", () => {
      if (b.matches(":focus-visible")) focus();
    });
    b.addEventListener("blur", (e) => {
      if (!e.relatedTarget?.closest(".controls")) {
        fret = 0;
        prompt.textContent = hint;
        Opener.resize();
        wake();
      }
    });
    b.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      fret =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? 12
            : Math.min(12, Math.max(0, fret + (e.key === "ArrowRight" ? 1 : -1)));
      focus();
      b.setAttribute("aria-label", name + ", fret " + fret);
    };
    b.onblur = () => b.setAttribute("aria-label", name);
    b.onclick = (e) => {
      if (e.detail || !fret) return playOpen();
      const x = 0.055 + (0.945 * (1 - 2 ** (-(fret - 0.5) / 12))) / (1 - 2 ** (-12.6 / 12));
      const y = 0.09 + (0.82 * (5.5 - j)) / 6;
      const demo = Demos.list[0].demo;
      demo.pointer("down", x, y);
      demo.pointer("up", x, y);
      wake();
    };
  });
  // A still neck costs no frames. Draw a first frame on approach and animate
  // after landing or playing, instead of rasterizing code throughout a swipe.
  const play = () => {
    until = performance.now() + 2700;
    wake();
  };
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (entry.intersectionRatio >= 0.95) play();
      else {
        until = 0;
        wake();
      }
    },
    { threshold: [0, 0.95] },
  ).observe(root);
  const resize = () => {
    dirty = true;
    wake();
  };
  new ResizeObserver(resize).observe(root);
  document.addEventListener("visibilitychange", wake);
  media.addEventListener("change", wake);
  for (const type of ["click", "pointerdown", "keydown"]) root.addEventListener(type, play);
  for (const type of ["pointermove", "pointerleave"]) root.addEventListener(type, wake);
  document.fonts.ready.then(resize);
}
function stock() {
  function engrave() {
    const svg = $("etch");
    const curve = (cx, cy, rx, ry, n, freq, delta, rotation = 0) => {
      let d = "";
      for (let j = 0; j <= n; j++) {
        const a = (j * 2 * Math.PI) / n,
          r = 1 + delta * Math.sin(a * freq + rotation);
        d +=
          (j ? "L" : "M") +
          (cx + rx * Math.cos(a) * r).toFixed(1) +
          " " +
          (cy + ry * Math.sin(a) * r).toFixed(1);
      }
      return '<path d="' + d + 'Z"/>';
    };
    let cuts = repeat(14, (j) =>
      curve(260, 160, 109 + j * 2.8, 82 + j * 1.55, 510, 26, 0.105, j * 0.32),
    );
    for (const x of [78, 442])
      cuts += repeat(11, (j) => curve(x, 160, 25 + j * 2, 25 + j * 2, 280, 12, 0.18, j * 0.35));
    const borders = repeat(
      8,
      (j) =>
        '<rect x="' +
        (8 + j * 1.65) +
        '" y="' +
        (8 + j * 1.65) +
        '" width="' +
        (504 - j * 3.3) +
        '" height="' +
        (304 - j * 3.3) +
        '"/>',
    );
    svg.innerHTML =
      '<g fill="none" stroke="#ac500a" stroke-width=".61">' +
      cuts +
      borders +
      "</g>" +
      repeat(
        4,
        (i) =>
          '<text x="' +
          (i % 2 ? 460 : 32) +
          '" y="' +
          (i > 1 ? 240 : 70) +
          '" fill="#9f4a08" font-family="serif" font-size="22">✳</text>',
      );
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      engrave();
    },
    { rootMargin: "70% 0px" },
  );
  observer.observe($("market"));
  const seq = [
    [
      1,
      "15 Jan 2024 · Starting close",
      "Start with one share worth ₹100. Change the date to divide that same ₹100 into smaller pieces.",
      "1 × 1",
    ],
    [
      5,
      "01 Jun 2024 · Five-for-one split",
      "One share splits into five. Each piece represents ₹20 of the original ₹100.",
      "1 × 5",
    ],
    [
      5,
      "01 Sep 2024 · ₹5 dividend",
      "A cash dividend changes no share counts. This view adjusts only for splits and bonuses.",
      "5 × 1",
    ],
    [
      10,
      "01 Feb 2025 · One-for-one bonus",
      "One extra share for every share held. Your five pieces become ten, each representing ₹10.",
      "5 × 2",
    ],
    [
      30,
      "01 Aug 2025 · Two actions on one day",
      "A bonus turns 10 shares into 15. A split turns 15 into 30. Each now represents about ₹3.33.",
      "10 × 3",
    ],
  ];
  let step = 0;
  function show(i) {
    const old = seq[step][0];
    step = i;
    const [n, name, story, math] = seq[i];
    pick("#actions button", step);
    $("units").textContent = String(n).padStart(2, "0");
    $("unitLabel").textContent = n === 1 ? "SHARE" : "SHARES";
    $("price").textContent = n + " × ₹" + (n === 30 ? "3⅓" : 100 / n) + " = ₹100";
    $("factor").textContent = math;
    $("event").textContent = name;
    $("story").textContent = story;
    $("advance").textContent = step === 4 ? "↶ Start again" : "Next event →";
    const stack = qs(".slips");
    stack.innerHTML = repeat(n - 1, () => "<i></i>");
    [...stack.children].forEach((card, k) => {
      const state =
        "rotate(" +
        (n - k - 1) * 0.49 +
        "deg) translate(" +
        (n - k) * 0.18 +
        "%,-" +
        (n - k) * 0.18 +
        "%)";
      card.style.transform = state;
      if (old !== n)
        motion(card, [{ transform: "rotate(0deg)" }, { transform: state }], 300, (n - k) * 8);
    });
    if (old !== n) {
      motion(
        $("price"),
        [
          { transform: "translateY(10px)", opacity: 0.2 },
          { transform: "none", opacity: 1 },
        ],
        180,
        250,
      );
      motion($("units"), [{ transform: "scale(.7)" }, { transform: "scale(1)" }], 260);
    }
    reveal($("story"));
  }
  document.querySelectorAll("#actions button").forEach((b, i) => (b.onclick = () => show(i)));
  $("advance").onclick = () => show((step + 1) % 5);
  show(0);
}
init();
guitar();
stock();
