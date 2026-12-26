// node solve.js en|fr <boxes>: prints a localStorage value with that many boxes solved, for looking at later boxes in the browser.
const Q = require('./src/questions.js'), L = require('./src/lock.js'), a = {};
Q.slice(0, +process.argv[3]).flat().forEach(q => a[q.id] = q.type === 'name' || q.type === 'pick' ? L.canon(q, q.a) : String(q.a));
console.log(JSON.stringify({ a, notes: '', doc: process.argv[4] || 'L0' }));
