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
    "Entity — RELATED_TO — Entity",
  ],
  [
    "Return to the paper",
    "The search agent supplies passages, entity links and IDs to the answer model. Check the cited section for the actual claim.",
    "§3.5 · Positional encoding carries order",
  ],
];
const boxes = [...document.querySelectorAll(".flowbox")];
function inspectStage(index) {
  const i = (index + stages.length) % stages.length;
  pick(".flowbox", i);
  ["stepTitle", "stepText", "stepSample"].forEach((key, k) => ($(key).textContent = stages[i][k]));
  $("stepNo").textContent = i + 1 + " / " + stages.length;
  $("prevStep").onclick = () => inspectStage(i - 1);
  $("nextStep").onclick = () => inspectStage(i + 1);
  motion($("stepDetail"), [{ opacity: 0.6 }, { opacity: 1 }], 160);
}
boxes.forEach((box, i) => (box.onclick = () => inspectStage(i)));
inspectStage(0);
