// node test.js : the paper wheel agrees with the arithmetic, and the page's claims hold.
const W = require('./wheel.js');
let n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL', m); } }

// ring "three" is a permutation of the ten positions (every digit has its own place)
ok(new Set([...Array(10).keys()].map(W.angleThree)).size === 10, 'ring three: ten distinct places');

// known barcodes
ok(W.valid('978-0-306-40615-7'), 'textbook example ISBN-13 is valid');
ok(W.walk('9780306406157').total === 0, 'wheel ends at 0 for the textbook example');
ok(W.walk('9780306406158').total !== 0, 'wheel does not end at 0 with a wrong last digit');
ok(W.checkDigit('978030640615') === 7, 'check digit of the example is 7');

// random agreement: the wheel ends at 0 exactly when the code is valid
let seed = 12345;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
let agree = 0;
for (let k = 0; k < 20000; k++) {
  let s = '';
  for (let j = 0; j < 13; j++) s += Math.floor(rnd() * 10);
  if ((W.walk(s).total === 0) === W.valid(s)) agree++;
}
ok(agree === 20000, 'wheel and arithmetic agree on 20000 random codes (' + agree + ')');

// the wheel's final total after 12 digits gives the check digit as (10 - t) mod 10
let agree2 = 0;
for (let k = 0; k < 5000; k++) {
  let s = '978';
  for (let j = 0; j < 9; j++) s += Math.floor(rnd() * 10);
  if ((10 - W.walk(s).total) % 10 === W.checkDigit(s)) agree2++;
}
ok(agree2 === 5000, 'check digit from the 12-digit total (' + agree2 + ')');

// claims on the page: every single wrong digit is caught; a swap of two neighbours is
// caught unless the two digits differ by 5 (or are equal, which is no swap)
const base = '9780306406157';
let singles = 0, caught = 0;
for (let i = 0; i < 13; i++) for (let d = 0; d < 10; d++) {
  if (String(d) === base[i]) continue;
  const s = base.slice(0, i) + d + base.slice(i + 1);
  singles++; if (W.walk(s).total !== 0) caught++;
}
ok(singles === caught, 'every single-digit error caught (' + caught + '/' + singles + ')');

let swapsMissed = 0, swapsTotal = 0, missedNotFive = 0;
for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
  if (a === b) continue;
  for (let i = 0; i < 12; i++) {
    // build a valid code with a and b at positions i, i+1
    let s = '';
    for (let j = 0; j < 12; j++) s += j === i ? a : j === i + 1 ? b : (j * 7 + 3) % 10;
    if (i === 11) { s = s.slice(0, 12); }
    let code = s.slice(0, 12);
    if (i < 11) code += W.checkDigit(code);
    else { // swap involves the check digit position: just test the 13 digits as built, made valid by position 10
      continue;
    }
    const swapped = code.slice(0, i) + code[i + 1] + code[i] + code.slice(i + 2);
    swapsTotal++;
    if (W.walk(swapped).total === 0) { swapsMissed++; if (Math.abs(a - b) !== 5) missedNotFive++; }
  }
}
ok(missedNotFive === 0, 'every missed neighbour swap has digits 5 apart');
ok(swapsMissed > 0, 'some 5-apart swaps are missed (' + swapsMissed + ' of ' + swapsTotal + ')');
// how often, among all neighbour swaps of different digits: pairs 5 apart are 10 of 90
console.log('neighbour swaps missed:', swapsMissed, 'of', swapsTotal, '=', (swapsMissed / swapsTotal).toFixed(3));

console.log(n - fails + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
