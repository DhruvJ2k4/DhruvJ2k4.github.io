# On the Line · Dhruv Jadav

[![An orange telephone reveals code from the conversation review client](img/preview.jpg)](https://dhruvj2k4.github.io/)

I’m a product engineer working mostly in voice AI. I build tools to catch the moment an agent says “Friday” and books Thursday.

**[Replay the call](https://dhruvj2k4.github.io/work/conversation-lab/)** · [Open my portfolio](https://dhruvj2k4.github.io/) · [Read how I work](https://dhruvj2k4.github.io/#notes)

## Inside the portfolio

- [Strum the source](https://dhruvj2k4.github.io/#open). The original code guitar uses Karplus–Strong synthesis and a YIN detector. The [guitar lab](https://dhruvj2k4.github.io/work/guitar/) also offers opt-in microphone input.
- [Split a share](https://dhruvj2k4.github.io/#market). Reproduce the ALPHA test series, then [move the market close](https://dhruvj2k4.github.io/work/market-data/) to see when an event becomes knowable.
- [Test a voice agent](https://dhruvj2k4.github.io/work/conversation-lab/). Change the requested day and compare two tool calls. Both examples use scripted exchanges and illustrative judgments.
- [Connect two sources](https://dhruvj2k4.github.io/#pages). Follow a conversation ID between a client and a database schema. The [paper example](https://dhruvj2k4.github.io/work/ai-systems/) follows three hand-curated paths through a research paper.
- [Pick up a print](https://dhruvj2k4.github.io/#prints). Try nine smaller projects, including [SquadWriter](https://dhruvj2k4.github.io/work/squadwriter/) and the [research lab](https://dhruvj2k4.github.io/lab/).

## Run locally

Serve the root just as GitHub Pages does from the `main` branch. No API keys or build step are needed.

```sh
python3 -m http.server 8090 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8090/). Try the handset’s inspection control, change a caller’s request, and compare runs. On the guitar, focus a string, use the arrow keys to choose a fret and press Enter to play.

The [browser checks](tests/portfolio.py) start a temporary server and exercise the main interactions, deep links, touch-sized viewports and reduced motion.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/portfolio.py
```

## How it’s made

The [handset](press/handset.py) is a procedural Blender model. The inspection layer reveals [source text](press/review.js) from Conversation Lab. The [guitar](press/fret.js) preserves the [original scene](https://github.com/DhruvJ2k4/DhruvJ2k4.github.io/tree/477dc5a). The rest uses HTML, SVG, Web Animations and local examples in [press](press/). The supporting pages live under [work](work/) and [lab](lab/).

Mona Sans and Spline Sans Mono use the [SIL Open Font License](fonts/). The ink effect draws on [Meng To’s guide](https://github.com/MengTo/Skills/tree/e822e1e038c94172ed35ecf986c81249795bb7a8/agent-skills/web-design/dither-ascii-ink-hover) under the [MIT license](press/ink-LICENSE.txt). The ASL print uses my [hand landmark diagram](https://github.com/DhruvJ2k4/ASL_alphabets/blob/main/.github/readme/how.svg).
