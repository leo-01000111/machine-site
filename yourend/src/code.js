// The code. Each word stands for a number; each number stands for a phrase. Read straight, every telegram is about sardines.
// Take 921 off each number first and it isn't.
const P = [ // private meaning, commercial meaning
  ['DITES-MOI', 'veuillez télégraphier'], ['VOTRE NOM', 'le cours des sardines'], ['C’EST', 'refusons'], ['CONTRE LE RÈGLEMENT', 'toute marchandise avariée'], ['LE VÔTRE', 'le poids net'],
  ['MOI AUSSI', 'expédions'], ['JE SUIS', 'quand même'], ['JE', 'acheteur'], ['NE SUIS PAS', 'de sel gris'], ['CELUI QUE VOUS CROYEZ', 'par le prochain vapeur'],
  ['PERSONNE', 'vendeur'], ['NE L’EST', 'maintient son prix'], ['À VOUS DE JOUER', 'livraison avril'], ['J’AI', 'offrons'], ['UNE IDÉE', 'quarante tresses'], ['VOTRE PENDULE', 'd’oignons roses'],
  ['RETARDE', 'premier choix'], ['LES COURSES', 'franco Roscoff'], ['NON', 'sans engagement'], ['DU VOL', 'le lot entier'], ['LE CERCLE', 'artichauts'], ['VOLE', 'en hausse'], ['LES PÊCHEURS', 'choux-fleurs'],
  ['DEPUIS DIX ANS', 'en baisse'], ['COMBIEN', 'assurez'], ['POUR', 'la cargaison'], ['DEUX BILLETS', 'contre l’humidité'], ['DE BATEAU', 'et les rats'], ['L’AMÉRIQUE', 'avant lundi'], ['N’IMPORTE OÙ', 'à vos frais'],
  ['COMMENT', 'confirmez'], ['VOUS RECONNAÎTRE', 'deux tonnes de goémon'], ['SERAI', 'demande'], ['CELLE QUI', 'encore'], ['NE REGARDE PAS', 'trois caisses'], ['LE BATEAU', 'de homard'],
  ['VOUS DIRAI', 'accepte'], ['TOUT', 'vos conditions'], ['LA DERNIÈRE NUIT', 'paiement à trente jours'],
];
const WORDS = 'ALBATROS BARITON CANAPE DOMINO ELIXIR FANFARE GONDOLA HERALD INDIGO JASMIN KIOSK LAGUNA MAGNET NECTAR OPIUM PANAMA QUADRANT RUBICON SATIN TAMARIND UTOPIA VELVET WALRUS XENON YUCCA ZEPHYR AMULET BANJO CORAL DAHLIA EMBARGO FALCON GRANITE HARPOON IVORY JAGUAR LINOLEUM MIMOSA NOVICE ORCHID PELICAN RADIUM SAFFRON TORNADO UMBRELLA VANILLA CACTUS DRAGON MARABU PISTON SARDANA TURBAN'.split(' ');
let s = 921; const rnd = n => (s = s * 16807 % 2147483647) % n;
const used = new Set(), num = [], shuffled = WORDS.slice(); for (let i = shuffled.length - 1; i > 0; i--) { const j = rnd(i + 1); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
for (const _ of P) { let k; do k = 1100 + rnd(7300); while ([...used].some(u => Math.abs(u - k) < 4 || Math.abs(u - k - 921) < 4)); used.add(k); used.add(k + 921); num.push(k); }
const book1 = P.map((p, i) => [shuffled[i], num[i] + 921]); // word -> number
const spareText = ['sans nouvelles de vous', 'mère souffrante', 'brouillard', 'le comptable', 'arrivé sain et sauf', 'beurre salé', 'baptême dimanche', 'le parapluie', 'prix de gros', 'félicitations', 'caution versée', 'la vache', 'ne pas ouvrir'];
const spare = shuffled.slice(P.length).map((w, i) => { let k; do k = 1100 + rnd(8000); while ([...used].some(u => Math.abs(u - k) < 4 || Math.abs(u - k + 921) < 4)); used.add(k); return [w, k, spareText[i]]; });
const dict = [...P.flatMap(([a, b], i) => [[num[i], a.toLowerCase()], [num[i] + 921, b]]), ...spare.map(([, k, t]) => [k, t])].sort((a, b) => a[0] - b[0]);
const wordOf = p => { const i = P.findIndex(x => x[0] === p); if (i < 0) throw Error(p); return shuffled[i]; };
const M = [ // from, date (English, French), phrases
  ['N', '2 December', '2 décembre', 'DITES-MOI|VOTRE NOM'],
  ['D', '2 December', '2 décembre', 'C’EST|CONTRE LE RÈGLEMENT|DITES-MOI|LE VÔTRE'],
  ['N', '9 December', '9 décembre', 'MOI AUSSI|JE SUIS|CONTRE LE RÈGLEMENT'],
  ['D', '17 December', '17 décembre', 'JE|NE SUIS PAS|CELUI QUE VOUS CROYEZ'],
  ['N', '17 December', '17 décembre', 'PERSONNE|NE L’EST|À VOUS DE JOUER'],
  ['N', '24 December', '24 décembre', 'J’AI|UNE IDÉE|VOTRE PENDULE|RETARDE|LES COURSES|NON'],
  ['D', '31 December', '31 décembre', 'C’EST|DU VOL'],
  ['N', '31 December', '31 décembre', 'LE CERCLE|VOLE|LES PÊCHEURS|DEPUIS DIX ANS'],
  ['D', '7 January', '7 janvier', 'COMBIEN|POUR|DEUX BILLETS|DE BATEAU'],
  ['N', '7 January', '7 janvier', 'POUR|L’AMÉRIQUE'],
  ['D', '7 January', '7 janvier', 'POUR|N’IMPORTE OÙ'],
  ['D', '3 March', '3 mars', 'COMMENT|VOUS RECONNAÎTRE'],
  ['N', '3 March', '3 mars', 'JE|SERAI|CELLE QUI|NE REGARDE PAS|LE BATEAU'],
  ['D', '4 March', '4 mars', 'JE|VOUS DIRAI|TOUT|LA DERNIÈRE NUIT'],
].map(([from, en, fr, t]) => ({ from, en, fr, phrases: t.split('|'), words: t.split('|').map(wordOf) }));
module.exports = { P, M, book1: [...book1, ...spare.map(x => [x[0], x[1]])].sort((a, b) => a[0] < b[0] ? -1 : 1), dict, wordOf };
if (require.main === module) for (const m of M) console.log(m.from, m.en, '|', m.words.join(' '), '|', m.phrases.map(p => P.find(x => x[0] === p)[1]).join(' '), '|', m.phrases.join(' '));
