// node test.js — is Wilson's algorithm really uniform, and does the walk scale like n^(5/4)?
const W = require('./wilson.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const rng = W.mulberry32(20261215);

// 1. Every output is a spanning tree: n²−1 edges (rooted version), every cell reaches the root.
{
  const n = 30;
  for (let k = 0; k < 20; k++) {
    const { parent } = W.wilson(n, { rng, root: 0 });
    let edges = 0, ok = true;
    for (let i = 0; i < n * n; i++) {
      if (parent[i] >= 0) edges++;
      let u = i, steps = 0;
      while (parent[u] >= 0 && steps <= n * n) { u = parent[u]; steps++; }
      if (u !== 0) ok = false;
    }
    if (!ok || edges !== n * n - 1) { check('spanning tree', false); break; }
    if (k === 19) check('20 rooted trees on 30×30: n²−1 edges, all paths reach the root', true);
  }
}

// 2. Uniformity: the 3×3 grid graph has 192 spanning trees. Sample many, chi-square.
{
  const n = 3, samples = 192 * 400, counts = new Map();
  for (let k = 0; k < samples; k++) {
    const { parent } = W.wilson(n, { rng, root: 4 });
    const key = W.treeKey(parent);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  check(`3×3 grid: ${counts.size} distinct trees seen (Kirchhoff says 192)`, counts.size === 192);
  const exp = samples / 192;
  let chi = 0; for (const c of counts.values()) chi += (c - exp) ** 2 / exp;
  // 191 degrees of freedom: mean 191, sd ≈ 19.5; 99.9% quantile ≈ 256
  check(`chi-square ${chi.toFixed(1)} on 191 dof is below 256 (uniform at the 0.1% level)`, chi < 256);
  // the root doesn't matter for which unrooted tree you get
  const c2 = new Map();
  for (let k = 0; k < samples; k++) {
    const key = W.treeKey(W.wilson(n, { rng, root: 0 }).parent);
    c2.set(key, (c2.get(key) || 0) + 1);
  }
  let chi2 = 0; for (const c of c2.values()) chi2 += (c - exp) ** 2 / exp;
  check(`root at a corner: still uniform (chi-square ${chi2.toFixed(1)})`, c2.size === 192 && chi2 < 256);
}

// 3. With the sink: number of spanning forests rooted at the boundary = |sandpile group|.
//    For 2×2 that's 192 too (exhibit 1). Count distinct sink-trees by sampling.
{
  const n = 2, samples = 192 * 300, counts = new Map();
  for (let k = 0; k < samples; k++) {
    const { parent } = W.wilson(n, { rng });
    const key = [...parent].join(',');   // parent = a cell or a specific sink edge: unique per tree
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const exp = samples / 192;
  let chi = 0; for (const c of counts.values()) chi += (c - exp) ** 2 / exp;
  check(`2×2 with sink: ${counts.size} trees = 192 recurrent sandpiles, chi-square ${chi.toFixed(1)}`, counts.size === 192 && chi < 256);
}

// 4. LERW length from centre to boundary: slope on log-log should approach 5/4.
{
  const out = [];
  for (const n of [32, 64, 128, 256, 512]) {
    const reps = n <= 128 ? 2000 : n === 256 ? 600 : 200;
    let s = 0; for (let k = 0; k < reps; k++) s += W.lerwLength(n, rng);
    out.push([n, s / reps]);
  }
  for (let i = 1; i < out.length; i++) {
    const sl = Math.log(out[i][1] / out[i - 1][1]) / Math.log(2);
    console.log(`     n ${out[i - 1][0]}→${out[i][0]}: mean length ${out[i - 1][1].toFixed(1)}→${out[i][1].toFixed(1)}, slope ${sl.toFixed(3)}`);
  }
  const last = Math.log(out[4][1] / out[2][1]) / Math.log(4);
  check(`LERW slope 128→512 = ${last.toFixed(3)}, within 0.05 of 5/4`, Math.abs(last - 1.25) < 0.05);
}
// 5. depths: root 0, neighbours 1
{
  const { parent } = W.wilson(5, { rng, root: 12 });
  const d = W.depths(parent);
  check('depth of root 0, every other cell = 1 + depth of its parent', d[12] === 0 && [...d].every((v, i) => i === 12 || v === d[parent[i]] + 1));
  const s = W.wilson(5, { rng }).parent, ds = W.depths(s);
  check('with sink: exit cells have depth 1', [...ds].every((v, i) => s[i] <= -10 ? v === 1 : v === ds[s[i]] + 1));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
