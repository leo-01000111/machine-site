/* THEOREM. The weaver wins, whoever starts, on every loom that contains a 3 x 6 or a 4 x 5.

   Checked here by exhaustive search: on the base looms 3 x 6 and 4 x 5 the weaver wins with either player starting, both with no
   spare move and with one spare move (a move either player may use up, once, that changes nothing on the loom).

   From there by argument:
   1. Two more spare moves change nothing: when the moth uses one, the weaver uses the other. So the weaver wins the base with any number.
   2. Build the big loom from the base, one thread at a time. Give each added thread the crossings it makes with the threads already
      there. That is at least 3 crossings, and every crossing outside the base belongs to exactly one added thread.
   3. If a cloth holds and an added thread passes over one of its threads and under another, the bigger cloth holds. So the weaver needs
      (a) the base to hold, and (b) both kinds of mark in every added thread's own crossings.
   4. The weaver treats all crossings outside the base as spare moves, with one habit: when the moth marks an added thread that so far has
      only one kind of mark (or none), and the answer is a spare move, make it in the same thread with the opposite mark. When the weaver
      uses a spare move unprompted, it goes to a thread that has only one kind, with the opposite mark, or else opens a new thread.
      A thread is left with one lone mark at most by the single unpaired spare move of step 1; it then still has 2 crossings or more, so if
      the moth repeats the mark there, one crossing is left for the weaver to answer in. So (b) is never lost, and (a) is step 1.   QED

   node theorem.js R C          */
'use strict';
const { make } = require('./deep.js');
function base(R, C, seconds) { const g = make(R, C, seconds), e = Array(C).fill(0); return [0, 1].flatMap(s => [true, false].map(w => g.wins(e, w, s))); }
module.exports = { base };
if (require.main === module) {
  const [R, C] = process.argv.slice(2).map(Number), t0 = Date.now(); let r; try { r = base(R, C, 100).map(v => v ? 'WEAVER' : 'moth'); } catch (e) { r = [e.message]; }
  console.log(`${R}x${C}  no spare: weaver starts ${r[0]}, moth starts ${r[1]}  |  one spare: weaver starts ${r[2]}, moth starts ${r[3]}  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
