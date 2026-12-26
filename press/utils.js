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
