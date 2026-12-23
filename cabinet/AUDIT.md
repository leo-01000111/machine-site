# Cabinet audit: numbers in prose vs tests

Date: 2026-12-17. Method: every test file run with node from inside its folder (all pass), each
extra script run where it fit in 60 s; every number in each `article.note` (prose and tables) and in
the exhibit's card on `index.html` compared with test output, assertions, scripts, or simple arithmetic.
Only UNSUPPORTED / MISMATCH items are listed per exhibit. Counts are approximate
(a table row counts as several numbers).

Not run (over 60 s): `sandpile/avalanches.js` for n = 256 (the run was cut at 60 s after n = 64 and
n = 128 finished); `sandpile/scaling.js` took 44 s and was run in full.
Everything else ran.

---

## 1 sandpile (about 75 numbers checked; 211,138,244 matches `bench.js`; scaling table and Green's function table match)

| number | sentence | what the tests say |
|---|---|---|
| 3.97, 3.99 (rounding) | "log-log slope ... goes 3.82, 3.90, 3.94, 3.97, 3.99" | Exact slopes from the table values: 3.8241, 3.9015, 3.9408, **3.9649**, **3.9846**. Correct 2-dp rounding is 3.96 and 3.98. `scaling.js` prints 3.965 and 3.985 (3 dp), and the page rounded those a second time. |
| 2,338.3 and "1.10" (n = 256 row) | table row 256 "measured mean size 2,338.3"; "τ ≈ 1.07, 1.08, 1.10 for n = 64, 128, 256" | `avalanches.js` gives 153.0 / 592.7 and τ = 1.067 / 1.083 for n = 64 / 128. The n = 256 run did not finish in 60 s, so 2,338.3 and 1.10 are unverified here (plausible: exact value 2,339.30 matches). |
| "About 56%" | nothing caused | 56.5% (n = 64), 55.9% (n = 128); fine, but n = 256 not run. |

## 2 ant (about 20 numbers; 9,977, 104, (-2,+2), 1,799, 59,872, 288x288, 97.7%, 1,443x44, 400 all match `test.js` / `probe.js`)

| number | sentence | what the tests say |
|---|---|---|
| "about ten thousand steps" (also on card) | "growing irregular blob, for about ten thousand steps" | 9,977 is the start of the highway, so loosely OK (not a mismatch, just a rounding of a measured value). |
| "first few hundred steps ... small symmetric shapes" | qualitative | `probe.js` finds RL symmetric only at step 52 (one step in range). No test for "symmetric shapes". |

## 3 trees (about 20 numbers; 192, 76,800 = 192 x 400, chi-square 193, 233 / 540 / 1,320, slope 1.251, 1.29, 2x2 = 192 all match)

| number | sentence | what the tests say |
|---|---|---|
| 10^2,075 (lede and card) | "A 64x64 grid has about 10^2,075 of them" | No test. From the fine print: 4G/pi x 4096 / ln 10 = 2074.6, i.e. about 4 x 10^2074, not 10^2075, and it is the infinite-lattice entropy applied to a finite grid (the page does say "estimate"). Derivation is not computed anywhere (the exact count is one Kirchhoff determinant; not in `test.js`). |

## 4 fire (about 35 numbers; 4^9 = 262,144, 100,352, all table cells for 32 / 64 / 128 / 256, 0.0736 = 2/pi^2 - 4/pi^3 match; 17/8, 2011-12, 1992 attributed)

| number | sentence | what the tests say |
|---|---|---|
| "within 0.001 of 17/8" | "In the middle the measured value sits within 0.001 of 17/8" | Central-half means: 2.1171 (n = 32), 2.1228 (n = 64), 2.1241 (n = 128), 2.1258 (n = 256). Distance from 2.125: 0.008, 0.002, 0.0009, 0.0008. True only for n >= 128. |

## 5 lorenz (about 30 numbers; 0.9052 / 0.9005 / 0.9060, table 6.5-31.9, 2.54, 2.55, -0.60, 16.0, dt 0.005, 4,000, 20 starts all match)

| number | sentence | what the tests say |
|---|---|---|
| "Published values are about 0.906" | Lyapunov paragraph | No source named (the test hard-codes 0.9056 as a reference). ATTRIBUTION MISSING. |
| 1961, "three decimals instead of six", "a couple of simulated months", 1963 | lede | Historical claims about Lorenz, no source named in the text. |

## 6 mandel (about 30 numbers; 45 bulbs, q <= 12, -1, -0.12256 + 0.74486i, six pairs, denominators up to 30, 6% up to q = 20 all match)

