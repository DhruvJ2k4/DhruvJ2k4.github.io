# Dhruv Jadav · Product engineering

[![Dhruv Jadav, audio, data and applied AI](img/preview.jpg)](https://dhruvj2k4.github.io/)

**[Open the portfolio](https://dhruvj2k4.github.io/)** · [Research and experiments](https://dhruvj2k4.github.io/lab/)

Pluck a string on the illustrated guitar, move the close of a trading day, review a revision or follow the evidence behind an AI answer.

## Inside the demonstrations

| Case | What runs in the browser |
|---|---|
| [ElectricGuitar101](https://dhruvj2k4.github.io/work/guitar/) | Synthesize a string and estimate its pitch locally. The detail page also accepts opt-in microphone input. |
| [Market data](https://dhruvj2k4.github.io/work/market-data/) | Replay five fictional closes with an announcement date and an effective date. |
| [SquadWriter](https://dhruvj2k4.github.io/work/squadwriter/) | Compare two sample versions of one rule without opening the team workspace. |
| [AI systems](https://dhruvj2k4.github.io/work/ai-systems/) | Step through curated paths in a paper and evaluate a sample conversation. No inference service or user data is required. |
| [Lab](https://dhruvj2k4.github.io/lab/) | Explore recorded predictions from the loan and signing projects and run a simplified landmark classifier locally. |

## Run locally

Serve the repository root so the absolute URLs resolve the same way as on GitHub Pages.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. No install, API keys or build step.

- [instrument.js](instrument.js) connects the illustration to [audio synthesis](core.js) and [McLeod pitch detection](pitch.js).
- [main.js](main.js) handles the case interactions, visibility and legacy deep links.
- [labs.js](labs.js) draws the wave, lending outcomes and test clips with [field.js](field.js) and [recorded.js](recorded.js).
- Each case lives in its own directory under [work](work). GitHub Pages serves the root of `main`.

For a quick check, play the A string, step from Tuesday to Friday, compare the two revisions and select “Word order” in the paper example. Try keyboard-only navigation and reduced motion as well.

Mona Sans and Spline Sans Mono are distributed under the SIL Open Font License. See [fonts](fonts).

### Browser checks

The optional [Playwright checks](tests/portfolio.py) start a temporary local server and exercise the interactions at five widths, including reduced motion.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/portfolio.py
```
