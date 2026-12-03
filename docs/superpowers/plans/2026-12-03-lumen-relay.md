# Lumen Relay Implementation Plan

**Goal:** Ship an English, tap-to-play browser puzzle.

**Architecture:** Handcrafted sectors and pure beam rules feed an SVG board over accessible HTML buttons. Only static assets deploy to the host.

**Tech Stack:** HTML, CSS, JavaScript modules, Node test runner.

- [x] Design four distinct, solvable puzzles and factor out beam traversal.
- [x] Implement keyboard/touch controls, hints, undo, restart and a campaign finish.
- [ ] Verify rules, complete browser games, then publish and smoke-test the isolated origin.