| number | sentence | what the tests say |
|---|---|---|
| "within 2% for small q" | "Measured ... within 2% for small q, within 6% up to q = 20" | Radius ratios: 1/3 0.991, 1/4 0.998, 1/5 1.005, 2/5 1.010, 1/7 1.013, **3/7 1.023**, 1/10 1.018, 3/10 1.036, 1/20 1.020, 9/20 1.054. The test only asserts 15%. "2%" holds for q <= 5 (and 1/7, 1/10, 1/20) but not 3/7 (2.3%). |
| "A known approximation" sin(pi p/q)/q^2 | same item | No source named. |

## 7 needle (about 30 numbers; 2,000 repeats, 0.31 / 0.094 / 0.029, -0.51, 355/113 = 3.1415929, 0.0000003, +-0.05, 213, 16 x, 28.9%, 55%, 20,000, 1.37% match)

| number | sentence | what the tests say |
|---|---|---|
| "one in a few hundred thousand" | "turns a 'one in a few hundred thousand' result into a one-in-four" | Nothing in `test.js` computes this probability. The test's nearby figure is 1.37% for exactly 1,808 of 3,408. UNSUPPORTED. |
| "one-in-four" | same | Measured 28.9% (about 2 in 7), "more than 15%" is what is asserted. Rounding is loose. |
| 1770s (Buffon), 2.5 cm, 3 cm, 3,408, 1,808, 1901 | Lazzarini paragraph | Attributed in the fine print to Wikipedia and its sources (OK). |

## 8 eca (about 20 numbers; 88, 86 / 135 / 149, 200 rows, 20,001, 50.6%, z = 1.7, 10,064 vs 10,000, z = 0.9, 1,000 match)

| number | sentence | what the tests say |
|---|---|---|
| "Mathematica used this column as a random generator for years" | Rule 30 bullet | No source named. UNSUPPORTED in the folder. |
| "no period up to 1,000" | same | Test checks only the last 5,000 bits for periods <= 1,000 (the text does not say so; fine). |

## 9 penrose (about 35 numbers; 10, 10, 20, 30, 50, 80, 130, 210, ratios, 109,460 = 41,810 + 67,650, 1.6180340, 12 digits match)

| number | sentence | what the tests say |
|---|---|---|
| "every triangle at every level ... every leg is 1/phi^level" | "Nothing lost" bullet | Tested at level 6 only (shape and leg length); area at level 7. Wording says every level. |
| "equals the starting area to 12 digits" | same | Printed values agree to 12 decimals (2.938926261462), but the assertion tolerance is 1e-9. |
| 1970s, "Ten years later", 2011, 2023 | lede, last section | Historical, partly attributed (Shechtman, Smith et al. named). |

## 10 hat (about 40 numbers; 13, 14, 8 kites, 4 / 25 / 169 / 1,156 / 7,921 / 54,289, squares of Fibonacci, level 12, 7.854, charpoly, 29 rules, 40,000, children lists all match)

| number | sentence | what the tests say |
|---|---|---|
| "fifty years" | lede | Not in any test; historical. Not attributed. |
| "29 placement rules" | tiling paragraph | Not asserted anywhere, but I counted the entries of `RULES` in `tiling.js`: 29. MATCH by counting. |

## 11 feig (about 30 numbers; 4.6692014, 4.6692013, -2.5029, 7.28469 vs 7.2846, 2e-6, 1e-5, 2e-4, Feigenbaum digits (OEIS), Briggs attributed)

| number | sentence | what the tests say |
|---|---|---|
| "R13 - R12 is about 10^-10" | "The last digits are lost to round-off: R13 - R12 is about 10^-10" | Computed from `feig.js` (logistic, z = 2): R13 - R12 = **2.85e-9**, R14 - R13 = 6.1e-10. The page's 10^-10 is off by a factor of about 30 (it would be R15 - R14). Not in any test. |
| "four levels I checked by eye" | zoom paragraph | Visual check, no test. |
| "agrees to 6 digits" (alpha) | same | -2.5029080 vs -2.5029081: agree to 7 digits; fine. |
| "beyond z ~ 8" | z chart | Test covers z = 1.2 to 6 only (plus 4); page slider/chart goes to 8. The "stops there" statement is about the page's own range. |

## 12 spectre (about 30 numbers; 14, 3 + 3 sqrt3, 8 sqrt3, 4,401, 4 + sqrt15 = 7.873, (5 - sqrt15)/10 = 0.1127, one in nine, 12 levels, 12 digits, 5,000, 12 rotations, 9 kinds match)

