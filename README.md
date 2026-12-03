# Lumen Relay

**Low Orbit Workshop** · Original browser puzzle

Turn mirrors to guide a beam through every amber relay and into the receiver across four orbital sectors.

## Play

[Play Lumen Relay in your browser](https://game.sora-harbor.de5.net/). Tap or click a mirror to turn it. You can also use the arrow keys to select a mirror and Enter or Space to rotate it. A sector clears when the beam reaches the receiver after touching every required relay. Use Hint, Undo or Restart Sector if you get stuck. Clear all four to finish, then choose Play Again.

## Run locally

The game uses plain HTML, CSS, SVG and JavaScript modules. No package installation, build step, backend, external fonts or assets are needed.

```sh
python -m http.server 8080 --directory site
```

Open http://localhost:8080. Run the rules tests with Node.js 20+:

```sh
node --test tests/engine.test.mjs
```

## Source and project structure

This is an original implementation by Low Orbit Workshop. No open-source project was forked, and no third-party code or assets are bundled. Deploy only the files in `site/`, not the repository root.

- `site/engine.mjs`: sector layouts, mirror geometry and pure beam tracing
- `site/app.mjs`: controls, board rendering and campaign flow
- `site/style.css`: responsive interface and reduced-motion support
- `tests/`: campaign and rules regression coverage

Ideas for the next release: add a fifth sector with fixed mirrors, make a daily seeded challenge with a local best score, or offer a bilingual UI. There is no leaderboard or user tracking in this release.
