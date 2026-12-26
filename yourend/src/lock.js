// Shared by the build (node) and by both pages: reading an answer, hashing it, sealing a box with it.
function canon(q, v) {
  v = String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  if (!v) return '';
  if (q.type === 'num') { const s = v.replace(/[^0-9.,-]/g, '').replace(/[,.](?=\d{3}\b)/g, '').replace(',', '.'); if (!/\d/.test(s)) return '?'; const n = Number(s), t = q.tol || 1; return String(Math.round(n / t) * t + 0); }
  if (q.type === 'ms' || q.type === 'hms') { const n = (v.match(/\d+/g) || []).map(Number), k = q.type === 'ms' ? 2 : 3; if (n.length !== k) return '?'; if (k === 3) n[0] %= 12; return n.join(':'); }
  return v.replace(/[^a-z0-9]/g, '');
}
function hash(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of '921' + s) { const k = c.charCodeAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (b >>> 0).toString(36) + (a >>> 0).toString(36);
}
function pad(bytes, key) { // xorshift stream seeded by the key; keeps a peeking player out, no more than that
  const h = hash(key + '/a') + hash(key + '/b'); let s = [1, 2, 3, 4].map(i => { let x = i; for (const c of h) x = Math.imul(x ^ c.charCodeAt(0), 16777619 + 2 * i); return x >>> 0 || i; });
  return bytes.map(b => { let t = s[3]; t ^= t << 11; t ^= t >>> 8; s = [(t ^ s[0] ^ s[0] >>> 19) >>> 0, s[0], s[1], s[2]]; return b ^ s[0] & 255; });
}
if (typeof module !== 'undefined') module.exports = { canon, hash, pad };
