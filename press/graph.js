// Curated passages in Attention Is All You Need, paired with a navigable entity map.
(() => {
  const routes = [
    [
      "§3.2 · A token can attend to other tokens in the sequence.",
      "Self-attention → encoder → context",
      "Each word can use the surrounding words to refine its representation.",
    ],
    [
      "§3.5 · The encoder adds a position signal to each input embedding.",
      "Word order → position → embedding",
      "The input carries both what a word means and where it appears.",
    ],
    [
      "§6.1 · The paper reports an English-to-German translation result.",
      "Translation → WMT 2014 → BLEU",
      "The large Transformer scored 28.4 BLEU on that translation task.",
    ],
  ];
  const nodes = [
    [132, 104],
    [458, 121],
    [287, 316],
    [248, 42, "Encoder"],
    [52, 205, "Context"],
    [306, 164, "Transformer"],
    [513, 46, "Position"],
    [533, 232, "Embedding"],
    [394, 260, "WMT 2014"],
    [145, 284, "BLEU"],
  ];
  const paths = [
    [0, 3, 5, 4],
    [1, 6, 7, 5],
    [2, 8, 9, 5],
  ];
  const svg = qs(".web");
  const link = (a, b, cls) =>
    '<path class="' + cls + '" d="M' + a[0] + " " + a[1] + "L" + b[0] + " " + b[1] + '"/>';
  let seed = 629;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  let sky = "";
  nodes.forEach(([x, y], idx) => {
    let last = [x, y];
    for (let j = 0; j < 19; j++) {
      const a = random() * 6.28,
        r = random() * 109 + 27;
      const point = [Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)];
      sky +=
        link(j % 3 ? last : [x, y], point, "twig") +
        '<circle cx="' +
        point[0] +
        '" cy="' +
        point[1] +
        '" r="' +
        (random() * 2.6 + 1) +
        '"/>';
      last = point;
    }
  });
  svg.innerHTML =
    '<g class="dust">' +
    sky +
    "</g>" +
    nodes.map(([x, y], j) => (j === 5 ? "" : link([x, y], nodes[5], "base"))).join("") +
    paths
      .map(
        (p) =>
          '<g class="route">' +
          p
            .slice(1)
            .map((id, k) => link(nodes[p[k]], nodes[id], "line"))
            .join("") +
          "</g>",
      )
      .join("") +
    nodes
      .slice(3)
      .map(
        ([x, y, label], i) =>
          '<g class="point" transform="translate(' +
          x +
          " " +
          y +
          ')"><circle r="' +
          (i === 2 ? 16 : 8) +
          '"/><text y="-17" text-anchor="middle">' +
          label +
          "</text></g>",
      )
      .join("");
  const targets = [...document.querySelectorAll(".map button")];
  const groups = [...svg.querySelectorAll(".route")];
  function select(i) {
    pick(".map button", i);
    groups.forEach((g, k) => g.classList.toggle("active", i === k));
    groups[i].querySelectorAll(".line").forEach((p, k) => {
      const d = p.getTotalLength();
      motion(
        p,
        [
          { strokeDasharray: d, strokeDashoffset: d },
          { strokeDasharray: d, strokeDashoffset: 0 },
        ],
        260,
        120 * k,
      );
    });
    ["passage", "relation", "answer"].forEach((id, j) => {
      $(id).textContent = routes[i][j];
      reveal($(id));
    });
  }
  targets.forEach((el, i) => {
    el.style.left = nodes[i][0] / 6 + "%";
    el.style.top = nodes[i][1] / 3.84 + "%";
    el.onclick = () => select(i);
  });
  select(0);
})();
