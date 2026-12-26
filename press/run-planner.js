// A local count of a balanced comparison. Each agent model gets a separate run.
const controls = ["people", "cases", "reps"].map($);
function countCalls() {
  const [people, cases, reps] = controls.map((el) => {
    $(el.id + "N").value = el.value;
    return el.valueAsNumber;
  });
  const rows = people * cases;
  $("numRuns").value = (2 * rows * reps).toLocaleString("en-US");
  $("summary").textContent =
    rows +
    " " +
    (rows === 1 ? "configuration" : "configurations") +
    " × " +
    reps +
    " " +
    (reps === 1 ? "repeat" : "repeats") +
    " × 2 models";
}
controls.forEach((el) => (el.oninput = countCalls));
countCalls();
