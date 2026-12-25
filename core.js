// The five small demos in the opening, and the sound they make.
// A demo draws into any 2D context in its own units and knows nothing about how it is shown.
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
  // Ported from ElectricGuitar101, app/lab/_dsp/pitch.ts (YIN, de Cheveigne & Kawahara 2002).
  function yin(frame, sr, minFreq = 70, maxFreq = 1400, threshold = 0.12) {
    const tauMax = Math.min(Math.floor(sr / minFreq), Math.floor(frame.length / 2));
    const tauMin = Math.max(2, Math.floor(sr / maxFreq));
    const W = frame.length - tauMax;
    const d = new Float32Array(tauMax + 1);
    d[0] = 1;
    let running = 0;
    for (let tau = 1; tau <= tauMax; tau++) {
      let s = 0;
      for (let j = 0; j < W; j++) {
        const x = frame[j] - frame[j + tau];
        s += x * x;
      }
      running += s;
      d[tau] = running ? (s * tau) / running : 1;
    }
    let tau = tauMin;
    while (tau < tauMax && d[tau] > threshold) tau++;
    while (tau + 1 < tauMax && d[tau + 1] < d[tau]) tau++;
    if (tau >= tauMax) return null;
    const a = d[tau - 1], b = d[tau], c = d[tau + 1];
    const k = a - 2 * b + c;
    return sr / (k === 0 ? tau : tau + (a - c) / (2 * k));
  }
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  function noteOf(freq) {
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    return NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
  }

  /** Text that never disturbs the context it borrows. */
  function word(g, text, x, y, size, o = {}) {
    g.save();
    g.globalAlpha *= o.alpha ?? 1;
    g.font = `${o.weight ?? 400} ${size}px ${o.font ?? g.demoFont ?? "sans-serif"}`;
    g.textAlign = o.align ?? "left";
    g.textBaseline = o.base ?? "alphabetic";
    g.fillText(text, x, y);
    g.restore();
  }

  /* ---------- hears: a fretboard ---------- */
  function guitar() {
    const open = [329.63, 246.94, 196, 146.83, 110, 82.41];
    const names = ["e", "B", "G", "D", "A", "E"];
    const FRETS = 12;
    const fretX = (n) => (1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -(FRETS + 0.6) / 12));
    const amp = [0, 0, 0, 0, 0, 0];
    const at = [0, 0, 0, 0, 0, 0];
    let heard = null, flash = 0, lastY = null, touched = false, idle = 0.6;
    const board = (w, h) => ({ x: w * 0.055, y: h * 0.09, w: w * 0.945, h: h * 0.82 });

    function strike(i, fret, quiet) {
      amp[i] = 1;
      at[i] = fret;
      const wave = pluck(open[i] * Math.pow(2, fret / 12));
      const f = yin(wave.subarray(2600, 2600 + 1400), RATE);
      if (f) heard = { note: noteOf(f), freq: f };
      flash = 1;
      if (!quiet) play(wave, RATE, 0.5);
    }
    const stringAt = (y) => clamp(Math.floor(((y - 0.09) / 0.82) * 6), 0, 5);
    const fretAt = (x) => {
      const p = (x - 0.055) / 0.945;
      if (p <= 0.012) return 0;
      for (let n = 1; n <= FRETS; n++) if (p < fretX(n)) return n;
      return FRETS;
    };
    return {
      tick(dt) {
        for (let i = 0; i < 6; i++) amp[i] *= Math.exp(-dt * 1.7);
        flash = ease(flash, 0, dt, 3);
        if (touched || still) return;
        idle -= dt;
        if (idle < 0) {
          idle = 1.5;
          const riff = [[5, 0], [5, 3], [4, 0], [4, 2], [3, 0], [3, 2]];
          this.step = ((this.step ?? -1) + 1) % riff.length;
          strike(riff[this.step][0], riff[this.step][1], true);
        }
      },
      draw(g, w, h, t) {
        const b = board(w, h);
        const u = Math.min(w, h * 1.6) / 240;
        g.globalAlpha = 0.16;
        g.fillRect(b.x, b.y, b.w, b.h);
        g.globalAlpha = 0.45;
        for (let n = 1; n <= FRETS; n++) g.fillRect(b.x + fretX(n) * b.w - u * 0.5, b.y, u, b.h);
        g.globalAlpha = 0.3;
        for (const n of [3, 5, 7, 9, 12]) {
          const x = b.x + ((fretX(n) + fretX(n - 1)) / 2) * b.w;
          for (const y of n === 12 ? [0.333, 0.667] : [0.5]) {
            g.beginPath();
            g.arc(x, b.y + b.h * y, u * 4, 0, 7);
            g.fill();
          }
        }
        g.globalAlpha = 1;
        g.fillRect(b.x - u * 2, b.y, u * 4, b.h);
        for (let i = 0; i < 6; i++) {
          const y = b.y + ((i + 0.5) / 6) * b.h;
          const x0 = b.x + fretX(at[i]) * b.w * (amp[i] > 0.02 ? 1 : 0);
          const L = b.x + b.w - x0;
          g.globalAlpha = 0.55 + 0.45 * Math.min(1, amp[i] * 3);
          g.lineWidth = u * lerp(1.1, 2.6, i / 5) + amp[i] * u * 0.8;
          g.beginPath();
          g.moveTo(b.x, y);
          g.lineTo(x0, y);
          for (let s = 1; s <= 48; s++) {
            const p = s / 48;
            const v = Math.sin(p * Math.PI) * Math.sin(t * (34 + i * 3)) + 0.45 * Math.sin(p * 2 * Math.PI) * Math.sin(t * 53) + 0.2 * Math.sin(p * 5 * Math.PI) * Math.sin(t * 71);
            g.lineTo(x0 + p * L * 1.12, y + v * amp[i] * b.h * 0.07);
          }
          g.stroke();
          if (amp[i] > 0.05 && at[i] > 0) {
            g.globalAlpha = Math.min(1, amp[i] * 2);
            g.beginPath();
            g.arc(b.x + ((fretX(at[i]) + fretX(at[i] - 1)) / 2) * b.w, y, u * 5, 0, 7);
            g.fill();
          }
        }
        g.globalAlpha = 1;
      },
      pointer(kind, x, y) {
        if (kind === "up") return void (lastY = null);
        if (kind === "move" && lastY === null) return;
        touched = true;
        const now = stringAt(y);
        if (kind === "down") strike(now, fretAt(x));
        else if (now !== lastY) {
          const dir = Math.sign(now - lastY);
          for (let i = lastY + dir; i !== now + dir; i += dir) strike(i, fretAt(x));
        }
        lastY = now;
      },
      controls: [{ type: "keys", label: "Strings", items: [5, 4, 3, 2, 1, 0].map((i) => ({ text: names[i], name: `Play the ${names[i]} string`, press: () => ((touched = true), strike(i, 0)) })) }],
      big: () => (heard ? heard.note : ""),
      say: () => (heard ? `Heard ${heard.note} at ${heard.freq.toFixed(1)} Hz` : "Touch a string"),
      hint: "Strum the strings, or press along the neck",
    };
  }

  /* ---------- decides: a replay with sample data ---------- */
  function trades() {
    let seed = 41;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const DAYS = 90;
    const pilot = [0], fund = [0];
    for (let d = 1; d <= DAYS; d++) {
      const market = (rnd() - 0.48) * 1.1;
      fund.push(fund[d - 1] + market);
      pilot.push(pilot[d - 1] + market * 0.8 + (rnd() - 0.455) * 1.0);
    }
    const events = [
      [6, "Bought Kite Motors", "It had climbed more steadily than most."],
      [17, "Bought Lotus Paints", "It was among the strongest of 500."],
      [31, "Sold Kite Motors", "It had not proved itself in 20 days."],
      [44, "Bought Harbour Steel", "A place was free, and it led the list."],
      [58, "Sold Lotus Paints", "Its strength had faded."],
      [71, "Bought Peepal Foods", "The market was above its long average."],
      [83, "Sold Harbour Steel", "Two news sites reported a default."],
    ];
    let day = still ? DAYS : 1, touched = false, hold = 0;
    const all = [...pilot, ...fund];
    const lo = Math.min(...all), hi = Math.max(...all);
    const last = () => [...events].reverse().find((e) => e[0] <= day);
    const self = {
      tick(dt) {
        if (touched || still) return;
        if (day >= DAYS) {
          hold += dt;
          if (hold > 3) (day = 1), (hold = 0);
        } else day = Math.min(DAYS, day + dt * 7);
      },
      draw(g, w, h) {
        const u = Math.min(w, h * 1.6) / 240;
        const X = (d) => w * 0.04 + (d / DAYS) * w * 0.92;
        const Y = (v) => h * 0.9 - ((v - lo) / (hi - lo)) * h * 0.62;
        const line = (series, a, b) => {
          g.beginPath();
          for (let d = a; d <= b; d++) g.lineTo(X(d), Y(series[d]));
          g.stroke();
        };
        const now = Math.floor(day);
        g.globalAlpha = 0.14;
        g.beginPath();
        g.moveTo(X(0), h * 0.97);
        for (let d = 0; d <= now; d++) g.lineTo(X(d), Y(pilot[d]));
        g.lineTo(X(now), h * 0.97);
        g.fill();
        g.lineWidth = u * 1.4;
        g.globalAlpha = 0.18;
        line(pilot, now, DAYS);
        g.globalAlpha = 0.45;
        g.setLineDash([u * 4, u * 3]);
        line(fund, 0, now);
        g.setLineDash([]);
        g.globalAlpha = 1;
        g.lineWidth = u * 3;
        line(pilot, 0, now);
        for (const [d, what] of events) {
          if (d > now) continue;
          const up = what.startsWith("Bought");
          const x = X(d), y = Y(pilot[d]) + (up ? 1 : -1) * u * 13, s = u * 5;
          g.beginPath();
          g.moveTo(x, y - (up ? s : -s));
          g.lineTo(x - s, y + (up ? s : -s) * 0.7);
          g.lineTo(x + s, y + (up ? s : -s) * 0.7);
          g.fill();
        }
        g.globalAlpha = 0.5;
        g.fillRect(X(now) - u * 0.5, h * 0.2, u, h * 0.77);
        g.globalAlpha = 1;
        g.beginPath();
        g.arc(X(now), Y(pilot[now]), u * 5, 0, 7);
        g.fill();
      },
      pointer(kind, x) {
        if (kind === "down") this.on = true;
        if (kind === "up") this.on = false;
        if (this.on) (touched = true), (day = clamp(((x - 0.04) / 0.92) * DAYS, 1, DAYS));
      },
      controls: [{ type: "range", label: "Day", min: 1, max: DAYS, get: () => Math.floor(day), set: (v) => ((touched = true), (day = v)) }],
      big: () => `day ${Math.floor(day)}`, // the prices are made up, so no return is ever shown big
      say: () => {
        const e = last();
        return e ? `Day ${e[0]}. ${e[1]}. ${e[2]}` : `Day ${Math.floor(day)}. Nothing bought yet.`;
      },
      hint: "Drag through 90 days",
      note: "These prices and companies are made up. The code is private.",
    };
    return self;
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

  /* ---------- reads: a small map of ideas from one paper ---------- */
  function graph() {
    // name, x, y
    const N = [
      ["Transformer", 0.4, 0.55], ["Self-attention", 0.3, 0.12], ["Encoder", 0.17, 0.72], ["Decoder", 0.33, 0.93],
      ["Multi-head", 0.56, 0.05], ["Word order", 0.05, 0.14], ["Position signal", 0.1, 0.4], ["Recurrent nets", 0.72, 0.32],
      ["BLEU score", 0.64, 0.76], ["WMT 2014", 0.9, 0.95], ["Adam", 0.56, 0.97], ["Dropout", 0.06, 0.95], ["Long training", 0.95, 0.12],
    ];
    const E = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 6], [3, 6], [5, 6], [0, 7], [0, 8], [8, 9], [0, 10], [0, 11], [7, 12], [1, 2], [1, 3], [1, 7], [0, 6]];
    const Q = [
      { text: "What replaces recurrence?", path: [7, 0, 1], say: "Self-attention. The Transformer drops recurrence entirely." },
      { text: "How is word order kept?", path: [5, 6, 0], say: "A position signal is added to every word before the first layer." },
      { text: "How was it scored?", path: [0, 8, 9], say: "28.4 BLEU, English to German, on the WMT 2014 test." },
    ];
    let asked = 0, node = -1, glow = 0, touched = false, idle = 0, size = [1, 1];
    const lit = () => (node >= 0 ? [node, ...E.filter((e) => e.includes(node)).map((e) => (e[0] === node ? e[1] : e[0]))] : Q[asked].path);
    const pos = (i, w, h, t = 0) => [w * (0.05 + N[i][1] * 0.88) + (still ? 0 : Math.sin(t * 0.5 + i * 2.1) * w * 0.006), h * (0.1 + N[i][2] * 0.8) + (still ? 0 : Math.cos(t * 0.4 + i * 1.3) * h * 0.01)];
    const ask = (i) => ((touched = true), (asked = i), (node = -1), (glow = 0), tick(1 + i * 0.12));
    return {
      tick(dt) {
        glow = still ? 3 : Math.min(3, glow + dt * 2.4);
        if (touched || still) return;
        idle += dt;
        if (idle > 4.2) (idle = 0), (asked = (asked + 1) % 3), (glow = 0);
      },
      draw(g, w, h, t) {
        size = [w, h];
        const u = Math.min(w, h * 1.6) / 240;
        const on = lit();
        const P = N.map((_, i) => pos(i, w, h, t));
        for (const [a, b] of E) {
          const hot = node >= 0 ? a === node || b === node : on.includes(a) && on.includes(b) && Math.abs(on.indexOf(a) - on.indexOf(b)) === 1;
          const at = node >= 0 ? 1 : clamp(glow - Math.min(on.indexOf(a), on.indexOf(b)), 0, 1);
          g.globalAlpha = 0.3;
          g.lineWidth = u * 1.1;
          g.beginPath();
          g.moveTo(...P[a]);
          g.lineTo(...P[b]);
          g.stroke();
          if (!hot) continue;
          const [s, e] = node >= 0 || on.indexOf(a) < on.indexOf(b) ? [P[a], P[b]] : [P[b], P[a]];
          g.globalAlpha = 1;
          g.lineWidth = u * 3.4;
          g.beginPath();
          g.moveTo(...s);
          g.lineTo(lerp(s[0], e[0], at), lerp(s[1], e[1], at));
          g.stroke();
        }
        P.forEach((q, i) => {
          const hot = on.includes(i);
          g.globalAlpha = hot ? 1 : 0.5;
          g.beginPath();
          g.arc(q[0], q[1], u * (hot ? 8 : 4.5), 0, 7);
          g.fill();
        });
        if (g.demoLabels)
          P.forEach((q, i) => {
            if (!on.includes(i) || (node >= 0 && i !== node && on.length > 5)) return;
            const right = q[0] > w * 0.7;
            word(g, N[i][0], q[0] + (right ? -1 : 1) * u * 12, q[1] + u * 4, g.demoLabels, { align: right ? "right" : "left" });
          });
      },
      labels: (t) => lit().filter((i, k) => node < 0 || k < 5).map((i) => ({ text: N[i][0], at: pos(i, 1, 1, t) })),
      pointer(kind, x, y) {
        if (kind !== "down") return;
        let best = 0, d = 1e9;
        N.forEach((_, i) => {
          const [a, b] = pos(i, ...size);
          const q = Math.hypot(a - x * size[0], b - y * size[1]);
          if (q < d) (d = q), (best = i);
        });
        touched = true;
        node = best;
        tick(1.3);
      },
      controls: [{ type: "choices", label: "Ask the paper", items: Q.map((q, i) => ({ text: q.text, name: q.text, get: () => node < 0 && asked === i, press: () => ask(i) })) }],
      big: () => "",
      say: () => (node >= 0 ? `${N[node][0]} touches ${lit().slice(1, 4).map((i) => N[i][0]).join(", ")}` : Q[asked].say),
      hint: "Tap an idea, or ask a question",
      note: "Drawn by hand from one paper, Attention Is All You Need.",
    };
  }

  /* ---------- remembers: versions of one prompt ---------- */
  function prompts() {
    const V = [
      "You are a helpful assistant. Answer the customer.",
      "You are Asha, who books test drives. Answer the customer.",
      "You are Asha, who books test drives. Answer in two sentences, then offer a time.",
      "You are Asha, who books test drives. Answer in two sentences, then offer a time. Never promise a discount.",
    ].map((s) => s.split(" "));
    const why = ["The first draft.", "The bot gets a name and a job.", "Shorter answers, and always a next step.", "One rule, added after a review."];
    function diff(a, b) {
      const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
      for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      const out = [];
      let i = 0, j = 0;
      while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) out.push({ t: a[i++], s: "same" }), j++;
        else if (i < a.length && (j >= b.length || L[i + 1][j] >= L[i][j + 1])) out.push({ t: a[i++], s: "del" });
        else out.push({ t: b[j++], s: "add" });
      }
      return out;
    }
    let v = 3, touched = false, idle = 0, from = 1;
    const set = (n) => {
      n = clamp(Math.round(n), 1, 4);
      if (n !== v) (v = n), (from = 0), tick(0.8 + n * 0.12);
    };
    return {
      tick(dt) {
        from = still ? 1 : Math.min(1, from + dt * 3);
        if (touched || still) return;
        idle += dt;
        if (idle > 3.2) (idle = 0), (v = (v % 4) + 1), (from = 0);
      },
      version: () => v,
      fresh: () => from,
      words: () => (v === 1 ? V[0].map((t) => ({ t, s: "same" })) : diff(V[v - 2], V[v - 1])),
      /** Four sheets, the chosen one in front. */
      draw(g, w, h) {
        const u = Math.min(w, h * 1.6) / 240;
        if (g.demoWords) return g.demoWords(g, w, h, u, this);
        for (let i = 1; i <= 4; i++) {
          const x = w * (0.5 + i * 0.085), y = h * (0.52 - i * 0.09), W = w * 0.3, H = h * 0.52;
          g.globalAlpha = i === v ? 0.95 : i < v ? 0.42 : 0.16;
          g.lineWidth = u * (i === v ? 3 : 1.4);
          g.strokeRect(x - W / 2, y, W, H);
          const n = V[i - 1].length;
          for (let k = 0; k < n; k++) {
            const row = Math.floor(k / 4), col = k % 4;
            g.fillRect(x - W / 2 + W * (0.09 + col * 0.21), y + H * (0.12 + row * 0.15), W * 0.15, H * 0.055);
          }
        }
        g.globalAlpha = 1;
      },
      pointer(kind, x) {
        if (kind === "down") this.on = true;
        if (kind === "up") this.on = false;
        if (this.on) (touched = true), set(1 + x * 3);
      },
      controls: [{ type: "range", label: "Version", min: 1, max: 4, get: () => v, set: (n) => ((touched = true), set(n)) }],
      big: () => "",
      say: () => `Version ${v} of 4. ${why[v - 1]}`,
      hint: "Slide through the versions",
      note: "A sample prompt.",
    };
  }

  const gh = "https://github.com/DhruvJ2k4/";
  window.Demos = {
    list: [
      { id: "guitar", verb: "hears", name: "ElectricGuitar101", line: "Teaches electric guitar in the browser, and listens to you play.", code: gh + "ElectricGuitar101", demo: guitar() },
      { id: "signs", verb: "sees", name: "ASL alphabets", line: "Reads 24 hand-signed letters from a webcam. The rules from that project are reading this hand.", code: gh + "ASL_alphabets", demo: signs() },
      { id: "graph", verb: "reads", name: "KnowledgeGraph-RAG", line: "Answers questions about your PDFs from a map of the ideas in them. I drew this one by hand, from one paper.", code: gh + "KnowledgeGraph-RAG", demo: graph() },
      { id: "prompts", verb: "remembers", name: "squadwriter", line: "Keeps every version of the instructions you give an AI, and shows which words changed.", code: gh + "squadwriter", demo: prompts() },
      { id: "trades", verb: "decides", name: "Trading desk", line: "Picks Indian shares by itself, on practice money, and writes down why.", code: "", demo: trades() },
    ],
    profile: "https://github.com/DhruvJ2k4",
    tick, audio, play, pluck, noteOf, clamp, lerp, ease, still, classify,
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
