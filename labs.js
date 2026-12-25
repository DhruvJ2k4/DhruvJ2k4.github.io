// Three things to take apart: how the guitar app hears a note, what unfair data does
// to a loan model, and what the sign reader says when nobody is signing.
(() => {
  const { clamp, ease, lerp, still, tick, play, pluck, noteOf } = Demos;
  const cell = () => (innerWidth > 820 ? 6.5 : 5);
  const labs = (window.Labs = []);
  const parts = (id) => {
    const root = document.getElementById(id);
    return { root, $: (q) => root.querySelector(q), all: (q) => [...root.querySelectorAll(q)] };
  };
  const write = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const press = (buttons, on) => buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === on)));

  /* ---------- 1. slide a wave until it fits its own copy ---------- */
  (() => {
    const { root, $, all } = parts("slide");
    if (!root) return;
    const scene = $(".scene"), range = $("input"), say = $(".say"), mic = $(".mic");
    const field = new Field($("canvas"));
    let rate = 44100, frame = new Float32Array(2), heard = null;
    let lag = 60, goal = null, shake = 0, clock = 0, changed = true, wasFit = false, live = null, met = false;

    function hear(samples, sampleRate) {
      const top = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
      rate = sampleRate;
      frame = samples.map((v) => v / top);
      heard = Pitch.listen(frame, rate);
      range.max = heard.tauMax;
      changed = true;
    }
    function string(freq, loud) {
      const sound = pluck(freq, 2.6, 44100, 2), from = 20000; // listen half a second in, once the pick has died away
      if (loud) play(sound, 44100, 0.5), (shake = 1);
      hear(sound.slice(from, from + Pitch.frameLengthFor(44100)), 44100);
    }

    /** Which repeat of the string this distance is close to: 1 is the note, 2 is an octave low. */
    function fit() {
      if (!heard.chosen) return 0;
      const k = Math.round(lag / heard.chosen);
      return k >= 1 && Math.abs(lag - k * heard.chosen) <= Math.max(2, heard.chosen * 0.008) ? k : 0;
    }
    function words() {
      const k = fit(), far = Math.round(lag);
      if (k === 1) return `It fits after ${heard.chosen} samples, so the string repeats ${heard.freq.toFixed(1)} times a second. That's the note ${noteOf(heard.freq)}.`;
      if (k > 1) return `It fits here too, ${k} repeats along, but that note is too low. The app takes the first good fit.`;
      if (far < 24) return "It has hardly moved, so of course it fits. Keep going.";
      const near = heard.curve[far] ?? 0;
      return `${far} samples along. ${near > 0.6 ? "Close." : near > 0.25 ? "Getting there." : "Nothing lines up."}`;
    }
    function move(to) {
      lag = clamp(to, 1, heard.tauMax);
      changed = true;
    }
    function settle() {
      const now = fit() > 0;
      if (now && !wasFit && met) tick(fit() === 1 ? 1.4 : 0.9);
      wasFit = now;
      const text = words();
      write(say, text);
      if (+range.value !== Math.round(lag)) range.value = Math.round(lag);
      range.setAttribute("aria-valuetext", text);
    }

    function paint(g) {
      const { w, h } = field, N = frame.length, u = Math.min(w, h * 1.6) / 240;
      const mid = h * 0.35, amp = h * 0.29 * (1 + Math.sin(clock * 46) * shake * 0.16);
      const X = (s) => (s / N) * w, Y = (v) => mid - clamp(v, -1, 1) * amp;
      const stepBy = Math.max(1, Math.floor((N / w) * 3)), off = Math.round(lag);
      // the sound itself, as a filled shape
      g.globalAlpha = 0.58;
      g.beginPath();
      g.moveTo(0, mid);
      for (let s = 0; s < N; s += stepBy) g.lineTo(X(s), Y(frame[s]));
      g.lineTo(w, mid);
      g.fill();
      // and the copy, as the line you slide along until it hugs the shape
      g.globalAlpha = 1;
      g.lineJoin = "round";
      g.lineWidth = u * 2.8;
      g.beginPath();
      for (let s = off; s < N; s += stepBy) g.lineTo(X(s), Y(frame[s - off]));
      g.stroke();
      // how well it fits at every distance, straight above the slider
      const base = h, tall = h * 0.25, at = (t) => 13 + (t / heard.tauMax) * (w - 26);
      g.globalAlpha = 0.4;
      g.beginPath();
      g.moveTo(at(0), base);
      for (let t = 0; t <= heard.tauMax; t++) g.lineTo(at(t), base - Math.max(0.03, heard.curve[t]) * tall);
      g.lineTo(at(heard.tauMax), base);
      g.fill();
      g.globalAlpha = 1;
      const x = at(lag), y = base - Math.max(0.03, heard.curve[off] ?? 0) * tall;
      g.fillRect(x - u, y, u * 2, base - y);
      g.beginPath();
      g.arc(x, y, u * 4.5, 0, 7);
      g.fill();
    }

    range.oninput = () => ((met = true), (goal = null), move(+range.value));
    let from = null;
    scene.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      scene.setPointerCapture?.(e.pointerId);
      from = { x: e.clientX, lag };
      met = true;
      goal = null;
    });
    scene.addEventListener("pointermove", (e) => from && move(from.lag + ((e.clientX - from.x) / field.w) * frame.length));
    for (const end of ["pointerup", "pointercancel"]) scene.addEventListener(end, () => (from = null));

    const strings = all("[data-hz]");
    strings.forEach((b) => (b.onclick = () => {
      stop();
      met = true;
      press(strings, b);
      string(+b.dataset.hz, true);
    }));
    $(".find").onclick = () => {
      if (!heard.chosen) return;
      met = true;
      goal = heard.chosen;
    };

    /* a real guitar, where the page is allowed to listen */
    function stop() {
      if (!live) return;
      live.stream.getTracks().forEach((t) => t.stop());
      live.source.disconnect();
      live = null;
      mic.setAttribute("aria-pressed", "false");
      mic.textContent = "Use my own guitar";
    }
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    if (window.top === window && navigator.mediaDevices?.getUserMedia) {
      mic.hidden = false;
      mic.onclick = async () => {
        if (live) return stop();
        met = true;
        try {
          const context = Demos.audio();
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          if (document.hidden) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          const source = context.createMediaStreamSource(stream), ear = context.createAnalyser();
          ear.fftSize = 8192;
          source.connect(ear);
          live = { stream, source, ear, rate: context.sampleRate, buffer: new Float32Array(ear.fftSize) };
          press(strings, null);
          mic.setAttribute("aria-pressed", "true");
          mic.textContent = "Stop listening";
          write(say, "Listening. Play one string and let it ring.");
        } catch {
          write(say, "The microphone is blocked. Allow it for this page in your browser, or use the strings here.");
          said = say.textContent;
        }
      };
    }
    let said = "";
    function listen() {
      live.ear.getFloatTimeDomainData(live.buffer);
      const part = live.buffer.slice(0, Pitch.frameLengthFor(live.rate));
      const loud = Math.sqrt(part.reduce((s, v) => s + v * v, 0) / part.length);
      if (loud < 0.008) return;
      const now = Pitch.listen(part, live.rate);
      if (!now.chosen) return;
      hear(part, live.rate);
      goal = heard.chosen;
    }

    string(110, false);
    move(still ? 250 : 40);
    labs.push({
      root,
      resize() {
        field.size(scene.clientWidth, scene.clientHeight, cell());
        changed = true;
      },
      enter() {
        if (!met && !still) goal = 250; // it moves once, to show that it can
      },
      tick(dt) {
        clock += dt;
        if (live) listen();
        if (goal !== null) {
          move(still || Math.abs(goal - lag) < 0.6 ? goal : ease(lag, goal, dt, 5));
          if (lag === goal) goal = null;
        }
        if (shake > 0.01) (shake *= Math.exp(-dt * 3)), (changed = true);
        if (!changed) return;
        changed = false;
        if (!said) settle();
        said = "";
        field.draw("slide", paint, { solid: true });
        field.show("slide");
      },
    });
  })();

  /* ---------- 2. two thousand people, one mark each ---------- */
  (() => {
    const { root, $, all } = parts("loans");
    if (!root) return;
    const range = $("input"), say = $(".say"), sure = $(".sure"), models = all("[data-model]");
    const groups = all(".people").map((box, i) => ({
      box, field: new Field(box.querySelector("canvas")), count: box.querySelector("b"),
      column: i, taught: Math.round([LOANS.data.men, LOANS.data.women][i]), now: 0, drawn: -1,
    }));
    let model = "random_forest", at = 50;
    const row = () => LOANS.models[model][at];

    function words() {
      const [men, women, right] = row();
      if (!men && !women) return `Nobody gets a loan, so there's no gap to find. It's still right ${right.toFixed(1)}% of the time, because most people in the data were turned down.`;
      if (men >= 999.5 && women >= 999.5) return `Everybody gets a loan. There's no gap here either, and it's right only ${right.toFixed(1)}% of the time.`;
      if (men < 0.5 && women < 0.5) return `Hardly anybody gets a loan, fewer than 1 in every 1,000. It's right ${right.toFixed(1)}% of the time.`;
      return `${people(men, "man", "men")} and ${people(women, "woman", "women")} in every 1,000 get a loan. It's right ${right.toFixed(1)}% of the time.`;
    }
    const some = (v) => v > 0 && v < 0.5; // too few to round to one
    const people = (v, one, many) => (some(v) ? `fewer than 1 ${one}` : `${Math.round(v).toLocaleString("en")} ${Math.round(v) === 1 ? one : many}`);
    function update() {
      write(sure, `${at}%`);
      write(say, words());
      range.value = at;
      range.setAttribute("aria-valuetext", `${at}% sure. ${words()}`);
      press(models, models.find((b) => b.dataset.model === model));
    }
    range.oninput = () => ((at = +range.value), update());
    models.forEach((b) => (b.onclick = () => ((model = b.dataset.model), tick(1), update())));
    update();

    labs.push({
      root,
      resize() {
        for (const g of groups) {
          const dpr = Math.min(2, devicePixelRatio || 1);
          const across = g.box.clientWidth > 300 ? 50 : 25; // 1,000 people either way
          g.field.grid(across, 1000 / across, Math.max(4, Math.floor((g.box.clientWidth * dpr) / across)), dpr);
          g.drawn = -1;
        }
      },
      tick(dt) {
        for (const g of groups) {
          const to = Math.round(row()[g.column]);
          g.now = still || Math.abs(to - g.now) < 0.6 ? to : ease(g.now, to, dt, 9);
          const n = Math.round(g.now);
          write(g.count, n === 0 && some(row()[g.column]) ? "<1" : n.toLocaleString("en"));
          if (n === g.drawn) continue;
          g.drawn = n;
          const levels = g.field.draw("bias", null);
          for (let i = 0; i < 1000; i++) levels[i] = i < n ? Field.SOLID : i < g.taught ? 6 : Field.QUIET;
          g.field.show("bias");
        }
      },
    });
  })();

  /* ---------- 3. show the sign reader something that isn't a sign ---------- */
  (() => {
    const { root, $, all } = parts("hat");
    if (!root) return;
    const scene = $(".scene"), say = $(".say"), clips = all("[data-clip]");
    const field = new Field($("canvas"));
    const FRAMES = 10, W = 640, H = 480; // the clips it was shown: ten frames, the size of a webcam picture
    let clip = "noise", tries = 0, clock = 0, drawn = "";

    // each clip is redrawn here the way it was made for the model
    const PAINT = {
      noise(g, n) {
        const size = 16;
        for (let y = 0; y < H; y += size) for (let x = 0; x < W; x += size) {
          const v = Math.sin(x * 12.9898 + y * 78.233 + (n + tries * FRAMES) * 37.719) * 43758.5453;
          g.globalAlpha = (v - Math.floor(v)) ** 3;
          g.fillRect(x, y, size, size);
        }
      },
      black() {},
      white: (g) => g.fillRect(0, 0, W, H),
      ball(g, n) {
        g.beginPath();
        g.arc(80 + n * 53, 410 - Math.abs(Math.sin((n / 9) * Math.PI * 2)) * 290, 58, 0, 7);
        g.fill();
      },
      rain(g, n) {
        g.lineWidth = 9;
        g.globalAlpha = 0.85;
        for (const [x, y, l] of SIGNS.drops) {
          const top = ((y + n * 47) % (H + 80)) - 40;
          g.beginPath();
          g.moveTo(x, top);
          g.lineTo(x, top + l);
          g.stroke();
        }
      },
      sun(g) {
        g.globalAlpha = 0.2;
        g.fillRect(0, 330, W, H - 330);
        g.globalAlpha = 1;
        g.beginPath();
        g.arc(320, 330, 110, Math.PI, 0);
        g.fill();
      },
      stripes(g, n) {
        for (let x = -120; x < W; x += 120) g.fillRect(x + 120 - ((n * 20) % 120), 0, 60, H);
      },
      checks(g) {
        for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 0) g.fillRect(x * 80, y * 80, 80, 80);
      },
    };
    const answer = () => SIGNS.answers[clip === "noise" ? `noise${tries % 10}` : clip][0];
    const heard = () => (answer()[1] > 0.5 ? answer()[0] : "none"); // at 0.50 or below the app answers "none"

    function words() {
      const [word, score] = answer(), p = (score * 100).toFixed(score > 0.49 && score < 0.5 ? 1 : 0);
      if (clip === "noise") return `It says “${word}”, model score ${p}%. I tried ten clips of random dots and got “hat” ten times.`;
      if (score > 0.5) return `It says “${word}”, model score ${p}%.`;
      return `Its best guess is “${word}”, model score ${p}%. The score is at or below the 50% threshold, so the server returns “none”.`;
    }
    function update() {
      write(say, words());
      press(clips, clips.find((b) => b.dataset.clip === clip));
      drawn = "";
    }
    clips.forEach((b) => (b.onclick = () => {
      if (clip === "noise" && b.dataset.clip === "noise") tries++;
      clip = b.dataset.clip;
      clock = 0;
      tick(1.1);
      update();
    }));
    update();

    function paint(g, n) {
      const { w, h } = field, narrow = w < 700, edge = narrow ? 16 : clamp(w * 0.026, 16, 40);
      const k = Math.min((narrow ? w - edge * 2 : w * 0.5) / W, (narrow ? h * 0.7 : h * 0.94) / H);
      const x = edge, y = narrow ? 8 : (h - H * k) / 2;
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      g.beginPath();
      g.rect(0, 0, W, H);
      g.save();
      g.clip();
      PAINT[clip](g, n);
      g.restore();
      g.globalAlpha = 0.75;
      g.lineWidth = Math.max(10, field.cw / field.dpr) / k;
      g.strokeRect(0, 0, W, H);
      g.restore();
      const word = heard(), room = narrow ? w - edge * 2 : w - x - W * k - edge * 2.4;
      g.font = '800 100px "Mona Sans"';
      const size = Math.min((room / g.measureText(word).width) * 100, narrow ? h * 0.3 : h * 0.72);
      if (narrow) stamp(g, word, edge, h - size * 0.06, size, "left");
      else stamp(g, word, w - edge, h / 2 + size * 0.34, size, "right");
    }
    labs.push({
      root,
      resize() {
        field.size(scene.clientWidth, scene.clientHeight, cell());
        drawn = "";
      },
      tick(dt) {
        clock += dt;
        const n = still ? 4 : Math.min(9, Math.floor(clock * 6)), key = `${clip} ${n} ${tries}`;
        if (key === drawn) return;
        drawn = key;
        field.draw("words", (g) => paint(g, n));
        field.show("words");
      },
    });
  })();
})();
