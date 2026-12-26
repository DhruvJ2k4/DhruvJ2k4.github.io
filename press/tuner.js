(() => {
  const slider = document.getElementById("cents");
  const needle = document.getElementById("needle");
  const direction = document.getElementById("direction");
  const frequency = document.getElementById("frequency");
  function update() {
    const c = Number(slider.value);
    const hz = 110 * 2 ** (c / 1200);
    const flat = c < 0;
    const ready = Math.abs(c) <= 3;
    needle.setAttribute("transform", "rotate(" + 1.2 * c + ")");
    needle.style.fill = ready ? "#bdfcc2" : "#ff6036";
    frequency.textContent = hz.toFixed(2) + " Hz  /  " + (c > 0 ? "+" : "") + c + " cents";
    direction.textContent = ready ? "In tune" : flat ? "Tighten a little" : "Loosen a little";
    slider.setAttribute("aria-valuetext", frequency.textContent + ", " + direction.textContent);
  }
  slider.oninput = update;
  update();
})();
