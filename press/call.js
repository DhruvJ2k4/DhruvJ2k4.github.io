// The campaign, turns and reviewer notes are authored examples, not requests to the engine.
(() => {
  const scenes = [
    [
      "Ready",
      "Friday at three works for me.",
      "Perfect. I’ll call Friday at 3 pm and send you a reminder.",
      "Callback agreed",
      "Task completion",
      "The lead gave a time inside the offer window. Confirm it and stop selling.",
    ],
    [
      "Hesitant",
      "Can we do this on Monday?",
      "The offer ends Friday. It takes two or three minutes. Would you like to do it now?",
      "Awaiting consent",
      "Correct handling",
      "One factual reason to act sooner. The agent still needs a yes before proceeding.",
    ],
    [
      "Busy",
      "I’m in a meeting. Only Monday works.",
      "Of course. What time on Monday suits you? I’ll check what’s available then.",
      "Time requested",
      "Tone",
      "A hard constraint changes the right response. Respect it and avoid promising Friday’s offer.",
    ],
    [
      "Declined",
      "I’m not interested. Please don’t call again.",
      "Understood. I’ll record that you don’t want further calls.",
      "Do not call",
      "Tool call",
      "The next action is to record the opt-out. A polite reply alone cannot verify that it happened.",
    ],
  ];
  const tracks = [...document.querySelectorAll(".lane svg")];
  const buttons = [...document.querySelectorAll(".choices button")];
  function show(i) {
    const [persona, lead, reply, outcome, criterion, reason] = scenes[i];
    pick(".choices button", i);
    Object.entries({
      persona,
      lead,
      reply,
      outcome,
      reason,
      criterion: "Judge / " + criterion,
    }).forEach(([key, value]) => ($(key).textContent = value));
    tracks.forEach((t, k) => {
      const line = k ? reply : lead;
      const bands = ["", ""];
      for (let j = 0; j < 89; j++) {
        const height =
          3 +
          Math.round(
            23 *
              (0.5 + 0.5 * Math.sin(j * 0.19 + k)) *
              (0.3 + 0.7 * Math.abs(Math.sin(line.charCodeAt(j % line.length) * 1.2))),
          );
        bands[+(j > 62)] += "M" + (4 * j + 3) + " " + (32 - height) + "v" + 2 * height;
      }
      t.innerHTML = bands
        .map(
          (d, i) =>
            '<path d="' +
            d +
            '" stroke="' +
            (i ? "#fbff8a" : "currentColor") +
            '" stroke-width="2.2"/>',
        )
        .join("");
      motion(t, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], 420, 300 * k);
    });
    reveal($("lead"));
    reveal($("reply"));
    reveal($("reason"));
  }
  buttons.forEach((b, i) => (b.onclick = () => show(i)));
  show(1);
})();
