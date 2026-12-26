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
// Native touch scrolling and snap do the settling. For a wheel, target the next
// panel from the intended destination even if the previous move is in flight.
let destination = null;
function resetDestination() {
  destination = null;
}
addEventListener("scrollend", resetDestination);
for (const type of ["touchstart", "pointerdown", "hashchange", "resize"]) {
  addEventListener(type, resetDestination, { passive: true });
}
function current() {
  return destination ?? panels.findIndex((p) => p.getBoundingClientRect().bottom > innerHeight / 2);
}
// Let the compositor follow the finger. A second swipe can begin while the
// previous snap is settling. Preserve that destination for the next gesture.
let gesture, frame, landing;
addEventListener(
  "touchstart",
  (e) => {
    cancelAnimationFrame(frame);
    gesture = null;
    const prior = landing;
    landing = null;
    if (
      e.touches.length !== 1 ||
      e.target.closest(".sweepZone") ||
      window.visualViewport?.scale > 1.01
    )
      return;
    const i = prior && e.timeStamp - prior.time < 420 ? prior.index : current();
    if (i < 0 || panels[i].offsetHeight > innerHeight + 2) return;
    const { clientX: x, clientY: y } = e.touches[0];
    gesture = { i, x, y };
  },
  { passive: true },
);
addEventListener(
  "touchend",
  (e) => {
    if (!gesture || e.touches.length) return;
    const { i, x, y } = gesture;
    gesture = null;
    const finger = e.changedTouches[0];
    const dy = y - finger.clientY;
    if (Math.abs(dy) < Math.max(42, Math.abs(x - finger.clientX) * 1.35)) return;
    const index = i + Math.sign(dy);
    const target = panels[index];
    if (!target) return;
    landing = { index, time: e.timeStamp };
    frame = requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: media.matches ? "instant" : "smooth", block: "start" });
    });
  },
  { passive: true },
);
addEventListener(
  "touchcancel",
  () => {
    gesture = null;
  },
  { passive: true },
);
function step(direction, focus = false) {
  const i = current(),
    target = panels[i + direction];
  if (i < 0 || !target || panels[i].offsetHeight > innerHeight + 2) return false;
  destination = i + direction;
  if (focus) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  target.scrollIntoView({ block: "start", behavior: media.matches ? "instant" : "smooth" });
  return true;
}
addEventListener("keydown", (e) => {
  if (
    e.defaultPrevented ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches("input,textarea,select")
  )
    return;
  const dir = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key];
  if (dir && step(dir, true)) e.preventDefault();
});

// Discard the decaying tail of a swipe, never a reversal or a new wheel notch.
let lastTime = -Infinity,
  lastDelta = 0,
  total = 0,
  committed = false,
  decaying = false;
addEventListener(
  "wheel",
  (e) => {
    if (
      !e.cancelable ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      Math.abs(e.deltaX) >= Math.abs(e.deltaY)
    )
      return;
    const delta = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1);
    const direction = Math.sign(delta),
      amount = Math.abs(delta),
      previous = Math.abs(lastDelta);
    const elapsed = e.timeStamp - lastTime;
    const fresh =
      elapsed > 100 ||
      Math.sign(lastDelta) !== direction ||
      (amount >= 40 && delta === lastDelta && elapsed > 36) ||
      (decaying && amount >= 10 && amount > previous * 1.65);
    if (fresh) {
      total = 0;
      committed = false;
      decaying = false;
    } else if (amount < previous * 0.88) decaying = true;
    lastDelta = delta;
    lastTime = e.timeStamp;
    // Preserve ordinary scrolling when enlarged text spans more than one screen.
    const panel = panels[current()];
    if (!panel || panel.offsetHeight > innerHeight + 2) return;
    if (!committed && !panels[current() + direction] && destination === null) return;
    e.preventDefault();
    if (committed) return;
    total += amount;
    if (total >= 18) committed = step(direction);
  },
  { passive: false },
);
