// Keep inbound links from older editions of the site useful.
if (location.pathname === "/") {
  const aliases = new Map(
    Object.entries({
      work: "#open",
      made: "#open",
      about: "#notes",
      lab: "#prints",
      guitar: "/work/guitar/",
      slide: "/work/guitar/#slide",
      prompts: "/work/squadwriter/",
      trades: "/work/market-data/",
      graph: "/work/ai-systems/",
      conversation: "/work/conversation-lab/",
      signs: "/lab/#signs",
      hat: "/lab/#hat",
      loans: "/lab/#loans",
      "print-pixels": "/sketches/pixels/",
      "print-research": "/sketches/research/",
      "print-logistic": "/sketches/logistic/",
      "print-queries": "/sketches/queries/",
      "print-words": "/lab/#hat",
      "print-letters": "/lab/#signs",
      "print-happy": "/lab/#happy",
      "print-lending": "/lab/#loans",
      "print-squadwriter": "/work/squadwriter/",
    }),
  );
  function resolve() {
    const dest = aliases.get(location.hash.slice(1));
    if (dest) location.replace(dest);
  }
  resolve();
  window.addEventListener("hashchange", resolve);
}
const panels = [...document.querySelectorAll(".panelPage")];
window.addEventListener("keydown", (e) => {
  if (
    e.defaultPrevented ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches("input,textarea,select")
  )
    return;
  const dir = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key];
  if (!dir) return;
  const i = panels.findIndex((p) => p.getBoundingClientRect().bottom > innerHeight / 2);
  const target = panels[i + dir];
  if (!target || i < 0) return;
  const b = panels[i].getBoundingClientRect();
  if (dir === 1 ? b.bottom > innerHeight + 2 : b.top < -2) return;
  e.preventDefault();
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView();
});

// A trackpad gesture can emit dozens of small deltas, a wheel just one.
// Keep touch native and leave oversized panels freely scrollable at high zoom.
let lastWheel = -Infinity,
  distance = 0,
  moved = false,
  lockedUntil = 0;
addEventListener(
  "wheel",
  (event) => {
    if (
      !event.cancelable ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY)
    )
      return;
    const now = performance.now();
    const delta =
      event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (now - lastWheel > 170) {
      distance = 0;
      moved = false;
    }
    lastWheel = now;
    const i = panels.findIndex((p) => p.getBoundingClientRect().bottom > innerHeight / 2);
    if (i < 0 || panels[i].clientHeight > innerHeight + 2) return;
    if (moved || now < lockedUntil) {
      event.preventDefault();
      return;
    }
    const dest = panels[i + Math.sign(delta)];
    if (!dest) return;
    event.preventDefault();
    if (Math.sign(distance) !== Math.sign(delta)) distance = 0;
    distance += delta;
    if (Math.abs(distance) < 36) return;
    moved = true;
    lockedUntil = now + (media.matches ? 130 : 490);
    dest.scrollIntoView();
  },
  { passive: false },
);
