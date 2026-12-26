// Authored landmark poses. Same wrist-to-fingertip index order as the letters view.
// Continuous animation interpolates the pose, while the slider samples ten frames.
function sequenceViewer() {
  const canvas = $("signed"),
    ctx = canvas.getContext("2d"),
    slider = $("frame");
  const examples = [
    [
      "BOOK",
      "Start with palms together. Open both hands, keeping their little-finger edges in contact.",
    ],
    ["HELLO", "Start with a flat hand at the forehead. Sweep it away in a short salute."],
    ["HAT", "Hold a flat hand over the crown of your head. Tap the top twice."],
    ["PLAY", "Extend both thumbs and little fingers. Rock the two Y-shaped hands at the wrists."],
  ];
  const { sin, cos, PI } = Math;
  const openFingers = [
    [82, 95, 83],
    [56, 102, 91],
    [30, 97, 84],
    [5, 83, 63],
  ];
  const digits = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16],
    [17, 18, 19, 20],
  ];
  let word = 0,
    animation = 0,
    time = 1;
  function landmarks(side, t) {
    const play = word === 3,
      book = word === 0;
    // The thumb articulates separately. Fold the three central chains in PLAY.
    const joints = [
      [43, 0, 0],
      [84, 22, 0],
      [111, play ? 32 : 48, 4],
      [play ? 148 : 130, play ? 34 : 75, 10],
      [play ? 184 : 145, play ? 36 : 98, 12],
    ];
    openFingers.forEach(([x, y, l], i) => {
      joints.push([x, y, 0]);
      const folded = play && i !== 3;
      let v = y,
        z = 0,
        u = x;
      [0.45, 0.31, 0.24].forEach((fraction, k) => {
        const curl = folded ? [1.05, 2.8, 3.95][k] : 0.04 * k;
        const length = l * fraction;
        z += length * sin(curl);
        u += length * (play && i === 3 ? -0.68 : (1.4 - i) * 0.037);
        v += length * cos(curl);
        joints.push([u, v, z]);
      });
    });
    let x = 0,
      y = 0,
      angle = 0,
      scale = 1;
    if (word === 1) {
      x = 344 + 76 * t;
      y = 184 - 14 * t;
      angle = -0.72 + 0.86 * t;
      scale = 0.64;
    } else if (word === 2) {
      x = 319;
      y = 90 - 40 * cos(2 * PI * t) ** 2;
      angle = -PI / 2 + 0.06;
      scale = 0.61;
    } else if (play) {
      x = 300 + side * 106;
      y = 258;
      angle = side * (-0.2 + 0.29 * sin(4 * PI * t));
      scale = 1.07;
    }
    return joints.map(([u, v, z]) => {
      if (book) {
        // Rotate the palms about their common outer edge and project obliquely.
        const a = 0.055 + t * 1.52;
        const depth = u * cos(a) - z * sin(a);
        const perspective = 750 / (750 + v * 0.5 - depth * 0.24);
        return [
          300 + side * (8 + 1.32 * (u * sin(a) + z * cos(a))) * perspective,
          255 - (v * 0.97 + depth * 0.82) * perspective,
        ];
      }
      let across = (u - 43) * side,
        along = -v;
      if (word === 2) across = (u - 43) * 0.12 + z;
      if (play) {
        across = (u - 43) * side * 0.92;
        along = -v + z * 0.35;
      }
      return [
        x + (across * cos(angle) - along * sin(angle)) * scale,
        y + (across * sin(angle) + along * cos(angle)) * scale,
      ];
    });
  }
  function dot(x, y, r, ink) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fill();
  }
  function line(points, width, color, closed = false) {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    if (closed) ctx.closePath();
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function head() {
    const cx = word === 1 ? 198 : 222,
      cy = word === 1 ? 145 : 191;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#83f0d6a0";
    ctx.fillStyle = "#11605f";
    ctx.lineWidth = 1.7;
    const form = new Path2D(
      "M-124 195L-122 153Q-117 110 -38 103L-35 73Q-62 42 -60 -19C-58 -125 64 -119 62 -22L60 6Q60 61 19 85L27 104Q110 113 117 157L121 195Z",
    );
    ctx.fill(form);
    ctx.stroke(form);
    ctx.beginPath();
    ctx.ellipse(0, -3, 35, 90, 0, 0, 2 * PI);
    ctx.strokeStyle = "#86e5be44";
    ctx.stroke();
    for (let y = -62; y <= 52; y += 26) {
      const r = 58 * Math.sqrt(1 - (y / 95) ** 2);
      ctx.beginPath();
      ctx.ellipse(0, y, r, 9, 0, 0, PI);
      ctx.stroke();
    }
    const face = [
      [-38, -3],
      [-20, -5],
      [0, 19],
      [20, -5],
      [38, -3],
      [-14, 43],
      [0, 47],
      [14, 43],
    ];
    line(face.slice(0, 5), 1.4, "#8ae3ba77");
    line(face.slice(5), 1.8, "#b8fadaaa");
    face.forEach(([x, y]) => dot(x, y, 2.8, "#a2e6c9"));
    ctx.restore();
  }
  function hand(joints, side) {
    const color = side < 0 ? "#afffe1" : "#ffdc69";
    const [x, y] = joints[0];
    const elbow = word === 2 ? [438, 246] : word === 1 ? [417, 330] : [x + side * 58, 360];
    const links = digits.map((path) => path.map((i) => joints[i]));
    const palm = [0, 1, 2, 5, 9, 13, 17, 0].map((i) => joints[i]);
    line([elbow, joints[0]], 39, "#146661");
    line([elbow, joints[0]], 2, color + "9a");
    line(palm, 14, "#0d5556", true);
    ctx.fillStyle = "#0c6461";
    ctx.fill();
    links.forEach((pts) => line(pts, word === 1 || word === 2 ? 12 : 19, "#187873"));
    for (const chain of digits) {
      const points = [0, ...chain].map((i) => joints[i]);
      line(points, 2.45, color);
    }
    line(
      [5, 9, 13, 17].map((i) => joints[i]),
      2.1,
      color,
    );
    joints.forEach(([a, b], i) => {
      dot(a, b, i % 4 === 0 ? 5.3 : 3.9, color);
      dot(a, b, i % 4 === 0 ? 2.3 : 1.5, "#08383e");
    });
  }
  function paint(t) {
    time = t;
    const n = Math.round(t * 9) + 1;
    if (+slider.value !== n) slider.value = n;
    $("frameNo").textContent = String(n).padStart(2, "0");
    if (!canvas.width) return;
    const unit = Math.min(canvas.width / 600, canvas.height / 320);
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(
      unit,
      0,
      0,
      unit,
      (canvas.width - 600 * unit) / 2,
      (canvas.height - 320 * unit) / 2,
    );
    ctx.lineJoin = ctx.lineCap = "round";
    for (const x of [14, 586])
      for (const y of [18, 302])
        line(
          [
            [x, y + (y > 160 ? -16 : 16)],
            [x, y],
            [x + (x > 300 ? -16 : 16), y],
          ],
          1.5,
          "#8cfbd4",
        );
    if (word === 1 || word === 2) head();
    for (const side of word === 0 || word === 3 ? [-1, 1] : [1]) {
      const tip = word === 0 ? 4 : word === 3 ? 20 : 12;
      const trail = Array.from({ length: 23 }, (_, k) => landmarks(side, k / 22)[tip]);
      ctx.setLineDash([2, 6]);
      line(trail, 2, "#e0ffd69c");
      ctx.setLineDash([]);
      trail.forEach(([x, y], k) => {
        if (k / 22 <= t) dot(x, y, 1 + k / 22, "#f5fad5");
      });
      const joints = landmarks(side, t);
      hand(joints, side);
      const [x, y] = joints[tip];
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, PI * 2);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
    }
  }
  const stop = () => cancelAnimationFrame(animation);
  function play() {
    stop();
    const start = performance.now();
    function loop(now) {
      const progress = Math.min(1, (now - start) / 1850);
      paint(0.5 - 0.5 * cos(PI * progress));
      if (progress < 1) animation = requestAnimationFrame(loop);
    }
    loop(start);
  }
  function choose(index = word) {
    stop();
    word = index;
    const [name, description] = examples[index],
      lower = name.toLowerCase();
    pick(".wordKeys button:not(#playSign)", index);
    $("instruction").textContent = name + " · " + description;
    $("aslRef").href =
      "https://www.lifeprint.com/asl101/pages-signs/" + lower[0] + "/" + lower + ".htm";
    if (media.matches) paint(1);
    else play();
  }
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * d);
    canvas.height = Math.round(height * d);
    if (width) paint(time);
  }).observe(canvas.parentElement);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  }).observe(canvas);
  $("playSign").onclick = play;
  slider.oninput = () => {
    stop();
    paint((+slider.value - 1) / 9);
  };
  document
    .querySelectorAll(".wordKeys button:not(#playSign)")
    .forEach((el, i) => (el.onclick = () => choose(i)));
  return { stop, choose };
}
