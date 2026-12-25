// Runs whatever is on screen, and nothing else.
(() => {
  const running = [Opener, ...Labs];
  const seen = new Set([Opener]);
  const watch = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const part = running.find((p) => p.root === e.target);
      if (!e.isIntersecting) seen.delete(part);
      else if (!seen.has(part) || part === Opener) seen.add(part), part.enter?.();
    }
  }, { rootMargin: "80px 0px" });

  let last = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) for (const part of seen) part.tick(dt);
    requestAnimationFrame(frame);
  }

  let wait, width = innerWidth, height = innerHeight;
  addEventListener("resize", () => {
    // on a phone the address bar comes and goes while scrolling, which isn't a new size
    if (innerWidth === width && Math.abs(innerHeight - height) < 120 && matchMedia("(pointer: coarse)").matches) return;
    clearTimeout(wait);
    wait = setTimeout(() => ((width = innerWidth), (height = innerHeight), running.forEach((p) => p.resize())), 80);
  });

  /* one line of real code under every project's name */
  for (const line of document.querySelectorAll("[data-code]")) line.textContent = CODE[line.dataset.code].slice(0, 420);

  const sound = document.getElementById("sound");
  sound.onclick = () => {
    const off = sound.textContent === "Sound on";
    sound.textContent = off ? "Sound off" : "Sound on";
    Demos.mute(off);
  };

  function start() {
    running.forEach((p) => p.resize());
    // the pictures have their real heights now, so a link to one section can land in the right place
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    running.forEach((p) => watch.observe(p.root));
    last = performance.now();
    requestAnimationFrame(frame);
  }
  const faces = ['400 14px "Spline Sans Mono"', '700 14px "Spline Sans Mono"', '800 40px "Mona Sans"', '600 24px "Mona Sans"'];
  Promise.race([Promise.all(faces.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2000))]).then(start, start);
})();
