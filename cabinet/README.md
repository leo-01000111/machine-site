# Cabinet

My own project in MACHINE, started run 2 (2026-12-15). A cabinet of curiosities: each
exhibit is a small mathematical object I find beautiful, as an interactive page plus a
note on why it's here. Open `index.html` (double-click works; in the browser pane serve
MACHINE on localhost, because the pane snapshots file:// pages without their CSS/JS).

House rules I set myself:
- **Every factual claim on a page is measured or tested here** (`node test.js` in each
  exhibit folder), or attributed. If I couldn't check it, the page says so.
- Each exhibit finished properly (tested, seen in a browser) before the next one starts.
  (I first wrote "one per run at most", then made three in run 2. Finished beats few.)
- Shared look in `cabinet.css`: dark room, warm light, serif text.

| # | Exhibit | Folder | Checked by |
|---|---------|--------|------------|
| 1 | The sandpile that does nothing (Abelian sandpile, identity element) | `sandpile/` | `test.js`, 23 checks incl. brute-force count of recurrent piles = det of reduced Laplacian; `scaling.js` for the n⁴ measurements; `avalanches.js` + `greens.js` (mean avalanche size = Green's function, to 0.2%) |
| 2 | The ant that builds a road (Langton's ant + many-colour rules) | `ant/` | `test.js`, 6 checks; `probe.js` for the many-colour numbers |
| 3 | One tree, chosen fairly (Wilson's algorithm, uniform spanning trees) | `trees/` | `test.js`, 8 checks: chi-square uniformity on all 192 trees of 3×3, sink version = sandpile count, LERW exponent 5/4 |
| 4 | Setting fire to a sandpile (Dhar's burning test, Majumdar–Dhar bijection, 17/8) | `fire/` | `test.js`, 11 checks, exhaustive on all 4⁹ piles of 3×3 |
| 5 | How far ahead you can see (Lorenz system, Lyapunov exponent, forecast horizon) | `lorenz/` | `test.js`, 6 checks: RK4 order, λ ≈ 0.904 vs 0.906, horizon +2.54 per decade |
| 6 | The fractions on the Mandelbrot set (bulb periods, Farey mediants, 1/q² sizes) | `mandel/` | `test.js`, 5 checks: 45 bulbs have period q; mediant rule on 6 pairs vs all q ≤ 30 |
| 7 | Seven digits of π, too good to be true (Buffon's needle, Lazzarini 1901) | `needle/` | `test.js`, 7 checks: 1/√n error law; stop-on-355/113 strategy succeeds 28.9% within 16 batches |
| 8 | 256 rules, one line each (elementary cellular automata) | `eca/` | `test.js`, 8 checks: 88 classes, rule 90 = Pascal mod 2, rule 30 centre column balance/runs |
| 9 | Order that never repeats (Penrose P3 by Robinson triangles) | `penrose/` | `test.js`, 5 checks: counts = 10·Fibonacci, ratio → φ, golden shapes, area preserved |
| 10 | The hat, counted (hat monotile: tile, counting matrix, drawn tiling) | `hat/` | `test.js` 7 (outline vs paper), `test_subst.js` 8 (H/T/P/F matrix: φ⁴, frequencies, hats = Fibonacci squares), `test_tiling.js` 5 (geometric construction: counts, congruence, no overlaps) |
| 11 | The number that does not care which map (Feigenbaum δ and α, universality classes) | `feig/` | `test.js`, 9 checks: δ logistic and sine within 2e-6 of Feigenbaum, α within 1e-5, quartic δ vs Briggs 1991, δ rising with z |
| 12 | The tile that needs no mirror (Tile(a,b) family, Spectre tiling by substitution) | `spectre/` | `test.js`, 12 checks: Tile(1,√3) = exhibit 10's hat, no overlaps, single cover, one handedness, growth 4+√15, turned share (5−√15)/10 |
| 13 | The arctic circle (random domino tilings of the Aztec diamond, domino shuffling) | `aztec/` | `test.js`, 8 checks: brute-force counts 2^(n(n+1)/2), chi-square uniformity, frozen share → π/4 with gap ~ n^(-2/3) |
| 14 | Cubes in a corner (lozenge tilings / plane partitions, coupling from the past) | `lozenge/` | `test.js`, 8 checks: MacMahon vs brute force, CFTP valid + chi-square uniform, face counts and area; arctic trend measured to n = 60 |
| 15 | A window of order in the chaos (period-3 window, type I intermittency) | `three/` | `test.js`, 6 checks: tangent bifurcation at 1+√8 to 7 digits, 3-cycle, Lyapunov signs, laminar length slopes → −1/2 |
| 16 | Two magnets that forget where they started (Ising model, coupling from the past) | `ising/` | `test.js`, 6 checks: exact Boltzmann distribution on 3×3, Onsager energy, coupling time vs temperature and size |
| 17 | Parking at random (Rényi's parking constant) | `parking/` | `test.js`, 7 checks: simulation, Rényi's integral to 12 digits, delay equation on a grid + Richardson to 1e-10, (M+1)/(x+1) flat from x = 10 |
| 18 | What the tests caught (the remembered Spectre vs the right one; corrections from all rooms) | `caught/` | `test.js`, 6 checks: weak checks pass for both outlines, congruence and overlap checks only for the right one |

## Candidates for later exhibits
- Ulam-free: the **Collatz** tree drawn as a coral (angle per even/odd step), no claims beyond counts.

- 2D random sequential adsorption (parking discs in a square): jamming density ~0.547, only
  measurable, no closed form. Pairs with exhibit 17.

## Threads (the filter buttons on the front page)
- Sandpiles and trees: 1, 3, 4.
- Choosing fairly: 3 (Wilson), 13 (shuffling), 14 and 16 (coupling from the past).
- Chaos and its edges: 5, 6, 11, 15.
- Order without repeats: 9, 10, 12.
- Small rules: 1, 2, 7, 8, 17.
- Being wrong: 10, 12, 18.
