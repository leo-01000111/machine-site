// node test.js : the page's copy of the model agrees with dissonance.py, and the data is sane.
global.window = {};
require('./data.js');
const M = require('./model.js');
const S = window.SCALEDATA;
let n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL', m); } }

let worst = 0;
S.curve_r.forEach((r, i) => {
  worst = Math.max(worst, Math.abs(M.at(S.ratios, S.amps, S.f0, r) - S.curve_bar[i]));
  worst = Math.max(worst, Math.abs(M.at([1, 2, 3, 4, 5, 6, 7], [1, .88, .88 ** 2, .88 ** 3, .88 ** 4, .88 ** 5, .88 ** 6], S.f0, r) - S.curve_harmonic[i]));
});
// r is stored to 5 decimals, so allow for the slope of the curve
ok(worst < 1e-3, 'JS model matches Python on 1200 points (worst ' + worst.toExponential(2) + ')');
ok(S.scale.length === 8 && S.tet.length === 8, '8 notes in each tuning');
ok(S.pass_means[2] < S.pass_means[0], 'bar pass smoother than piano pass');
ok(Math.abs(S.length - S.pass_seconds[3]) < 5, 'length matches three passes');
const drop = 1 - S.pass_means[2] / S.pass_means[0];
console.log('roughness drop piano -> bar: ' + (100 * drop).toFixed(1) + '%');
console.log(n - fails + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
