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
