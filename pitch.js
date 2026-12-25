// The detector the guitar app uses, from ElectricGuitar101, app/lab/_dsp/pitch.ts
// (the McLeod Pitch Method, McLeod & Wyvill 2005). Same steps, and it also hands
// back the whole curve so the page can draw it.
(() => {
  function parabolic(arr, i) {
    if (i <= 0 || i >= arr.length - 1) return i;
    const a = arr[i - 1], b = arr[i], c = arr[i + 1];
    const d = a - 2 * b + c;
    return d === 0 ? i : i + (a - c) / (2 * d);
  }
  /** Samples needed to hear a lowest note: two of its periods. */
  const frameLengthFor = (sampleRate, minFreq = 70) => 2 * Math.ceil(sampleRate / minFreq);

  function listen(frame, sampleRate, { minFreq = 70, maxFreq = 1400, k = 0.9 } = {}) {
    const N = frame.length;
    const tauMax = Math.min(Math.floor(sampleRate / minFreq), N - 1);
    const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
    const n = new Float32Array(tauMax + 2); // how well the copy fits at each distance, -1 to 1
    let m = 0;
    for (let j = 0; j < N; j++) m += 2 * frame[j] * frame[j];
    for (let tau = 0; tau <= tauMax + 1 && tau < N; tau++) {
      let r = 0;
      for (let j = 0; j < N - tau; j++) r += frame[j] * frame[j + tau];
      n[tau] = m > 0 ? (2 * r) / m : 0;
      const a = frame[N - 1 - tau], b = frame[tau];
      m -= a * a + b * b;
    }
    // the top of each hill after the curve first drops below zero
    const peaks = [];
    let t = 1;
    while (t < tauMax && n[t] > 0) t++;
    let inLobe = false, best = -1;
    for (; t <= tauMax; t++) {
      if (n[t] > 0) {
        if (!inLobe) (inLobe = true), (best = t);
        else if (n[t] > n[best]) best = t;
      } else if (inLobe) {
        inLobe = false;
        peaks.push(best);
      }
    }
    if (inLobe && best > 0 && best < tauMax) peaks.push(best);
    const valid = peaks.filter((p) => p >= tauMin);
    let highest = 0;
    for (const p of valid) highest = Math.max(highest, n[p]);
    if (!valid.length || highest < 0.5) return { curve: n, tauMax, peaks: valid, chosen: 0, freq: 0 };
    // the first hill nearly as high as the highest one
    const chosen = valid.find((p) => n[p] >= k * highest);
    return { curve: n, tauMax, peaks: valid, chosen, freq: sampleRate / parabolic(n, chosen) };
  }
  window.Pitch = { listen, frameLengthFor };
})();
