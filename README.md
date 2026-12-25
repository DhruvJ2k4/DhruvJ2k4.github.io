<p><a href="https://dhruvj2k4.github.io"><img src="img/preview.jpg" width="100%" alt="The opening of my site, with a guitar neck and the note A2 drawn out of source code"></a></p>

My site, where you can play with what I've built: **[dhruvj2k4.github.io](https://dhruvj2k4.github.io)**

Pluck a string, slide a sound wave until you find the note, or show my sign reader some rain and see which word it thinks that is. Every picture is drawn in the source code of the project it's about.

## How it works

There's no framework and no build step. To run it, start any small web server in this folder and open the address it prints:

```bash
python3 -m http.server
```

| Read first | What's in it |
|---|---|
| [`field.js`](field.js) | Turns light and dark into characters of source code, about 170 lines |
| [`pitch.js`](pitch.js) | The note detector from [ElectricGuitar101](https://github.com/DhruvJ2k4/ElectricGuitar101) |
| [`labs.js`](labs.js) | The three pieces to take apart: the wave, the loans and the sign reader |
| [`opener.js`](opener.js), [`core.js`](core.js) | The opening, and its five small demos |

## What's real and what isn't

| On the page | Where it comes from |
|---|---|
| The note you find | Worked out live in your browser, by the detector the guitar app uses. If you play your own guitar into it, the sound stays on your device |
| The loan numbers and the sign reader's answers | Recorded in December 2026 by running each project's own code. They're in [`recorded.js`](recorded.js) |
| The map of ideas | Drawn by hand, from one paper |
| The trading desk | Made up: the prices, the companies and the log. The project's code is private |

The fonts are [Mona Sans](https://github.com/github/mona-sans) and [Spline Sans Mono](https://github.com/SorkinType/SplineSansMono), both under the SIL Open Font License, which is in [`fonts/`](fonts).