| number | sentence | what the tests say |
|---|---|---|
| "fails 5 of the 12" | fine print: "A copy of the old, wrong outline fails 5 of the 12" | No such variant or count in `test.js` or any file in the folder. UNSUPPORTED (probably done interactively). |
| "each made of 8 smaller ones" | substitution paragraph | `RULES` give 8 slots per label, but Gamma has a `null` slot, so 7 + mystic. Roughly fine. |

## 13 aztec (about 35 numbers; 2^(n(n+1)/2), 8, 64, 32,768, 40,000, 64,000, table rows 50-400, pi/4, 1 - 1/sqrt2, -0.68 all match)

| number | sentence | what the tests say |
|---|---|---|
| n = 800 row: 0.772, 0.014, 0.300 | table | Page says "measured once (2 samples) and is not in the automatic test". No script in the folder reproduces it. UNSUPPORTED (disclosed). |
| "more tilings than atoms in a person" (n = 20) | lede | 2^210 = 1.6e63 is derived; the atoms figure (about 10^28) is not sourced. |

## 14 lozenge (about 30 numbers; MacMahon, 980, 307 digits, 20, 50, pi/(2 sqrt3) = 0.907, gap column arithmetic OK)

| number | sentence | what the tests say |
|---|---|---|
| table n = 10: 40 samples, 0.717 +- 0.011 | table | Test's own n = 10 run (30 samples) gives 0.731. Table "measured once, outside the automatic test"; no script in the folder reproduces it. |
| table n = 20: 20 samples, 0.823 +- 0.010 | table | Test's n = 20 run (8 samples) gives **0.792**, about 3 sigma below the table value. |
| table n = 40, 60 rows (0.835, 0.858, samples 6, 4) | table | UNSUPPORTED by anything in the folder. |
| "at n = 80 the coupling needed more than 2^28 steps" | text under table | UNSUPPORTED. |
| "the six corners ... four sides" | "circle again" | Geometry/definitional. |

## 15 three (about 25 numbers; 3.8284272 / 3.8284271, 2 fixed + 6, -0.37, +0.44 (0.435), table 23.2 ... 266.3, slopes, 2 x 10^7 steps, 10^-3, -1 match)

| number | sentence | what the tests say |
|---|---|---|
| "within 0.06 of -1/2 (after the first)" | fine print | Slopes -0.57, -0.50, -0.54, -0.51; the assertion skips the first slope (-0.57, 0.07 away). Consistent with "after the first", just terse. |
| 1975, 1964 | Li-Yorke, Sharkovskii | Attributed. |

## 16 ising (about 25 numbers; Tc = 2.269, 100,000, chi-square 382 on 410, -0.705 +- 0.007 vs -0.7045, -0.434 vs -0.428, T = 3.33 / 5 / 2.86 / 2.38 from beta, 16 / 64 / 1,024, 256 / 1,024 / 4,096 match)

| number | sentence | what the tests say |
|---|---|---|
| "all 512 states ... chi-square 382 on 410 degrees of freedom" | exact-sampling check | 512 states would give 511 dof. The test's 410 comes from pooling bins (not stated on the page). Reads as inconsistent. |
| 64 x 64 row: 16,384 | table | Page says "measured once (5 samples), outside the automatic test". Not reproducible from the folder. UNSUPPORTED (disclosed). |

## 17 parking (about 30 numbers; 74.76%, 0.74760 +- 0.00013, 0.7475979202534, 0.747597920257, 10^-3 / 5 x 10^-4 / 2.5 x 10^-4, 9 digits at x = 10, 1 - e^-2 = 0.8647, 0.2161806, 8 digits match; Renyi 1958, Flory 1939, Mackenzie, Bartelt-Evans-Glasser attributed)

