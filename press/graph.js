// Each row pairs an excerpt location with the entity chain it supports.
const graphChoices = [
  [
    "§3.2",
    "Self-attention",
    "Each token can attend to other positions in the sequence.",
    "Self-attention → encoder → context",
    "Surrounding words can change how a word is represented.",
  ],
  [
    "§3.5",
    "Position",
    "A positional signal is added to each input embedding.",
    "Word order → position → embedding",
    "Each input carries information about both meaning and order.",
  ],
  [
    "§6.1",
    "WMT 2014",
    "The paper reports an English-to-German translation result.",
    "Translation → WMT 2014 → BLEU",
    "The large Transformer scored 28.4 BLEU on this task.",
  ],
];
const mapNodes = [...document.querySelectorAll(".map button")];
const paths = [...document.querySelectorAll(".routes path")];
function followTopic(i) {
  pick(".map button", i);
  paths.forEach((p, j) => p.classList.toggle("selected", j === i));
  ["paperSection", "entity", "passage", "relation", "answer"].forEach(
    (id, k) => ($(id).textContent = graphChoices[i][k]),
  );
  motion(qs(".evidencePath"), [{ opacity: 0.65 }, { opacity: 1 }], 130);
}
mapNodes.forEach((button, i) => {
  button.onclick = () => followTopic(i);
  button.onkeydown = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
    mapNodes[next].focus({ preventScroll: true });
    followTopic(next);
  };
});
followTopic(0);
