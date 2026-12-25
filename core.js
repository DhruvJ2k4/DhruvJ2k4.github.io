// Shared audio, animation helpers and hand landmarks.
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, dt, speed = 10) => lerp(a, b, 1 - Math.exp(-dt * speed));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sound ---------- */
  let ac = null;
  let muted = false;
  function audio() {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac;
  }
  function play(samples, rate, gain = 0.5) {
    if (muted) return;
    try {
      const ctx = audio();
      const buffer = ctx.createBuffer(1, samples.length, rate);
      buffer.copyToChannel(samples, 0);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g).connect(ctx.destination);
      src.start();
    } catch {}
  }
  /** A short mechanical tick, for detents and keys. */
  function tick(pitch = 1) {
    const rate = 22050;
    const n = 420;
    const s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      s[i] = (Math.random() * 2 - 1) * Math.exp(-t * 900) * 0.5 + Math.sin(t * 6.283 * 1900 * pitch) * Math.exp(-t * 520) * 0.35;
    }
    play(s, rate, 0.22);
  }

  /* ---------- the plucked string, and the detector that hears it ---------- */
  const RATE = 22050;
  /** A plucked string (Karplus-Strong). `mellow` rolls the brightness off, like the tone knob on a guitar. */
  function pluck(freq, seconds = 2.4, rate = RATE, mellow = 0) {
    const n = Math.floor(rate * seconds);
    const out = new Float32Array(n);
    const d = rate / freq - 0.5;
    const N = Math.floor(d);
    const s = d - N;
    // the pick: a burst of noise as long as one trip along the string, centred so it doesn't drift
    const soft = Math.pow(0.45, 22050 / rate);
    let last = 0, mean = 0;
    for (let i = 0; i < N + 2; i++) out[i] = last = last * soft + (Math.random() * 2 - 1) * (1 - soft);
    for (let pass = 0; pass < mellow; pass++) {
      // round and round, so the end of the burst still meets its beginning
      const k = Math.exp((-2 * Math.PI * 5) / (N + 2));
      for (let i = 0; i < 2 * (N + 2); i++) out[i % (N + 2)] = last = last * k + out[i % (N + 2)] * (1 - k);
    }
    let top = 1e-6;
    for (let i = 0; i < N + 2; i++) mean += out[i] / (N + 2);
    for (let i = 0; i < N + 2; i++) top = Math.max(top, Math.abs(out[i] - mean));
    for (let i = 0; i < n; i++) {
      if (i < N + 2) {
        out[i] = (out[i] - mean) * (mellow ? 0.6 / top : 1);
      } else {
        const a = out[i - N] * (1 - s) + out[i - N - 1] * s;
        const b = i > N + 2 ? out[i - N - 1] * (1 - s) + out[i - N - 2] * s : a;
        out[i] = (a + b) * 0.5 * 0.9972;
      }
    }
    for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * 1.8) * 0.6 * Math.min(1, (n - i) / 3000);
    return out;
  }
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  function noteOf(freq) {
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    return NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
  }

  /* ---------- sees: a hand, read by the rules from ASL_alphabets ---------- */
  // Ported line for line from ASL_alphabets/app.py, for the letters a still hand can show here.
  function classify(p) {
    const f = [];
    const dip = [6, 10, 14, 18], pip = [7, 11, 15, 19], tip = [8, 12, 16, 20];
    for (let i = 0; i < 4; i++) {
      if (p[tip[i]][1] + 25 < p[dip[i]][1] && p[16][2] < p[20][2]) f.push(0.25);
      else if (p[tip[i]][2] > p[dip[i]][2]) f.push(0);
      else if (p[tip[i]][2] < p[pip[i]][2]) f.push(1);
      else if (p[tip[i]][1] > p[pip[i]][1] && p[tip[i]][1] > p[dip[i]][1]) f.push(0.5);
    }
    if (f.length !== 4) return "";
    const n = (v) => f.filter((x) => x === v).length;
    if (p[3][2] > p[4][2] && p[3][1] > p[6][1] && p[4][2] < p[6][2] && n(0) === 4) return "A";
    if (p[3][1] > p[4][1] && n(1) === 4) return "B";
    if (p[3][1] > p[6][1] && n(0.5) >= 1 && p[4][2] > p[8][2]) return "C";
    if (f[0] === 1 && n(0) === 3 && p[3][1] > p[4][1]) return "D";
    if (p[3][1] < p[6][1] && n(0) === 4 && p[12][2] < p[4][2]) return "E";
    if (n(1) === 3 && f[0] === 0 && p[3][2] > p[4][2]) return "F";
    if (p[4][1] < p[6][1] && n(0) === 3 && f[3] === 1) return "I";
    if (p[4][1] < p[6][1] && p[4][1] > p[10][1] && n(1) === 2) return "K";
    if (f[0] === 1 && n(0) === 3 && p[3][1] < p[4][1]) return "L";
    if (p[8][1] < p[12][1] && n(1) === 2 && p[9][1] > p[4][1]) return "R";
    if (p[4][1] < p[6][1] && p[4][1] < p[10][1] && n(1) === 2 && p[3][2] > p[4][2] && p[8][1] - p[11][1] <= 50) return "U";
    if (p[4][1] < p[6][1] && p[4][1] < p[10][1] && n(1) === 2 && p[3][2] > p[4][2]) return "V";
    if (p[4][1] < p[6][1] && p[4][1] < p[10][1] && n(1) === 3) return "W";
    if (n(0) === 3 && p[3][1] < p[4][1] && f[3] === 1) return "Y";
    return "";
  }
  function signs() {
    // Little finger on the left, thumb on the right, in a 400 by 500 picture.
    const base = [[252, 262], [206, 250], [160, 262], [118, 288]]; // index, middle, ring, little
    const lean = [0.13, 0.0, -0.11, -0.26];
    const len = [168, 186, 172, 134];
    const target = [1, 1, 0, 0, 0]; // thumb, index, middle, ring, little
    const now = [...target];
    let touched = false, idle = 0, step = 0, seen = "V";
    const show = [[1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [1, 0, 0, 0, 1], [0, 1, 1, 1, 0], [0, 1, 1, 1, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 1]];
    function points() {
      const p = [[0, 200, 452]];
      const a = now[0];
      const thumb = [[262, 418], [304, 372], [lerp(262, 338, a), lerp(326, 318, a)], [lerp(190, 372, a), lerp(300, 208, a)]];
      const thumbIn = [[262, 418], [296, 366], [248, 330], [186, 306]];
      thumb.forEach((q, i) => p.push([i + 1, lerp(thumbIn[i][0], q[0], a), lerp(thumbIn[i][1], q[1], a)]));
      base.forEach(([x, y], i) => {
        const c = now[i + 1], L = len[i], s = Math.sin(lean[i]), k = Math.cos(lean[i]);
        const up = [[0, 0], [0.45, 0], [0.75, 0], [1, 0]];
        const curl = [[0, 0], [0.3, 0], [0.2, 0.05], [-0.06, 0.03]];
        up.forEach((q, j) => {
          const r = lerp(curl[j][0], q[0], c) * L, o = lerp(curl[j][1], q[1], c) * L;
          p.push([5 + i * 4 + j, x + s * r + o, y - k * r]);
        });
      });
      return p;
    }
    const letter = () => {
      const settled = now.every((v, i) => Math.abs(v - target[i]) < 0.1);
      if (settled) seen = classify(points());
      return seen; // while a finger moves, the last answer stands
    };
    const frame = (w, h) => {
      const k = Math.min((w * 0.62) / 400, (h * 0.97) / 502);
      return { k, x: Math.max(w * 0.03, w * 0.32 - 200 * k), y: h - 498 * k };
    };
    const flip = (i) => ((touched = true), (target[i] = target[i] ? 0 : 1), tick(0.8 + i * 0.1));
    let size = [1, 1];
    return {
      tick(dt) {
        target.forEach((v, i) => (now[i] = still ? v : ease(now[i], v, dt, 11)));
        if (touched || still) return;
        idle += dt;
        if (idle > 1.9) (idle = 0), (step = (step + 1) % show.length), show[step].forEach((v, i) => (target[i] = v));
      },
      draw(g, w, h) {
        size = [w, h];
        const f = frame(w, h);
        const p = points().map(([, x, y]) => [f.x + x * f.k, f.y + y * f.k]);
        const trace = (ids) => {
          g.beginPath();
          ids.forEach((i) => g.lineTo(...p[i]));
        };
        g.lineCap = g.lineJoin = "round";
        const body = (c) => {
          c.lineCap = c.lineJoin = "round";
          c.lineWidth = 44 * f.k;
          for (const ids of [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]) {
            c.beginPath();
            ids.forEach((i) => c.lineTo(...p[i]));
            c.stroke();
          }
          c.beginPath();
          const wrist = [[262, 470], [150, 470]].map(([x, y]) => [f.x + x * f.k, f.y + y * f.k]);
          [wrist[0], p[1], p[5], p[9], p[13], p[17], wrist[1]].forEach((q) => c.lineTo(...q));
          c.closePath();
          c.fill();
          c.stroke();
        };
        g.demoSoft(g, 0.3, body); // one even layer behind the joints
        g.globalAlpha = 1;
        g.lineWidth = Math.max(1, 5 * f.k);
        for (const ids of [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]]) trace(ids), g.stroke();
        for (const q of p) {
          g.beginPath();
          g.arc(q[0], q[1], Math.max(1.4, 9 * f.k), 0, 7);
          g.fill();
        }
      },
      pointer(kind, x, y) {
        if (kind !== "down") return;
        const f = frame(...size);
        const px = (x * size[0] - f.x) / f.k, py = (y * size[1] - f.y) / f.k;
        let best = 0, d = 1e9;
        points().forEach(([i, a, b]) => {
          if (!i) return;
          const q = Math.hypot(a - px, b - py);
          if (q < d) (d = q), (best = Math.floor((i - 1) / 4));
        });
        if (d < 90) flip(best);
      },
      controls: [{ type: "toggles", label: "Fingers", items: ["Thumb", "Index", "Middle", "Ring", "Little"].map((text, i) => ({ text, name: `${text} finger`, get: () => !!target[i], press: () => flip(i) })) }],
      big: letter,
      say: () => (letter() ? `That reads as ${seen}` : "No letter for this shape"),
      hint: "Fold a finger",
      points,
      set: (v) => v.forEach((x, i) => (target[i] = now[i] = x)),
    };
  }


  window.Demos = {
    tick, audio, play, pluck, noteOf, clamp, lerp, ease, still, classify, signs,
    mute: (v) => (muted = v),
    /** One even layer at a given strength, for shapes made of overlapping strokes. */
    softLayer() {
      const c = document.createElement("canvas");
      const x = c.getContext("2d");
      return (g, alpha, paint) => {
        const { width, height } = g.canvas;
        if (c.width !== width || c.height !== height) (c.width = width), (c.height = height);
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, width, height);
        x.setTransform(g.getTransform());
        x.fillStyle = x.strokeStyle = g.fillStyle;
        paint(x);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = alpha;
        g.drawImage(c, 0, 0);
        g.restore();
      };
    },
  };
})();
