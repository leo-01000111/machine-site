/* Two sheets from one message (visual secret sharing, Naor and Shamir, 1994).
   Every cell of the message becomes 2 x 2 squares on each sheet, two black and two white.
   Sheet one is pure chance. On sheet two a cell is the same where the paper should stay light, and the opposite where the letter goes. */
(function (root) {
const PAT = [[1, 1, 0, 0], [0, 0, 1, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]];
/* msg: rows of 0/1. rand(n): a fair whole number below n. Returns two bitmaps, twice as wide and twice as high. */
function split(msg, rand) {
  const H = msg.length, W = msg[0].length, make = () => Array.from({ length: 2 * H }, () => new Uint8Array(2 * W)), one = make(), two = make();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = PAT[rand(6)];
    for (let i = 0; i < 4; i++) { const yy = 2 * y + (i >> 1), xx = 2 * x + (i & 1); one[yy][xx] = p[i]; two[yy][xx] = msg[y][x] ? 1 - p[i] : p[i]; }
  }
  return [one, two];
}
/* what the light shows: black if either sheet is black there */
const stack = (a, b) => a.map((r, y) => r.map((v, x) => v | b[y][x]));
const api = { PAT, split, stack };
if (typeof module !== 'undefined') module.exports = api; else root.SHARE = api;
})(typeof window !== 'undefined' ? window : globalThis);
