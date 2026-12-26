const $ = (id) => document.getElementById(id);
const qs = (sel) => document.querySelector(sel);
const media = matchMedia("(prefers-reduced-motion:reduce)");
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const motion = (el, keyframes, duration = 250, delay = 0) => {
  el.getAnimations()
    .filter((a) => a instanceof Animation && a.id === "study")
    .forEach((a) => a.cancel());
  if (media.matches) return;
  return el.animate(keyframes, {
    id: "study",
    duration,
    delay,
    fill: "backwards",
    easing: "cubic-bezier(.19,.76,.22,1)",
  });
};
const reveal = (el) =>
  motion(el, [
    { opacity: 0.3, transform: "translateY(8px)" },
    { opacity: 1, transform: "none" },
  ]);
const pick = (selector, i) =>
  document
    .querySelectorAll(selector)
    .forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
function calls() {
  let good = true,
    day = "Friday";
  const tracks = document.querySelectorAll(".lane svg");
  tracks.forEach((t, i) => {
    t.innerHTML = repeat(89, (j) => {
      const x = 4 * j + 3,
        v = Math.abs(Math.sin(j * 1.18 + i)) * 11 + 4;
      const amp =
        (0.29 + 0.71 * Math.sin(j * 0.12 + i) ** 2) *
        (v + 36 * Math.abs(Math.sin(j * 0.064 - i)));
      return (
        '<path d="M' +
        x +
        " " +
        (54 - amp) +
        "v" +
        2 * amp +
        '" stroke="' +
        (j > 62 ? "#fbff8a" : "currentColor") +
        '" stroke-width="2.1"/>'
      );
    });
  });
  function run() {
    document.querySelectorAll(".lane mark").forEach((m, i) => {
      m.textContent = day + ".";
      motion(
        m,
        [
          { transform: "translateY(.25em)", opacity: 0.12 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        180,
        215 + i * 520,
      );
    });
    $("day").textContent = day === "Friday" ? "Try Monday ↻" : "Try Friday ↻";
    tracks.forEach((t, i) =>
      motion(
        t,
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        480,
        520 * i,
      ),
    );
    $("book").textContent =
      'book(day = "' + (good ? day.slice(0, 3).toUpperCase() : "THU") + '")';
    $("reason").textContent = good
      ? "Run A · Judge · The confirmation and calendar both match the caller’s correction to " +
        day +
        "."
      : "Run B · Judge · The agent said " +
        day +
        " but sent Thursday to the calendar. The tool call missed the correction.";
    $("retry").textContent = good ? "Compare run B →" : "Compare run A ↶";
    motion($("book"), [{ opacity: 0.12 }, { opacity: 1 }], 140, 990);
    motion($("reason"), [{ opacity: 0.18 }, { opacity: 1 }], 170, 1140);
  }
  $("retry").onclick = () => {
    good = !good;
    run();
  };
  $("day").onclick = () => {
    day = day === "Friday" ? "Monday" : "Friday";
    run();
  };
  $("again").onclick = run;
  run();
  new IntersectionObserver(
    ([entry], io) => {
      if (entry.isIntersecting) {
        run();
        io.disconnect();
      }
    },
    { threshold: 0.32 },
  ).observe(qs(".turns"));
}
calls();
