// Original ElectricGuitar101 scene, extracted from 477dc5a.
window.CODE={"guitar": "// Two time-domain pitch detectors for the W1 spike: YIN and McLeod (MPM). // Both work on a mono frame and return f0 in Hz plus a 0..1 confidence. // Throwaway lab code, not production. export type PitchResult = { freq: number; confidence: number } | null; export type PitchOptions = { sampleRate: number; minFreq?: number; maxFreq?: number }; function parabolic(arr: Float32Array, i: number): number { if (i <= 0 || i >= arr.length - 1) return i; const a = arr[i - 1], b = arr[i], c = arr[i + 1]; const d = a - 2 * b + c; return d === 0 ? i : i + (a - c) / (2 * d); } /** Frame length each detector needs for a given lowest note: two periods of minFreq. */ export function frameLengthFor(sampleRate: number, minFreq = 70) { return 2 * Math.ceil(sampleRate / minFreq); } const scratch = new Map<number, Float32Array>(); function buf(n: number) { let b = scratch.get(n); if (!b) scratch.set(n, (b = new Float32Array(n))); return b; } /** YIN (de Cheveign & Kawahara 2002), steps 1-5. */ export function yin(frame: Float32Array, opts: PitchOptions, threshold = 0.12): PitchResult { const { sampleRate: sr, minFreq = 70, maxFreq = 1400 } = opts; const tauMax = Math.min(Math.floor(sr / minFreq), Math.floor(frame.length / 2)); const tauMin = Math.max(2, Math.floor(sr / maxFreq)); const W = frame.length - tauMax; const d = buf(tauMax + 1); d[0] = 1; let running = 0; for (let tau = 1; tau <= tauMax; tau++) { let s = 0; for (let j = 0; j < W; j++) { const diff = frame[j] - frame[j + tau]; s += diff * diff; } running += s; d[tau] = running === 0 ? 1 : (s * tau) / running; // cumulative mean normalised difference } let tau = -1; for (let t = tauMin; t < tauMax; t++) { if (d[t] < threshold) { while (t + 1 < tauMax && d[t + 1] < d[t]) t++; tau = t; break; } } if (tau < 0) { // No dip under the threshold: take the global minimum but report low confidence. let best = tauMin; for (let t = tauMin; t < tauMax; t++) if (d[t] < d[best]) best = t; if (d[best] > 0.35) return null; tau = best; } const refined = parabolic(d, tau); return { freq: sr / refined, confidence: Math.max(0, Math.min(1, 1 - d[tau])) }; } /** McLeod Pitch Method (McLeod & Wyvill 2005): NSDF with key-maximum picking. */ export function mpm(frame: Float32Array, opts: PitchOptions, k = 0.9): PitchResult { const { sampleRate: sr, minFreq = 70, maxFreq = 1400 } = opts; const N = frame.length; const tauMax = Math.min(Math.floor(sr / minFreq), N - 1); const tauMin = Math.max(2, Math.floor(sr / maxFreq)); const n = buf(tauMax + 2); // m(tau) can be updated incrementally from m(tau-1). let m = 0; for (let j = 0; j < N; j++) m += 2 * frame[j] * frame[j]; for (let tau = 0; tau <= tauMax + 1 && tau < N; tau++) { let r = 0; for (let j = 0; j < N - tau; j++) r += frame[j] * frame[j + tau]; n[tau] = m > 0 ? (2 * r) / m : 0; // remove the samples that drop out of the next lag's window const a = frame[N - 1 - tau], b = frame[tau]; m -= a * a + b * b; } // Key maxima: highest point of each positive lobe after the first negative zero crossing. const peaks: number[] = []; let t = 1; while (t < tauMax && n[t] > 0) t++; let inLobe = false, best = -1; for (; t <= tauMax; t++) { if (n[t] > 0) { if (!inLobe) { inLobe = true; best = t; } else if (n[t] > n[best]) best = t; } else if (inLobe) { inLobe = false; peaks.push(best); } } if (inLobe && best > 0 && best < tauMax) peaks.push(best); const valid = peaks.filter((p) => p >= tauMin); if (!valid.length) return null; let highest = 0; for (const p of valid) highest = Math.max(highest, n[p]); if (highest < 0.5) return null; const chosen = valid.find((p) => n[p] >= k * highest)!; const refined = parabolic(n, chosen); return { freq: sr / refined, confidence: Math.max(0, Math.min(1, n[chosen])) }; } "};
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

  const gh = "https://github.com/DhruvJ2k4/";
  window.Demos = {
    list: [
      { id: "guitar", verb: "hears", name: "ElectricGuitar101", line: "Teaches electric guitar in the browser, and listens to you play.", code: gh + "ElectricGuitar101", demo: guitar() },
    ],
    profile: "https://github.com/DhruvJ2k4",
    tick, audio, play, pluck, noteOf, clamp, lerp, ease, still,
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
// A picture made of letters. Paint light and dark onto a small hidden canvas,
// and every cell of it becomes one character of a project's source code.
(() => {
  const { lerp, softLayer } = Demos;

  // background, quiet code, bright code
  const WORLDS = {
    guitar: ["#5b0c1d", "#983644", "#ffe0d2"],
    signs: ["#00474c", "#1d777b", "#dcfff3"],
    graph: ["#1d1fae", "#4a4ddb", "#eef0ff"],
    prompts: ["#e6ebf1", "#aab6c5", "#10141c"],
    trades: ["#e0a100", "#ad7700", "#231600"],
    slide: ["#ffe0d2", "#e9b3a2", "#5b0c1d"],
    bias: ["#16402b", "#3f7a58", "#e9ffe6"],
    words: ["#063f5c", "#1d6d92", "#d9f5ff"],
  };
  const TEXT = { slide: "guitar" }; // worlds that borrow another one's code

  const EMPTY = 0, QUIET = 1, BRIGHT = 8, SOLID = 9; // SOLID is a filled cell with its letter cut out
  const LEVELS = 10;
  const toLevel = Uint8Array.from({ length: 256 }, (_, a) => QUIET + Math.round(Math.pow(a / 255, 0.62) * (BRIGHT - QUIET)));
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;

  /** Every printable character at every brightness, drawn once per world and cell size. */
  const sheets = new Map();
  function sheet(world, cw, ch) {
    const key = `${world} ${cw}`;
    if (sheets.has(key)) return sheets.get(key);
    const c = document.createElement("canvas");
    c.width = 95 * cw;
    c.height = LEVELS * ch;
    const x = c.getContext("2d", { alpha: false });
    const [bg, dim, fg] = WORLDS[world].map(rgb);
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (let l = 0; l < LEVELS; l++) {
      const t = Math.min(1, Math.max(0, (l - QUIET) / (BRIGHT - QUIET)));
      x.fillStyle = l === SOLID ? mix(fg, bg, 0) : mix(bg, fg, t * 0.36);
      x.fillRect(0, l * ch, c.width, ch);
      if (l === EMPTY) continue;
      x.fillStyle = l === SOLID ? mix(bg, fg, 0.12) : mix(dim, fg, Math.pow(t, 0.7));
      x.font = `${t > 0.25 ? 700 : 400} ${ch * 0.86}px "Spline Sans Mono", monospace`;
      for (let g = 1; g < 95; g++) {
        x.save();
        x.beginPath();
        x.rect(g * cw, l * ch, cw, ch);
        x.clip();
        x.fillText(String.fromCharCode(32 + g), (g + 0.5) * cw, (l + 0.54) * ch);
        x.restore();
      }
    }
    sheets.set(key, c);
    return c;
  }

  const noise = new Float32Array(4096).map((_, i) => {
    const v = Math.sin(i * 127.1) * 43758.5453;
    return v - Math.floor(v);
  });

  class Field {
    constructor(canvas) {
      this.canvas = canvas;
      this.to = canvas.getContext("2d", { alpha: false });
      this.pic = document.createElement("canvas");
      this.pen = this.pic.getContext("2d", { willReadFrequently: true });
      const soft = softLayer();
      this.pen.demoSoft = (g, alpha, paint) => soft(g, alpha * 1.25, paint);
      this.w = this.h = 0;
    }

    /** Fill a box of w by h CSS pixels with cells about `cell` pixels wide. */
    size(w, h, cell) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const cw = Math.max(4, Math.round(cell * dpr));
      this.grid(Math.ceil((w * dpr) / cw), Math.ceil((h * dpr) / Math.round(cw * 1.62)), cw, dpr);
      this.w = w;
      this.h = h;
    }

    grid(cols, rows, cw, dpr = Math.min(2, devicePixelRatio || 1)) {
      const ch = Math.round(cw * 1.62);
      Object.assign(this, { cols, rows, cw, ch, dpr, w: (cols * cw) / dpr, h: (rows * ch) / dpr });
      this.canvas.width = cols * cw;
      this.canvas.height = rows * ch;
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.pic.width = cols;
      this.pic.height = rows;
      this.shown = new Int32Array(cols * rows).fill(-1);
      this.hole = new Uint8Array(cols * rows);
      this.levels = {};
    }

    /** Paint a scene in CSS pixels and read it back as one level per cell. With `solid`, the strongest parts become filled cells. */
    draw(world, paint, { top = 0, solid = false } = {}) {
      const g = this.pen, n = this.cols * this.rows;
      const out = (this.levels[world] ??= new Uint8Array(n));
      if (!paint) return out.fill(QUIET);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.clearRect(0, 0, this.cols, this.rows);
      g.setTransform(this.dpr / this.cw, 0, 0, this.dpr / this.ch, 0, (top * this.dpr) / this.ch);
      g.fillStyle = g.strokeStyle = "#fff";
      g.save();
      paint(g);
      g.restore();
      const data = g.getImageData(0, 0, this.cols, this.rows).data;
      for (let i = 0; i < n; i++) {
        const a = data[i * 4 + 3];
        out[i] = solid && a > 165 ? SOLID : toLevel[a];
      }
      return out;
    }

    /** Leave cells empty under boxes of [left, top, right, bottom], so words on top can be read. */
    clear() {
      this.hole.fill(0);
    }
    cut(boxes, dx = 0) {
      const { cols, rows, cw, ch, dpr } = this;
      for (const [l, t, r, b] of boxes) {
        const x0 = Math.max(0, Math.floor(((l + dx) * dpr) / cw)), x1 = Math.min(cols, Math.ceil(((r + dx) * dpr) / cw));
        const y0 = Math.max(0, Math.round((t * dpr) / ch)), y1 = Math.min(rows, Math.round((b * dpr) / ch));
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) this.hole[y * cols + x] = 1;
      }
    }

    /** Put letters on screen. With a second world, it arrives cell by cell from the right as f goes 0 to 1. */
    show(a, b = a, f = 0, near = null) {
      const { to, cols, rows, cw, ch, dpr, shown, hole, levels } = this;
      const names = Object.keys(WORLDS);
      const side = [a, b].map((id) => {
        const text = CODE[TEXT[id] ?? id];
        return { levels: levels[id], sheet: sheet(id, cw, ch), text, dense: text.replace(/ /g, ""), key: names.indexOf(id) * 10000 };
      });
      for (let y = 0, i = 0; y < rows; y++)
        for (let x = 0; x < cols; x++, i++) {
          const s = side[f > 0 && f * 1.36 > 1 - x / cols + noise[i & 4095] * 0.36 ? 1 : 0];
          let l = hole[i] ? EMPTY : s.levels[i];
          if (near && l && l < BRIGHT) {
            const d = Math.hypot((x + 0.5) * cw - near[0] * dpr, (y + 0.5) * ch - near[1] * dpr) / dpr;
            if (d < 90) l = Math.max(l, Math.round(1 + (1 - d / 90) * 4));
          }
          const text = l > 3 ? s.dense : s.text;
          const g = l ? text.charCodeAt((y * cols + x) % text.length) - 32 : 0;
          const key = s.key + l * 100 + g;
          if (shown[i] === key) continue;
          shown[i] = key;
          to.drawImage(s.sheet, g * cw, l * ch, cw, ch, x * cw, y * ch, cw, ch);
        }
    }
  }

  /** Big letters that push the picture away from their own edge. */
  function stamp(g, text, x, y, size, align) {
    g.save();
    g.globalAlpha = 1;
    g.font = `800 ${size}px "Mona Sans"`;
    g.textAlign = align;
    g.lineJoin = "round";
    g.lineWidth = size * 0.16;
    g.globalCompositeOperation = "destination-out";
    g.strokeText(text, x, y);
    g.globalCompositeOperation = "source-over";
    g.fillText(text, x, y);
    g.restore();
  }

  Object.assign(window, { Field, WORLDS, stamp });
  Object.assign(Field, { EMPTY, QUIET, BRIGHT, SOLID });
})();
