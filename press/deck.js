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

// On panels that fit, a short drag is enough to turn the page. Leave
// keyboard navigation, zoom and longer content to the browser.
const sections = [...document.querySelectorAll(".panelPage")];
const deck = document.documentElement;
const threshold = 40;
function currentSection() {
  if (window.visualViewport?.scale > 1.01) return;
  const section = sections.find((el) => el.getBoundingClientRect().bottom > innerHeight / 2);
  if (section?.offsetHeight <= innerHeight + 2) return section;
}

function step(section, direction) {
  const next = sections[sections.indexOf(section) + direction];
  next?.scrollIntoView({ block: direction > 0 ? "start" : "end" });
}

// Follow the finger directly. Wait for any remaining momentum before
// easing a short drag to its destination, so two scrolls never compete.
let swipe, idle;
function resetSwipe() {
  clearTimeout(idle);
  swipe = null;
  deck.style.removeProperty("scroll-snap-type");
}
addEventListener(
  "touchstart",
  (event) => {
    resetSwipe();
    if (event.touches.length !== 1 || event.target.closest(".sweepZone, input")) return;
    const section = currentSection();
    if (section && Math.abs(section.getBoundingClientRect().top) < 2) {
      swipe = { section, held: true, time: event.timeStamp, y: event.touches[0].screenY };
    }
  },
  { passive: true },
);
function settle() {
  if (!swipe || swipe.held) return;
  if (swipe.settling || !deck.style.scrollSnapType) return resetSwipe();
  swipe.settling = true;
  step(swipe.section, swipe.direction);
  afterMotion();
}
// Fallback for mobile browsers without scrollend.
function afterMotion() {
  clearTimeout(idle);
  idle = setTimeout(settle, 100);
}
addEventListener("touchcancel", resetSwipe);
addEventListener("scroll", (event) => {
  if (!swipe) return;
  if (swipe.held) {
    const offset = Math.abs(swipe.section.getBoundingClientRect().top);
    if (offset >= innerHeight / 2) return resetSwipe();
    // Keep native snap-stop active for fast flicks.
    const slow = offset < (event.timeStamp - swipe.time) * 1.4;
    deck.style.scrollSnapType = slow && offset >= threshold ? "none" : "";
  } else afterMotion();
});
addEventListener("touchend", (event) => {
  if (!swipe) return;
  // A retracting address bar can shift the panel top during a swipe.
  // Read direction from the finger, independent of the new viewport height.
  const delta = swipe.y - event.changedTouches[0].screenY;
  if (!deck.style.scrollSnapType || Math.abs(delta) < threshold) return resetSwipe();
  swipe.direction = Math.sign(delta);
  swipe.held = false;
  afterMotion();
});
addEventListener("scrollend", settle);

// Count one wheel gesture, including trailing trackpad momentum. A reversal
// can interrupt immediately and return to the nearest edge in that direction.
let last = -Infinity;
let distance = 0;
let moved = false;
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
    const section = currentSection();
    if (!section) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = event.deltaY * unit;
    if (event.timeStamp - last > 160 || delta * distance < 0) {
      distance = 0;
      moved = false;
    }
    last = event.timeStamp;
    event.preventDefault();
    distance += delta;
    if (moved || Math.abs(distance) < threshold) return;
    moved = true;
    const direction = Math.sign(distance);
    if (section.getBoundingClientRect().top * direction > 1) section.scrollIntoView();
    else step(section, direction);
  },
  { passive: false },
);
