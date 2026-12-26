// Self-contained teaching examples. All numbers below are illustrative inputs.
function experiment(root, slug) {
  const graph = (markup, height = 160) =>
    '<svg aria-hidden="true" viewBox="0 0 360 ' +
    height +
    '">' +
    markup +
    "</svg>";
  const set = (html) => (root.innerHTML = html);
  const slider = (label, max, value, min = 0) =>
    "<label>" +
    label +
    '<input type="range" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    value +
    '"></label>';
  const range = (html, draw) => {
    set(html + '<output aria-live="polite"></output>');
    const inputs = [...root.querySelectorAll("input")];
    function update() {
      draw(root.querySelector("output"), ...inputs.map((el) => +el.value));
    }
    inputs.forEach((el) => (el.oninput = update));
    update();
  };
  const choice = (labels, draw) => {
    set(
      labels.map((s) => "<button>" + s + "</button>").join("") +
        '<output aria-live="polite"></output>',
    );
    const btns = [...root.querySelectorAll("button")];
    btns.forEach(
      (b, i) =>
        (b.onclick = () => {
          btns.forEach((n) => n.setAttribute("aria-pressed", String(n === b)));
          draw(root.querySelector("output"), i);
        }),
    );
    btns[0].click();
  };
  switch (slug) {
    case "queries": {
      const pts = Array.from({ length: 84 }, (_, i) => {
        const a = 2.4 * i,
          r = 7 + 6 * Math.sqrt(Math.floor(i / 3));
        return [
          [65, 180, 295][i % 3] + r * 1.34 * Math.cos(a),
          [49, 97, 55][i % 3] + r * Math.sin(a),
        ];
      });
      choice(["Group A", "Group B", "Group C"], (out, i) => {
        const [x, y] = pts[21 + i];
        const near = pts
          .map(([a, b], k) => [Math.hypot(a - x, b - y), k])
          .sort((a, b) => a[0] - b[0])
          .slice(1, 6)
          .map((e) => e[1]);
        out.innerHTML =
          graph(
            near
              .map(
                (k) =>
                  '<path stroke="#dc351c" stroke-width="1.5" d="M' +
                  x +
                  " " +
                  y +
                  " L" +
                  pts[k].join(" ") +
                  '"/>',
              )
              .join("") +
              pts
                .map(
                  ([a, b], k) =>
                    '<circle cx="' +
                    a +
                    '" cy="' +
                    b +
                    '" r="' +
                    (k === 21 + i ? 6 : near.includes(k) ? 4 : 2.5) +
                    '" fill="' +
                    (near.includes(k)
                      ? "#ca321d"
                      : k === 21 + i
                        ? "#22215c"
                        : "#9896bf") +
                    '"/>',
                )
                .join(""),
            146,
          ) +
          "Sample " +
          (22 + i) +
          " and its five nearest neighbors in a synthetic 2D map. Only a reviewer decides which queries warrant action.";
      });
      break;
    }
    case "happy": {
      const sequence = ["H", "N", "H", "N", "N", "S", "H", "H", "H", "H"];
      range(slider("Frames to include", 10, 10, 1), (out, n) => {
        const labels = { H: "happy", N: "neutral", S: "surprise" };
        const votes = Object.keys(labels)
          .map((k) => [k, sequence.slice(0, n).filter((a) => a === k).length])
          .sort((a, b) => b[1] - a[1]);
        const [k, total] = votes[0];
        out.innerHTML =
          '<div class="chips">' +
          sequence
            .map(
              (f, i) =>
                '<span style="background:' +
                (i >= n
                  ? "#eee4c7"
                  : { H: "#ff91b8", N: "#96dcff", S: "#ffe267" }[f]) +
                '">' +
                (i < n ? f : "·") +
                "</span>",
            )
            .join("") +
          "</div>" +
          n +
          " of 10 synthetic frames · " +
          (total === votes[1][1]
            ? "Tied"
            : labels[k] + " leads with " + total) +
          ". " +
          (n === 10
            ? "The server sends the winning label and chat text to Gemini."
            : "The server collects ten predictions before sending a label.");
      });
      break;
    }
    case "pixels": {
      const cells = [
        0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1,
      ];
      range(slider("Move the 3 × 3 window", 4, 1), (out, x) => {
        const sums = [0, 2].map((i) =>
          [0, 7, 14].reduce((s, j) => s + cells[i + j + x], 0),
        );
        out.innerHTML =
          graph(
            cells
              .map(
                (v, i) =>
                  '<rect x="' +
                  (13 + 48 * (i % 7)) +
                  '" y="' +
                  (12 + 43 * Math.floor(i / 7)) +
                  '" width="44" height="40" fill="' +
                  (v ? "#3431b9" : "#d1ceff") +
                  '"/>',
              )
              .join("") +
              '<rect x="' +
              (10 + x * 48) +
              '" y="9" width="146" height="132" stroke="#ed5017" stroke-width="5" fill="none"/>',
            150,
          ) +
          "Edge filter · " +
          sums[0] +
          " − " +
          sums[1] +
          " = " +
          (sums[0] - sums[1]) +
          ". Subtract the right column from the left. Blue cells are 1, pale cells are 0. This example uses a hand-set filter.";
      });
      break;
    }
    case "research": {
      choice(["1 · Split", "2 · Extract", "3 · Connect"], (out, i) => {
        out.innerHTML =
          "Illustrative document trace<code>" +
          [
            "[1] A tuner measures a string.\n[2] The string vibrates at 110 Hz.",
            "[1] tuner → measures → string\n[2] string → frequency → 110 Hz",
            "tuner → string → 110 Hz\nSources [1] and [2]",
          ][i] +
          "</code>";
      });
      break;
    }
    case "logistic": {
      range(
        slider("Slope", 8, 3, 1) + slider("Decision threshold", 99, 70, 1),
        (out, k, t) => {
          const prob = (z) => 1 / (1 + Math.exp(-k * z)),
            p = prob(0.18),
            x = 180 + 0.18 * 140,
            y = 146 - t * 1.32;
          const curve = repeat(
            321,
            (j) =>
              (j ? "L" : "M") +
              (20 + j) +
              " " +
              (146 - 132 * prob((j - 160) / 140)).toFixed(2),
          );
          out.innerHTML =
            graph(
              '<path d="' +
                curve +
                '" stroke="#195537" stroke-width="5" fill="none"/><path d="M20 ' +
                y +
                'H340" stroke="#bd3515" stroke-width="2" stroke-dasharray="5 3"/><circle cx="' +
                x +
                '" cy="' +
                (146 - 132 * p) +
                '" r="7" fill="#2b1a91"/>',
            ) +
            "Slope " +
            k +
            " · At x = 0.18, p = " +
            p.toFixed(3) +
            ". With a threshold of " +
            (t / 100).toFixed(2) +
            ", the decision is " +
            (p >= t / 100 ? "yes." : "no.");
        },
      );
      break;
    }
    default:
      root.remove();
  }
}
