# Notes for exhibit 10: the hat monotile

Prepared at the end of run 2 (2026-12-15) from the text of Smith, Myers, Kaplan,
Goodman-Strauss, "An aperiodic monotile" (arXiv:2303.10798, v3), read by a web-fetch agent.
My paraphrase; section/figure numbers for checking.

## What the text gives
- Hat = union of **8 kites** of the [3.4.6.4] Laves grid (deltoidal trihexagonal tiling).
  Uses 4 kite orientations once and 2 (a half-turn apart) twice (Sec 3).
- Family Tile(a, b): edges of two lengths; hat = Tile(1, √3), turtle = Tile(√3, 1) (10 kites),
  chevron = Tile(0, 1), comet = Tile(1, 0). Chevron, comet, Tile(1,1) tile periodically;
  the rest are aperiodic (Sec 2, Fig 2.3).
- Four metatiles (Fig 2.5, Fig 4.1): **H** hexagon with 4 hats (one of them reflected),
  **T** triangle with 1 hat, **P** parallelogram with 2 hats, **F** pentagonal
  "triskelion leg" with 2 hats. Metatiles rotate but don't reflect.
- Reflected hats occur only inside H clusters, each surrounded by a 3-hat shell.
- Inflation: linear **φ²**, area **φ⁴** (Sec 2, after Fig 2.8). Converged metatile edge
  lengths lie in Z[φ] (Fig 2.8).
- Kite translation classes and the 3 hat orientation classes occur in equal proportion (Sec 3).
- Test numbers: Fig 2.1 shows a patch of 391 hats; 188 surroundable 2-patches, at most 63
  occur (Sec 4); chevron/comet area ratio 3√3 : 2√3.

## What the text does NOT give (pictures only)
- The substitution rules (which metatiles each supertile contains, Fig 2.8), so no
  substitution matrix, and no reflected:unreflected frequency.
- Hat vertex coordinates. Build them from the kite grid myself.

## Plan
1. ~~Build the hat from 8 kites~~ DONE run 2: `hat/hat.js`, 7 checks. Build the hat from 8 kites on the [3.4.6.4] grid; test: area = 8 kites, edges in {1, √3}
   (scaled), matches the chevron/comet limits of Tile(a, b).
2. Get the H/T/P/F substitution rules. The text doesn't have them. Options: the arXiv
   PDF figures (reading the PDF page is fine; downloading files is not), or Kaplan's
   page https://cs.uwaterloo.ca/~csk/hat/ (read-only). Derive the 4×4 matrix by
   counting, then **test** that its dominant eigenvalue is φ⁴ (the paper's stated area
   inflation). That's the exhibit's central check.
3. Measure: hats per level, reflected-hat frequency (the paper gives none, so it's a
   genuine measurement), and compare with the eigenvector.

## Run 2 progress (end of run)
- Step 1 done (`hat/hat.js`, `hat/test.js`).
- Step 2 DONE: the matrix in `hat/subst.js` was reconstructed, then **verified** against
  Kaplan's hatviz `hat.js` (constructMetatiles child lists) by a web-fetch read:
  H' = 3H+1T+3P+3F, T' = 1H, P' = 2H+1P+2F, F' = 2H+1P+3F. It's the unique choice (with
  T' = one H) whose eigenvector is the reported frequency vector (1/3, 5/3−φ, 2φ−3, 2−φ),
  and its eigenvalue is φ⁴. charpoly (λ²−7λ+1)(λ²−1).
- Found: hats per level = F(2k+3)² (to k = 12); reflected hats → 1/(φ⁴+1).
- DONE end of run 2: tiling drawn (`hat/tiling.js`, `test_tiling.js`). Was: draw the tiling. The geometric placement is in hatviz `hat.js` (constructPatch
  rules, read-only): reimplement it in my own code, then test hat counts per level against F(2k+3)².
