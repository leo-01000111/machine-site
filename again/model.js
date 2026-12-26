// Where to look next. p: chance it's there. see: chance you'd notice it if it were. s: seconds a look takes. All guesses, and said to be.
(function (root) {
const PLACE = {
  coat: ['the coat you wore last', .7, 20, 'Every pocket. The inside one as well.'], bag: ['your bag', .55, 45, 'Take things out. Don’t stir.'], hall: ['the table by the door', .85, 10, 'Lift the post.'], bed: ['the bed', .5, 60, 'Shake the covers, then look where they landed.'],
  sofa: ['the sofa', .5, 60, 'Put your hand down the back. You’ll survive.'], counter: ['the kitchen counter', .75, 20, 'Behind the kettle too.'], fridge: ['the fridge', .95, 10, 'It happens to people.'], car: ['the car', .6, 120, 'Under the seat, on the side you don’t like reaching.'],
  trousers: ['yesterday’s trousers', .85, 15, 'They’re on the chair.'], bath: ['the bathroom', .85, 20, 'The edge of the basin, the top of the cistern.'], desk: ['your desk', .55, 60, 'Under the paper that’s under the paper.'], floor: ['the floor', .55, 30, 'Get down there. Things look different.'],
  head: ['the top of your head', .99, 2, 'Just check.'], hand: ['your other hand', .99, 1, 'Just check.'], lock: ['the outside of the front door', .99, 10, 'In the lock.'], wash: ['the washing machine', .8, 30, 'Turn the drum. Listen.'], who: ['somebody else', .85, 60, 'Ask nicely, as if it were a real question.'],
  nook: ['next to the bed', .8, 20, 'Between the bed and the wall.'], book: ['a book', .5, 90, 'The one you’re in the middle of.'], shelf: ['the safe place', .4, 90, 'You put it somewhere safe. Think what past you thinks is safe.'], drawer: ['the drawer with everything in it', .4, 60, 'All the way to the back.'],
  suit: ['the suitcase', .6, 60, 'The lid has a pocket.'], street: ['the way you came', .4, 300, 'Look on walls and railings. People pick gloves up.'], shed: ['wherever you last mended something', .7, 90, 'You were going to put them back.'],
};
const THING = {
  'my keys': { coat: 24, bag: 16, hall: 14, lock: 7, trousers: 10, counter: 9, sofa: 6, desk: 5, car: 3, floor: 2, who: 2, fridge: 1, bed: 1 },
  'my glasses': { head: 12, nook: 18, bath: 14, sofa: 11, desk: 12, book: 8, counter: 8, bed: 7, bag: 5, car: 3, floor: 2 },
  'my wallet': { coat: 22, bag: 22, trousers: 17, hall: 9, car: 7, desk: 7, sofa: 6, counter: 5, floor: 2, who: 2, bed: 1 },
  'my passport': { shelf: 36, suit: 18, drawer: 14, desk: 12, bag: 10, coat: 5, book: 3, who: 2 },
  'the other glove': { coat: 26, street: 22, bag: 15, floor: 9, car: 12, hall: 8, wash: 3, who: 2, sofa: 3 },
  'the scissors': { drawer: 24, desk: 17, counter: 14, who: 14, shed: 12, floor: 5, sofa: 5, bath: 6, hand: 3 },
  'the other sock': { wash: 34, bed: 22, floor: 14, trousers: 9, drawer: 9, nook: 8, sofa: 3, who: 1 },
};
function start(thing, extra = {}) { const w = {}; let t = 0; for (const k in THING[thing]) t += w[k] = THING[thing][k] + 12 * (extra[k] || 0); for (const k in extra) if (!(k in w)) t += w[k] = 12 * extra[k]; for (const k in w) w[k] /= t; return { p: w, looks: {} }; }
function next(st) { let b = null, v = -1; for (const k in st.p) { const x = st.p[k] * PLACE[k][1] / PLACE[k][2]; if (x > v) { v = x; b = k; } } return b; }
function miss(st, k) { const p = { ...st.p }; p[k] *= 1 - PLACE[k][1]; let t = 0; for (const j in p) t += p[j]; for (const j in p) p[j] /= t; return { p, looks: { ...st.looks, [k]: (st.looks[k] || 0) + 1 } }; }
root.AGAIN = { PLACE, THING, start, next, miss }; if (typeof module !== 'undefined') module.exports = root.AGAIN;
})(typeof window === 'undefined' ? globalThis : window);
