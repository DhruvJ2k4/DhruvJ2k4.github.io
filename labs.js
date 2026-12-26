// Pitch matching and microphone input for the guitar article.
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

})();
