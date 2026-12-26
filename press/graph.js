// A small, authored index of Attention Is All You Need. Two adjacent
// relationships can support an explanation. The paper supplies the claim.
(() => {
  const topics = [
    {
      name: "Order",
      x: 96,
      y: 142,
      path: [1, 2],
      section: "3.5",
      page: 6,
      question: "How does the model know word order?",
      answer:
        "The Transformer adds a position signal to each token embedding before attention begins.",
    },
    {
      name: "Position",
      x: 291,
      y: 64,
      path: [2, 3],
      section: "3.5",
      page: 6,
      question: "What does a position look like?",
      answer:
        "A pattern of sine and cosine waves. Each pair of dimensions tracks a different frequency.",
    },
    {
      name: "Embedding",
      x: 388,
      y: 202,
      path: [1, 0],
      section: "3.5",
      page: 6,
      question: "Why add the two vectors?",
      answer:
        "Both have 512 dimensions in the base model. Adding them keeps the input width unchanged.",
    },
    {
      name: "Encoder",
      x: 578,
      y: 103,
      path: [4, 5],
      section: "3.2.3",
      page: 5,
      question: "How far can one token see?",
      answer:
        "Each encoder position can attend to every position in the previous layer, even across a long sentence.",
    },
    {
      name: "Attention",
      x: 235,
      y: 280,
      path: [6, 7],
      section: "3.2.3",
      page: 5,
      question: "Can attention see the future?",
      answer:
        "The encoder sees the full input. In the decoder, a mask blocks access to later output positions.",
    },
    {
      name: "Heads",
      x: 87,
      y: 391,
      path: [4, 3],
      section: "3.2.2",
      page: 5,
      question: "Why split attention into heads?",
      answer:
        "Eight heads in the base model learn different projections. The model joins their outputs and projects again.",
    },
    {
      name: "Decoder",
      x: 523,
      y: 320,
      path: [3, 4],
      section: "3.2.3",
      page: 5,
      question: "How does the decoder read the input?",
      answer:
        "Its queries attend to keys and values from the encoder, connecting the next word to the source sentence.",
    },
    {
      name: "Mask",
      x: 702,
      y: 224,
      path: [6, 4],
      section: "3.2.3",
      page: 5,
      question: "How is a word hidden?",
      answer:
        "A future position gets a score of minus infinity before softmax. Its attention weight becomes zero.",
    },
    {
      name: "BLEU",
      x: 682,
      y: 431,
      path: [9, 6],
      section: "6.1",
      page: 8,
      question: "How well did it translate?",
      answer:
        "The large Transformer scored 28.4 BLEU on WMT 2014 English to German. The score needs that test pair.",
    },
    {
      name: "Translation",
      x: 357,
      y: 439,
      path: [6, 3],
      section: "3.1",
      page: 3,
      question: "Where does translation start?",
      answer:
        "The encoder represents the input sentence. The decoder uses it to produce one output token at a time.",
    },
  ];
  const map = qs(".map");
  const trace = $("trace");
  const edges = new Map();
  const buttons = [];
  let current = 0;

  // Use a stable layout so every topic stays under the pointer. Decorative
  // satellites are batched into three paths with no physics or redraw loop.
  function constellation() {
    let seed = 422;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let filaments = "",
      dust = "",
      stars = "";
    for (const { x, y } of topics) {
      for (let j = 0; j < 7; j++) {
        const a = random() * Math.PI * 2;
        let u = x,
          v = y;
        for (let k = 0; k < 3; k++) {
          const direction = a + random() - 0.5,
            length = 20 + 60 * random();
          const dx = Math.round(Math.cos(direction) * length);
          const dy = Math.round(Math.sin(direction) * length);
          filaments += `M${u} ${v}l${dx} ${dy}`;
          u += dx;
          v += dy;
          if (k === 0) stars += `M${u} ${v}h.1`;
          else dust += `M${u} ${v}h.1`;
        }
      }
    }
    $("sky").innerHTML = `<path d="${filaments}" stroke="#aaaaff" opacity=".36"/>
      <path d="${dust}" stroke="#bdbbff" stroke-width="3.3"/>
      <path d="${stars}" stroke="#acfff2" stroke-width="5"/>`;
  }

  function segment(a, b) {
    const from = topics[a],
      to = topics[b];
    // Keep the same control point in either direction.
    const bend = (a < b ? 1 : -1) * ((a + b) % 2 ? 0.17 : -0.15);
    const x = (from.x + to.x) / 2 + (from.y - to.y) * bend;
    const y = (from.y + to.y) / 2 + (to.x - from.x) * bend;
    return `Q${x} ${y} ${to.x} ${to.y}`;
  }
  function path(ids) {
    const { x, y } = topics[ids[0]];
    return (
      `M${x} ${y}` +
      ids
        .slice(1)
        .map((n, i) => segment(ids[i], n))
        .join("")
    );
  }
  function connect(a, b) {
    const key = [a, b].sort().join("-");
    if (edges.has(key)) return;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", path([a, b]));
    $("links").append(line);
    edges.set(key, { line, a, b });
  }
  function preview(i) {
    for (const { line, a, b } of edges.values()) {
      line.classList.toggle("neighbor", i === a || i === b);
    }
  }
  function follow(i, animate = true) {
    current = i;
    const topic = topics[i];
    const route = [i, ...topic.path];
    pick(".node", i);
    buttons.forEach((button, j) => button.classList.toggle("linked", route.includes(j)));
    trace.setAttribute("d", path(route));
    $("relation").textContent = route.map((j) => topics[j].name).join(" → ");
    $("query").textContent = topic.question;
    $("answer").textContent = topic.answer;
    const source = $("paperSection");
    source.href = "https://arxiv.org/pdf/1706.03762#page=" + topic.page;
    source.textContent = "Attention Is All You Need · §" + topic.section + " ↗";
    if (animate) {
      // A finite sweep on the selected point. No frame loop while reading.
      motion(buttons[i].firstChild, [{ rotate: "0deg" }, { rotate: "150deg" }], 1050);
      motion(trace, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 720);
      motion($("answer"), [{ opacity: 0.55 }, { opacity: 1 }], 220);
      for (const j of topic.path) {
        motion(
          buttons[j].firstChild,
          [{ scale: "0.72" }, { scale: "1.36" }, { scale: "1" }],
          340,
          j === topic.path[0] ? 110 : 350,
        );
      }
    }
  }
  topics.forEach(({ x, y, name, path: [via, end] }, i) => {
    connect(i, via);
    connect(via, end);
    const button = document.createElement("button");
    button.className = "node";
    button.style.left = x / 8 + "%";
    button.style.top = y / 5.2 + "%";
    button.innerHTML = '<i aria-hidden="true"></i><span>' + name + "</span>";
    button.setAttribute("aria-controls", "relation query answer");
    button.onclick = () => follow(i);
    button.onpointerenter = () => preview(i);
    button.onpointerleave = () => preview(-1);
    button.onkeydown = (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = (i + (event.key === "ArrowLeft" ? -1 : 1) + topics.length) % topics.length;
      buttons[next].focus({ preventScroll: true });
      follow(next);
    };
    map.append(button);
    buttons.push(button);
  });
  [
    [0, 4],
    [1, 3],
    [2, 4],
    [3, 7],
    [7, 8],
    [9, 4],
    [5, 9],
    [6, 2],
  ].forEach(([a, b]) => connect(a, b));
  $("nextPath").onclick = () => follow((current + 1) % topics.length);
  follow(0, false);
  const enter = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      enter.disconnect();
      constellation();
      follow(current);
    },
    { threshold: 0.2 },
  );
  enter.observe(map);
})();
