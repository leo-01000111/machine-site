// node skip.js 4: starts a new text call with that many boxes already solved on both sides (for playtesting the later ones).
const fs = require('fs'), path = require('path'), Q = require('./src/questions.js'), L = require('./src/lock.js'), n = +process.argv[2], DIR = path.join(__dirname, '.call');
fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR);
const a = {}; Q.slice(0, n).flat().forEach(q => a[q.id] = L.canon(q, q.a));
for (const w of ['en', 'fr']) fs.writeFileSync(path.join(DIR, w + '.json'), JSON.stringify({ a, box: n, pos: 0 }));
console.log('both sides at box', n + 1);
