function init() {
  // Register the type once. The aperture moves, the characters stay put.
  const art = qs(".art"),
    hand = qs(".handset");
  qs(".print div").textContent = (reviewCode + " ").repeat(13);
  $("signals").innerHTML = repeat(125, (i) => {
    const a = i * 0.026 - 2.5,
      r =
        255 +
        (15 + Math.sin(i * 0.32) * 13 + Math.cos(i * 0.77) * 13) *
          (0.4 + Math.sin(i * 0.068) ** 2);
    const dot = (r) => [340 + Math.cos(a) * r, 354 + Math.sin(a) * r];
    return (
      '<path d="M' +
      dot(r) +
      "L" +
      dot(248) +
      '" stroke="#241759" stroke-width="1.2" opacity=".63"/>'
    );
  });
  let frame;
  hand.onpointermove = (e) => {
    if (
      media.matches ||
      e.pointerType === "touch" ||
      art.classList.contains("pinned")
    )
      return;
    const { clientX: x, clientY: y } = e;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const b = hand.getBoundingClientRect();
      art.style.setProperty("--x", x - b.left + "px");
      art.style.setProperty("--y", y - b.top + "px");
      art.classList.add("scan");
    });
  };
  hand.onpointerleave = hand.onpointercancel = () => {
    cancelAnimationFrame(frame);
    art.classList.remove("scan");
  };
  $("inspect").onclick = (e) => {
    const active = art.classList.toggle("pinned");
    art.classList.remove("scan");
    e.currentTarget.setAttribute("aria-pressed", String(active));
    e.currentTarget.textContent = active
      ? "[ × ]  Hide code"
      : "[ </> ]  Inspect handset";
  };
  const note = qs(".note article");
  const texts = [
    [
      $("question").textContent,
      $("essay").textContent,
      $("after").textContent,
      "#calls",
      "Put the agent to the test ↘",
    ],
    [
      "I kept both readings.",
      "When I smoothed my guitar tuner, its needle moved less. But did that mean people would tune faster?",
      "I measured 112 sustained notes. The median spread fell from 7.9 to 5.1 cents. Median error rose from 1.2 to 2.0. I’d like to put both versions in a beginner’s hands and time the next tune-up.",
      "https://github.com/DhruvJ2k4/ElectricGuitar101/blob/main/docs/audio/w1-tuner-steadiness.json",
      "See what I measured ↗",
    ],
    [
      "Sit with the team.",
      "I’m drawn to product and forward-deployed engineering because I want to see where a tool fits in someone’s day.",
      "Give me a decision someone has to check a hundred times. I want to watch them do it once, build the smallest useful test and put it back in their hands.",
      "#contact",
      "Talk to me ↘",
    ],
  ];
  document.querySelectorAll(".topics button").forEach(
    (b, i) =>
      (b.onclick = () => {
        pick(".topics button", i);
        $("sheetNo").textContent = "0" + (i + 1) + " / 03";
        ["question", "essay", "after"].forEach(
          (id, n) => ($(id).textContent = texts[i][n]),
        );
        $("follow").href = texts[i][3];
        $("follow").textContent = texts[i][4];
        reveal(note);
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
    visible = false;
  function draw(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    Opener.tick(Math.min(0.05, (t - last) / 1000));
    last = t;
    if (!media.matches) wake();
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
      "Fret " +
      fret +
      " · Left and right select a fret. Press a string key to play.";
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
            : Math.min(
                12,
                Math.max(0, fret + (e.key === "ArrowRight" ? 1 : -1)),
              );
      focus();
      b.setAttribute("aria-label", name + ", fret " + fret);
    };
    b.onblur = () => b.setAttribute("aria-label", name);
    b.onclick = (e) => {
      if (e.detail || !fret) return playOpen();
      const x =
        0.055 +
        (0.945 * (1 - 2 ** (-(fret - 0.5) / 12))) / (1 - 2 ** (-12.6 / 12));
      const y = 0.09 + (0.82 * (5.5 - j)) / 6;
      const demo = Demos.list[0].demo;
      demo.pointer("down", x, y);
      demo.pointer("up", x, y);
      wake();
    };
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(root);
  new ResizeObserver(() => {
    Opener.resize();
    wake();
  }).observe(root);
  document.addEventListener("visibilitychange", wake);
  media.addEventListener("change", wake);
  ["click", "pointerdown", "pointermove"].forEach((name) =>
    root.addEventListener(name, wake),
  );
  document.fonts.ready.then(() => {
    Opener.resize();
    wake();
  });
}
function stock() {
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
    cuts += repeat(11, (j) =>
      curve(x, 160, 25 + j * 2, 25 + j * 2, 280, 12, 0.18, j * 0.35),
    );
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
  const seq = [
    [
      1,
      "15 Jan 2024 · Starting close",
      "Follow one ₹100 closing price through the actions that changed its share basis.",
      "1 × 1",
    ],
    [
      5,
      "01 Jun 2024 · Five-for-one split",
      "Each old share becomes five. On this basis the same close reads ₹20.",
      "1 × 5",
    ],
    [
      5,
      "01 Sep 2024 · ₹5 dividend",
      "The dividend pays cash. The share count stays at five, so this price factor stays put.",
      "5 × 1",
    ],
    [
      10,
      "01 Feb 2025 · One-for-one bonus",
      "One new share for each existing share. The count doubles and the equivalent price halves.",
      "5 × 2",
    ],
    [
      30,
      "01 Aug 2025 · Two actions on one day",
      "A one-for-two bonus takes 10 shares to 15. A two-for-one split takes 15 to 30. Round only after dividing.",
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
    $("price").textContent = "₹" + (100 / n).toFixed(2);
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
        motion(
          card,
          [{ transform: "rotate(0deg)" }, { transform: state }],
          300,
          (n - k) * 8,
        );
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
      motion(
        $("units"),
        [{ transform: "scale(.7)" }, { transform: "scale(1)" }],
        260,
      );
    }
    reveal($("story"));
  }
  document
    .querySelectorAll("#actions button")
    .forEach((b, i) => (b.onclick = () => show(i)));
  $("advance").onclick = () => show((step + 1) % 5);
  show(0);
}
function graph() {
  const pile = qs(".pile"),
    btn = $("thread"),
    path = qs("#binding path"),
    extra = qs(".pg2");
  function bind() {
    if (!pile.classList.contains("linked")) {
      path.setAttribute("d", "");
      return;
    }
    const box = pile.getBoundingClientRect();
    const [r, l] = [qs(".pg1 b"), qs(".pg2 b")].map((a) =>
      a.getBoundingClientRect(),
    );
    const x = r.right - box.x - 4,
      y = r.bottom - box.y + 2,
      ex = l.left - box.x,
      ey = l.bottom - box.y + 4;
    path.setAttribute(
      "d",
      "M" +
        x +
        " " +
        y +
        " C" +
        (x + Math.min(73, box.width * 0.11)) +
        " " +
        (y - 23) +
        " " +
        (ex - Math.min(70, box.width * 0.1)) +
        " " +
        (ey + 28) +
        " " +
        ex +
        " " +
        ey,
    );
  }
  let frame;
  function show(on) {
    pile.classList.toggle("linked", on);
    extra.inert = !on;
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "Withdraw source 02 ↙" : "Follow the shared ID ↗";
    path.style.strokeDasharray = "none";
    path.style.strokeDashoffset = "0";
    $("claim").textContent =
      "The screen filters scores by the open conversation’s ID." +
      (on
        ? " The database enforces this link with a foreign key on scores.conversation_id."
        : "");
    reveal($("claim"));
    cancelAnimationFrame(frame);
    const t0 = performance.now();
    function draw(t) {
      bind();
      if (on && !media.matches) {
        const dist = path.getTotalLength();
        path.style.strokeDasharray = String(dist);
        path.style.strokeDashoffset = String(
          dist * Math.max(0, 1 - (t - t0) / 520),
        );
        if (t - t0 < 580) frame = requestAnimationFrame(draw);
        else path.style.strokeDasharray = "none";
      }
    }
    draw(t0);
  }
  window.addEventListener("resize", bind);
  btn.onclick = () => show(!pile.classList.contains("linked"));
  show(false);
}
init();
guitar();
stock();

graph();

// Preserve public bookmarks from the earlier portfolio.
function oldBookmarks() {
  const routes = new Map([
    ["guitar", "/work/guitar/"],
    ["slide", "/work/guitar/#slide"],
    ["prompts", "/work/squadwriter/"],
    ["trades", "/work/market-data/"],
    ["graph", "/work/ai-systems/"],
    ["conversation", "/work/conversation-lab/"],
    ["signs", "/lab/#signs"],
    ["hat", "/lab/#hat"],
    ["loans", "/lab/#loans"],
    ["made", "/#work"],
  ]);
  const next = routes.get(location.hash.slice(1));
  if (next) location.replace(next);
}
oldBookmarks();
window.addEventListener("hashchange", oldBookmarks);
