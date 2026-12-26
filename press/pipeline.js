const stages = [
  [
    "Start with a page",
    "PyPDFLoader reads page text and preserves the document it came from. Page boundaries give the reader somewhere to check an answer.",
    "PDF → source + page + text",
  ],
  [
    "Keep the address",
    "The recursive splitter groups text into overlapping passages. Each gets an ID used by both search paths.",
    "d01p0001c01 · document 1, page 1, chunk 1",
  ],
  [
    "Represent meaning",
    "MiniLM embeds each passage as a normalized vector. At search time the question goes through the same encoder.",
    "Text → 384 dimensions",
  ],
  [
    "Name the concepts",
    "A language model extracts entities in a structured format. The same entity can appear in several chunks.",
    "Transformer · position · embedding",
  ],
  [
    "Find similar passages",
    "FAISS finds vectors close to the question. Each result carries a score, text and source metadata.",
    "Question vector → nearest passages",
  ],
  [
    "Look up neighbors",
    "Neo4j links entities that appeared together. The query ranks direct neighbors by co-occurrence count and returns their source IDs.",
    "(a:Entity)-[:RELATED_TO]-(b:Entity)",
  ],
  [
    "Return to the paper",
    "The search agent supplies passages, entity links and IDs to the answer model. Check the cited section for the actual claim.",
    "§3.5 · Positional encoding carries order",
  ],
];
const boxes = [...document.querySelectorAll(".flowbox")];
// The two indexes share ingestion, then run on separate branches.
const upstream = [[], [0], [0, 1], [0, 1], [0, 1, 2], [0, 1, 3], [0, 1, 2, 3, 4, 5]];
function inspectStage(index) {
  const i = (index + stages.length) % stages.length;
  pick(".flowbox", i);
  boxes.forEach((box, j) => box.classList.toggle("upstream", upstream[i].includes(j)));
  motion(boxes[i], [{ scale: "0.95" }, { scale: "1" }], 260);
  for (const wire of document.querySelectorAll(".flow svg path")) {
    motion(wire, [{ strokeDashoffset: 26 }, { strokeDashoffset: 0 }], 470);
  }
  ["stepTitle", "stepText", "stepSample"].forEach((key, k) => ($(key).textContent = stages[i][k]));
  $("stepNo").textContent = i + 1 + " / " + stages.length;
  $("prevStep").onclick = () => inspectStage(i - 1);
  $("nextStep").onclick = () => inspectStage(i + 1);
  motion($("stepDetail"), [{ opacity: 0.6 }, { opacity: 1 }], 160);
}
boxes.forEach((box, i) => (box.onclick = () => inspectStage(i)));
inspectStage(0);

// Index the two paraphrased passages locally. A passage contributes a
// single edge, and its endpoints remain visible while either edge uses them.
const excerpts = [...document.querySelectorAll(".bridge button")];
const hops = [...document.querySelectorAll(".bridge .hop")];
const vertices = [...document.querySelectorAll(".bridge .vertex")];
const claims = [
  ["No passages", "There’s no evidence left to say how the model represents order."],
  [
    "Only passage A",
    "We know why order matters. We can’t yet say where the signal enters the model.",
  ],
  [
    "Only passage B",
    "We know what gets added to the embedding. We’ve lost the reason the Transformer needs it.",
  ],
  [qs("#claim strong").textContent, qs("#claim p").textContent],
];
excerpts.forEach((button, index) => {
  button.onclick = () => {
    const adding = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(adding));
    const [a, b] = excerpts.map((el) => el.getAttribute("aria-pressed") === "true");
    const [title, detail] = claims[Number(a) + 2 * Number(b)];
    hops[index].classList.toggle("missing", !adding);
    if (adding) motion(hops[index], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 490);
    vertices.forEach((el, j) => el.classList.toggle("missing", ![a, a || b, b][j]));
    qs("#claim strong").textContent = title;
    qs("#claim p").textContent = detail;
    reveal($("claim"));
  };
});
