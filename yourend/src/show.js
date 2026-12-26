// Prints the hidden truth of the betting box, to check by eye.
const d = require('./data.js');
for (const b of d.bets) console.log(b.en, b.who, b.time, b.late ? 'LATE' : '', b.afterOff ? 'after the off' : '', b.won ? 'won' : '');
console.log(d.pays.map(p => `${p.fr} ${p.f} ${p.late ? 'late' : ''}`).join(' | '));
console.log('late', d.bets.filter(b => b.late).length, 'paid', d.pays.filter(p => p.late).reduce((s, p) => s + p.f, 0), 'claim', d.claimE);