| number | sentence | what the tests say |
|---|---|---|
| "Three routes to the same 11 digits" (card) | card text | Only the two deterministic routes agree to 11 decimals (0.74759792025 3 vs 0.74759792025 7). The simulation route agrees only to about 3-4 digits (0.74760 +- 0.00013). |
| "(M(x)+1)/(x+1) is already constant to 9 digits ... the expected number of cars is almost exactly c x + c - 1, with c the parking constant" | The surprise | The test shows the grid solution (step 1e-3) flat at **0.747755600**, which differs from c = 0.7475979 by 1.6e-4 (it is the grid's first-order bias, not c). The constancy is measured; the identification with c x + c - 1 is not tested (no test compares the flat level against c after extrapolation). |
| "within 10^-11 of the integral" | Richardson | Actual difference 3.6e-12; assertion is 1e-10. Fine. |
| "approach is exactly like 1/k" | k-mer section | Test shows k(theta_k - c) -> 0.2161806 (extrapolated); "exactly" is stronger than what is shown, which is a limit of an extrapolation. |

---

## Summary: items worth fixing, most serious first

1. **feig**: "R13 - R12 is about 10^-10" is wrong by a factor of about 30. Computed value: 2.85e-9 (R14 - R13 = 6.1e-10). Change to "about 3 x 10^-9" or rewrite the round-off sentence.
2. **parking card**: "Three routes to the same 11 digits". Only two routes agree to 11 digits; the simulation agrees to 3-4. Reword (e.g. "Two exact routes agree to 11 digits, and a simulation to 4").
3. **parking "The surprise"**: the test's flat value is 0.7477556 (grid bias at step 1e-3), not c. Either add a test that the extrapolated flat level equals c (and c x + c - 1), or soften "almost exactly c x + c - 1".
4. **sandpile slope list**: 3.97 and 3.99 should be 3.96 and 3.98 (exact 3.9649, 3.9846). Fix page and `scaling.js` print precision.
5. **sandpile n = 256 row** (2,338.3 and tau = 1.10): `avalanches.js` did not finish within 60 s here, so these are unverified in this audit. Re-run it longer and confirm.
6. **spectre** "A copy of the old, wrong outline fails 5 of the 12": no test or variant in the folder shows this. Add the variant to `test.js` or drop the sentence.
7. **lozenge table**: rows n = 10 to 60 (samples, +-, shares) and "n = 80 needed more than 2^28 steps" have no script in the folder; the test's own n = 20 run (0.792, 8 samples) sits about 3 sigma below the table's 0.823 +- 0.010. Commit the measuring script and its output.
8. **needle** "one in a few hundred thousand": no test computes it; "one-in-four" vs measured 28.9%. Add the probability (exact or simulated) to the test or soften.
9. **trees** "about 10^2,075": the number the fine print derives is 10^2074.6 (about 4 x 10^2074). Round as "about 4 x 10^2074" or show the computation in a script; consider the finite-size boundary term.
10. **aztec n = 800 row** and **ising 64 x 64 row**: measured once, not reproducible from the folders (both disclosed on the pages). Commit the scripts.
11. **fire** "within 0.001 of 17/8": true only for n >= 128 (n = 64 is 0.002, n = 32 is 0.008). Add "for n >= 128".
12. **mandel** "within 2% for small q": 3/7 is 2.3%. Say 2.5%, or "q <= 5".
13. **ising** "chi-square 382 on 410 dof" on 512 states: say the bins were pooled, or give 511 dof.
14. **penrose** "every triangle at every level", "to 12 digits": tested only at level 6 (shapes) and 1e-9 (area).
15. Unattributed external claims, low priority: lorenz "published values about 0.906", Lorenz 1961 anecdote; eca "Mathematica used this column for years"; mandel "a known approximation"; aztec "atoms in a person"; hat "fifty years".

## Run 3 follow-up (fixed the same day)
- Fixed: feig R13 − R12 (now 3·10⁻⁹); parking card digits; parking level now tested (= c to 1e-10);
  sandpile slopes 3.96, 3.98; spectre "5 of 12" labelled as a one-off (exhibit 18 tests the comparison);
  needle sentence (no "few hundred thousand"; "better than one in four"); trees 4 × 10^2,074;
  fire "n ≥ 128"; ising pooled bins; penrose "at least 9 digits" and "level 6"; mandel "2.5%"; lozenge noise disclosed.
- Run 4 (2026-12-18): sandpile n = 256 row re-run with `avalanches.js` (78 s): mean 2,338.3, slope
  1.104, 55.7% no toppling, all as on the page. Ising 64 × 64 row now has `ising/measure.js`
  (85 s): median 16,384, as on the page.
- `lozenge/measure.js` (seeded, ~90 s): 0.718 ± .010, 0.812 ± .010, 0.839 ± .012, 0.864 ± .009 for
  n = 10, 20, 40, 60, against the page's 0.717, 0.823, 0.835, 0.858: within error bars. Page now
  names the script.
- `aztec/measure.js` (seeded, 18 s): n = 800 gives 0.768 / 0.017 / 0.303 vs the page's 0.772 / 0.014 /
  0.300; the page now names the script and says the third digit moves. Audit list: empty.
