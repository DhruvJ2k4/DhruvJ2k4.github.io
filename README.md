# Dhruv Jadav · Applied AI and product

[![Dhruv Jadav and an orange handset surrounded by code](img/preview.jpg)](https://dhruvj2k4.github.io/)

I build AI systems and the test rigs that keep them honest. My [portfolio](https://dhruvj2k4.github.io/) opens with [how I work](https://dhruvj2k4.github.io/#notes) and ends with an [open invitation](https://dhruvj2k4.github.io/#contact).

## Inside the portfolio

- [Strum the source](https://dhruvj2k4.github.io/#open). The code guitar uses Karplus–Strong synthesis and a YIN detector. [Tune an A string](https://dhruvj2k4.github.io/work/guitar/) and compare pitch detectors on 180 GuitarSet recordings.
- [Split a share](https://dhruvj2k4.github.io/#market). Restate the same ₹100 across 30 shares, then [replay a market week](https://dhruvj2k4.github.io/work/market-data/) to see when an event becomes public.
- [Change the lead](https://dhruvj2k4.github.io/#calls). Four scripted examples illustrate the [two-agent evaluation harness](https://dhruvj2k4.github.io/work/conversation-lab/).
- [Explore a knowledge graph](https://dhruvj2k4.github.io/#pages). A curated example from a research paper shows how [semantic retrieval and entity relationships](https://dhruvj2k4.github.io/work/ai-systems/) fit together.
- [On my desk](https://dhruvj2k4.github.io/#prints) links directly to projects and the [interactive lab](https://dhruvj2k4.github.io/lab/). The lab uses local illustrations and synthetic data.

## Run locally

Serve the root just as GitHub Pages does from the `main` branch. No API keys or build step are needed.

```sh
python3 -m http.server 8090 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8090/). Hover over the handset to reveal the code. The homepage and Lab settle on one section at a time. Articles scroll freely. Follow any project title to its article. On the guitar, focus a string, use the arrow keys to choose a fret and press Enter to play.

The [browser checks](tests/portfolio.py) start a temporary server and exercise the main interactions, deep links, touch-sized viewports and reduced motion.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/portfolio.py
```

## How it’s made

The [handset](press/handset.py) is a procedural Blender model. The inspection layer reveals [source text](press/review.js) from Conversation Lab. The [guitar](press/fret.js) preserves the [original scene](https://github.com/DhruvJ2k4/DhruvJ2k4.github.io/tree/477dc5a). The rest uses HTML, SVG, Web Animations and local examples in [press](press/). The supporting pages live under [work](work/) and [lab](lab/).

Mona Sans and Spline Sans Mono use the [SIL Open Font License](fonts/). The ink effect draws on [Meng To’s guide](https://github.com/MengTo/Skills/tree/e822e1e038c94172ed35ecf986c81249795bb7a8/agent-skills/web-design/dither-ascii-ink-hover) under the [MIT license](press/ink-LICENSE.txt). The ASL print uses my [hand landmark diagram](https://github.com/DhruvJ2k4/ASL_alphabets/blob/main/.github/readme/how.svg).
