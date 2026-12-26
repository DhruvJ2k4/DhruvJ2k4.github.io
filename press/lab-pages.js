// Local illustrations only. No webcam, inference service or message history.
function expressions() {
  const frames = [0, 0, 1, 0, 1, 2, 0, 0, 1, 2],
    labels = ["Happy", "Neutral", "Sad"];
  const replies = [
    "“Sounds like there might be something to celebrate. How did it go?”",
    "“What just ended? How are you feeling about it?”",
    "“Want to talk about what happened?”",
  ];
  const icons = ["M8 17Q16 28 24 17", "M9 20H23", "M9 23Q16 13 23 23"];
  const buttons = frames.map((_, i) => {
    const b = document.createElement("button");
    b.onclick = () => {
      frames[i] = (frames[i] + 1) % 3;
      show();
    };
    $("frames").append(b);
    return b;
  });
  function show() {
    const counts = labels.map((_, i) => frames.filter((n) => n === i).length);
    const max = Math.max(...counts),
      leaders = counts.filter((n) => n === max).length;
    const winner = leaders === 1 ? counts.indexOf(max) : 1;
    buttons.forEach((b, i) => {
      const n = frames[i];
      b.setAttribute("aria-label", "Frame " + (i + 1) + ", " + labels[n] + ". Cycle label.");
      b.dataset.face = n;
      b.innerHTML =
        '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="10" cy="11" r="2"/><circle cx="22" cy="11" r="2"/><path d="' +
        icons[n] +
        '" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round"/></svg>';
    });
    $("majority").textContent = leaders === 1 ? labels[winner] : "Tie";
    $("tally").textContent = labels.map((name, i) => name + " " + counts[i]).join(" · ");
    $("chat").textContent = replies[winner];
    $("mouth").setAttribute("d", ["M-57 26Q0 96 57 26", "M-49 43H49", "M-52 66Q0 0 52 66"][winner]);
    motion(
      $("bloom"),
      [{ transform: "rotate(-8deg)" }, { transform: "rotate(4deg)" }, { transform: "none" }],
      320,
    );
    reveal($("chat"));
  }
  show();
}
function letters() {
  const hand = Demos.signs(),
    canvas = $("palm"),
    field = new Field(canvas);
  hand.set([0, 1, 1, 0, 0]);
  const controls = hand.controls[0].items;
  const keys = controls.map((item) => {
    const b = document.createElement("button");
    b.textContent = item.text;
    b.onclick = () => {
      item.press();
      refresh();
    };
    $("fingers").append(b);
    return b;
  });
  let job;
  function refresh() {
    if (!canvas.parentNode.clientWidth) return;
    cancelAnimationFrame(job);
    keys.forEach((b, i) => b.setAttribute("aria-pressed", String(controls[i].get())));
    const start = performance.now();
    let last = start;
    function render(now) {
      hand.tick(Math.max(0, (now - last) / 1000));
      last = now;
      const value = hand.big();
      field.draw("signs", (g) => {
        hand.draw(g, field.w, field.h);
        stamp(
          g,
          value || "?",
          field.w * 0.78,
          field.h * 0.73,
          Math.min(field.h * 0.68, field.w * 0.39),
          "center",
        );
      });
      field.show("signs");
      const label = value ? "Letter " + value : "No matching letter";
      if ($("letter").textContent !== label) $("letter").textContent = label;
      if (!media.matches && now - start < 525) job = requestAnimationFrame(render);
    }
    render(start);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.parentNode;
    if (w && h) {
      field.size(w, h, w < 420 ? 2.6 : 4);
      refresh();
    }
  }
  new ResizeObserver(resize).observe(canvas.parentNode);
  document.fonts.ready.then(resize);
  canvas.onclick = (e) => {
    hand.pointer("down", e.offsetX / field.w, e.offsetY / field.h);
    refresh();
  };
}
function signs() {
  // The pinky edges share a hinge. Project the two palm planes into an oblique view.
  const palm =
    '<g stroke="#073c47" stroke-width="4" fill="#ffe2a7" stroke-linejoin="round"><path d="M0 0 Q-6 -36 0 -104 L0 -175Q15 -199 30 -175V-110V-217Q46 -241 62 -217V-111V-234Q78 -258 94 -234V-115V-217Q110 -241 126 -217V-86 L159 -131Q177 -154 188 -127L157 -55 Q143 -18 108 0L104 46H5Z"/><path d="M16 -88Q62 -77 105 -99M115 -71Q82 -63 83 -12M37 -37Q51 -27 54 -11" fill="none" opacity=".55"/></g>';
  const head =
    '<g stroke="#003238" stroke-width="5"><path d="M81 320Q94 261 189 251V188H241V251Q330 260 344 320" fill="#9ba3ff"/><rect x="130" y="39" width="175" height="207" rx="83" fill="#ffc980"/><path fill="#172459" d="M137 136Q121 104 132 68Q158 -7 261 39Q325 42 305 129L264 78Q212 120 159 106L140 146Z"/><path d="M194 198Q221 219 245 198M183 137v16M253 137v16" fill="none" stroke-linecap="round"/></g>';
  let word = 0,
    job;
  const slider = $("frame");
  function paint(n) {
    const a = (n - 1) / 9,
      t = a * a * (3 - 2 * a);
    slider.value = n;
    $("frameNo").textContent = String(n).padStart(2, "0");
    if (!word) {
      const angle = (0.09 + 0.46 * t) * Math.PI;
      const hands = [-1, 1]
        .map(
          (k) =>
            '<g transform="translate(' +
            (260 + 3 * k) +
            " 239) matrix(" +
            [k * 0.99 * Math.sin(angle), -0.65 * Math.cos(angle), 0, 0.53 + 0.24 * t, 0, 0].join(
              " ",
            ) +
            ')">' +
            palm +
            "</g>",
        )
        .join("");
      $("signed").innerHTML = hands;
    } else {
      $("signed").innerHTML =
        head +
        '<g transform="translate(' +
        (356 + 66 * t) +
        " " +
        (204 - 40 * t) +
        ") rotate(" +
        (-49 + 62 * t) +
        ') scale(-.57 .57) translate(-60 0)">' +
        palm +
        "</g>";
    }
  }
  function play() {
    cancelAnimationFrame(job);
    const start = performance.now();
    const loop = (now) => {
      const n = Math.min(10, 1 + Math.floor((now - start) / 150));
      paint(n);
      if (n < 10) job = requestAnimationFrame(loop);
    };
    loop(start);
  }
  function choose(i, auto = true) {
    cancelAnimationFrame(job);
    word = i;
    pick(".wordKeys button:not(#playSign)", i);
    $("instruction").textContent = i
      ? "HELLO · Start with a flat hand at the forehead. Move it outward in a small salute."
      : "BOOK · Start with palms together. Keep the little-finger edges touching as the hands open, palms up.";
    $("aslRef").href =
      "https://www.lifeprint.com/asl101/pages-signs/" + (i ? "h/hello.htm" : "b/book.htm");
    if (auto && !media.matches) play();
    else paint(10);
  }
  slider.oninput = () => {
    cancelAnimationFrame(job);
    paint(+slider.value);
  };
  $("playSign").onclick = play;
  document
    .querySelectorAll(".wordKeys button:not(#playSign)")
    .forEach((b, i) => (b.onclick = () => choose(i)));
  function tab(words) {
    cancelAnimationFrame(job);
    pick("#signs .switch button", +words);
    $("words").hidden = $("wordCopy").hidden = !words;
    $("letters").hidden = $("letterCopy").hidden = words;
    qs("#signs .edge a:last-child").href =
      "https://github.com/DhruvJ2k4/" +
      (words ? "ASL_liveWordsRecognition_webSockets" : "ASL_alphabets");
    if (words) choose(word);
  }
  document.querySelectorAll("#signs .switch button").forEach(
    (b, i) =>
      (b.onclick = () => {
        history.replaceState(null, "", i ? "#hat" : "#signs");
        tab(!!i);
      }),
  );
  function deepLink() {
    tab(location.hash === "#hat");
    if (location.hash === "#hat") $("signs").scrollIntoView({ behavior: "instant" });
  }
  deepLink();
  addEventListener("hashchange", deepLink);
}
function loans() {
  const cutoffs = [600, 640, 680, 720, 760];
  const scores = Array.from({ length: 20 }, (_, j) => 500 + 20 * j);
  let biased = false;
  function render() {
    const needed = Number($("votes").value);
    $("count").textContent = needed + " / 5";
    pick("#loans .switch button", +biased);
    const totals = ["women", "men"].map((id, k) => {
      const penalty = biased && k === 0 ? 60 : 0;
      const counts = scores.map((score) => cutoffs.filter((c) => score >= c + penalty).length);
      const group = document.querySelectorAll(".dots")[k];
      group.innerHTML = counts
        .map(
          (v, i) =>
            '<i class="' +
            (v >= needed ? "yes" : "") +
            '" title="Score ' +
            scores[i] +
            " · " +
            v +
            ' votes"></i>',
        )
        .join("");
      const total = counts.filter((n) => n >= needed).length;
      $(id).textContent = total + " / 20";
      return total;
    });
    const threshold = cutoffs[needed - 1];
    $("policy").textContent = biased
      ? "Requiring women to score 60 points higher (" +
        (threshold + 60) +
        " vs " +
        threshold +
        ") rejects " +
        (totals[1] - totals[0]) +
        " extra applicants despite identical scores."
      : "Everyone needs a score of " +
        threshold +
        ". Matched applicants now get the same decision. Change the votes needed to see who qualifies.";
    reveal($("policy"));
  }
  document.querySelectorAll("#loans .switch button").forEach(
    (b, i) =>
      (b.onclick = () => {
        biased = !!i;
        render();
      }),
  );
  $("votes").oninput = render;
  render();
}
expressions();
letters();
signs();
loans();
