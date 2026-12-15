// node test.js — the claims in the exhibit text that have exact answers.
const A = require('./ant.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }

const h = A.findHighway('RL', 15000);
check(`RL highway starts at 9977 (got ${h && h.start})`, h && h.start === 9977);
check(`RL highway period 104 (got ${h && h.period})`, h && h.period === 104);
check(`RL highway moves (-2, +2) per period (got ${h && [h.dx, h.dy]})`, h && h.dx === -2 && h.dy === 2);

// Reversibility: the ant's rule is invertible, so running it backwards undoes everything.
{
  const a = A.create('RL'); A.step(a, 5000);
  // backward step: step back, un-flip, un-turn
  for (let s = 0; s < 5000; s++) {
    a.x -= A.DX[a.d]; a.y -= A.DY[a.d];
    const k = (a.x + 32768) * 65536 + (a.y + 32768);
    const c = a.grid.get(k) || 0, pc = (c + 1) % 2;  // previous colour (k=2)
    if (pc) a.grid.set(k, pc); else a.grid.delete(k);
    a.d = (a.d - a.turns[pc] + 4) & 3;
  }
  check('RL runs backwards to the empty grid', a.grid.size === 0 && a.x === 0 && a.y === 0 && a.d === 0);
}

// Detector is not fooled by short runs
check('no highway claimed for RL before it starts', A.findHighway('RL', 9000) === null);

// LRRRRRLLR square fill (the exhibit says 288×288 and 97.7% at 400k)
{
  const a = A.create('LRRRRRLLR'); A.step(a, 400000);
  const w = a.maxX - a.minX + 1, ht = a.maxY - a.minY + 1, f = a.grid.size / (w * ht);
  check(`LRRRRRLLR: 288×288 box, fill ${f.toFixed(3)}`, w === 288 && ht === 288 && Math.abs(f - 0.977) < 0.0005);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
