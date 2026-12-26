// The last sheet: a telephone call. Each side has one voice, numbered, and the two players read it to each other.
const P = {
  1: 'Good evening. This is Mrs Pengelly, at Trewhella. It is nine o’clock precisely.',
  3: 'It’s nine here.',
  5: 'And how long has that been going on?',
  7: 'I see. <i>(A chair.)</i> I have a carbon copy here, from a Miss Rosewarne, with something cut off the bottom. With scissors.',
  9: 'One line. About as long as my finger.',
  11: 'That isn’t a bus. It’s a bishop. Where did you say this was?',
  13: 'Demoiselles. That’s more than one.',
  15: 'That isn’t a profession.',
  17: 'Monsieur Abgrall, I shall telephone again on the first Tuesday of next month. At nine.',
  19: 'Precisely.',
};
const A = {
  2: 'Madame, il est dix heures. Mais je ne suis pas allé à la chorale.',
  4: 'Ici, dix.',
  6: 'Depuis avant nous, je crois.',
  8: 'De quelle taille, le morceau ?',
  10: 'Attendez. <i>(Un tiroir.)</i> J’ai un échiquier qui vient de la rue Haute. Il y a une bande de papier collée dessous : « B-R6 ». J’ai toujours pensé que c’était un autobus.',
  12: 'La maison des demoiselles.',
  14: 'J’ai regardé dans le recensement de 1931, hier soir. Rue Haute, nº 9. Morvan, Anne, retraitée des Postes. Rosewarne, Édith, profession : joueuse d’échecs.',
  16: 'Elle a dû insister.',
  18: 'La vôtre ou la mienne ?',
};
const list = o => Object.entries(o).map(([n, t]) => `<p class="line"><b>${n}</b>${t}</p>`).join('');
module.exports = {
  en: () => ({ end: true, h: `<p class="how">The first Tuesday of the month. You read the odd numbers, the other side reads the even ones. Aloud, please, and don’t hurry the pauses.</p>${list(P)}` }),
  fr: f => ({ end: true, h: f(`<p class="how">Le premier mardi du mois. L’autre côté lit les numéros impairs, vous lisez les numéros pairs. À voix haute, s’il vous plaît, et sans vous presser. C’est l’autre côté qui commence.</p>${list(A)}`) }),
};
