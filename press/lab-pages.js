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
  const viewer = sequenceViewer();
  function tab(words) {
    viewer.stop();
    pick("#signs .switch button", +words);
    $("words").hidden = $("wordCopy").hidden = !words;
    $("letters").hidden = $("letterCopy").hidden = words;
    qs("#signs .edge a:last-child").href =
      "https://github.com/DhruvJ2k4/" +
      (words ? "ASL_liveWordsRecognition_webSockets" : "ASL_alphabets");
    if (words) viewer.choose();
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
