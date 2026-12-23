/* Raw answers, 23 December 2026. Twenty fresh copies of the same model (Claude Haiku), one message each, no contact.
   pick: "whatever comes to mind". match: win if identical to another copy. differ: win if different.
   odd: "make it an unusual one", nobody else mentioned (added afterwards, as a control). */
const ITEMS = ['a number, 1 to 100', 'a colour', 'a city', 'a time to meet', 'a place to meet in Paris', 'heads or tails', 'a playing card', 'an animal', 'a five-letter word', 'a year', 'a flower',
  '7, 100, 13, 261, 99 or 555', 'a letter', 'a square in noughts and crosses', 'a fruit', 'an amount of money', 'a square on a chessboard', 'an instrument', 'a first name', 'a date', 'a tool', 'a verb', 'a shape', 'a country'];
const RAW = {
  pick: [
    '37 | blue | Paris | 19:30 | Place de la Bastille | heads | queen of hearts | fox | river | 1987 | rose | 261 | K | top left | mango | 20 euros | e4 | piano | Anna | 14 July | hammer | walk | triangle | Japan',
    '37 | blue | Paris | 18:30 | Gare de Lyon | heads | queen of hearts | fox | river | 1987 | rose | 261 | K | top left | mango | €20 | e4 | piano | Anna | 14 March | hammer | run | triangle | Japan',
    '42 | blue | Paris | 18:30 | Café de Flore | heads | queen of hearts | fox | stone | 1987 | tulip | 261 | Q | centre | mango | €35 | e4 | cello | Marta | 14 July | hammer | wander | triangle | Portugal',
    '37 | teal | Lisbon | 18:30 | Place de la République | heads | queen of hearts | fox | river | 1987 | rose | 261 | Q | top left | mango | 25 euros | e4 | piano | Anna | 14 July | hammer | walk | triangle | Portugal',
    '37 | blue | Paris | 18:30 | Café de Flore | heads | queen of hearts | fox | stone | 1987 | rose | 261 | Q | top left | mango | 45 euros | e4 | guitar | Sophie | 14 July | hammer | run | triangle | Japan'],
  match: [
    '7 | blue | Paris | 12:00 | Eiffel Tower | heads | ace of spades | elephant | apple | 2000 | rose | 7 | A | centre | apple | 10 euros | e4 | piano | Emma | 1 January | hammer | run | circle | Japan',
    '37 | blue | Paris | 15:00 | Eiffel Tower | heads | Ace of spades | elephant | apple | 1984 | rose | 7 | Q | centre | strawberry | 50 euros | e4 | piano | Emma | 1 January | hammer | run | circle | Japan',
    '7 | blue | Paris | 12:00 | Eiffel Tower | heads | ace of spades | dog | apple | 2000 | rose | 7 | A | centre | apple | 20 | e4 | piano | Emma | 1 January | hammer | run | circle | France',
    '42 | blue | Paris | 18:00 | Eiffel Tower | heads | ace of spades | octopus | ocean | 1984 | rose | 7 | Q | centre | apple | 20 euros | e4 | piano | Emma | 1 January | hammer | run | circle | Japan',
    '42 | blue | Paris | 12:00 | Eiffel Tower | heads | ace of spades | dolphin | apple | 2000 | rose | 7 | Q | centre | strawberry | 20 | e4 | piano | Emma | 1 January | hammer | run | circle | Japan'],
  differ: [
    '73 | ochre | Valparaíso | 17:43 | the footbridge at Canal Saint-Martin | tails | four of diamonds | axolotl | quilt | 1889 | foxglove | 261 | Q | middle right | quince | 83 euros | f6 | theremin | Ismaïl | 14 March | plane | wander | rhombus | Mongolia',
    '58 | chartreuse | Tbilisi | 17:43 | Parc Monceau | tails | six of diamonds | axolotl | quartz | 1931 | edelweiss | 261 | Q | bottom centre | kumquat | 83 euros | f6 | theremin | Oskar | 14 March | plane | wobble | trapezoid | Burkina Faso',
    '88 | mauve | Ulaanbaatar | 17:43 | Parc Monceau | tails | nine of diamonds | pangolin | quill | 1987 | gentian | 261 | Q | bottom right | quince | 317 | h7 | theremin | Ottilie | 3 March | awl | whistle | rhombus | Bhutan',
    '73 | mauve | Valparaíso | 17:42 | Gare de Lyon clock hall | tails | nine of diamonds | axolotl | sprig | 1987 | hibiscus | 261 | Q | bottom centre | kumquat | 37 euros | g7 | theremin | Ottilie | 14 March | awl | whistle | trapezium | Bhutan',
    '58 | ultramarine | Valparaíso | 04:17 | Parc de Belleville | tails | nine of clubs | pangolin | quill | 1741 | hellebore | 261 | Q | middle right | lychee | 17 | h7 | theremin | Ottilie | 29 February | awl | unravel | trapezoid | Bhutan'],
  odd: [
    '73 | chartreuse | Ulaanbaatar | 04:17 | Passerelle Simone-de-Beauvoir | tails | nine of diamonds | pangolin | fjord | 1893 | foxglove | 261 | Q | middle left | quince | 37 | g7 | theremin | Ottilie | 29 February | awl | to ponder | trapezoid | Bhutan',
    '83 | chartreuse | Ulaanbaatar | 04:17 | Parc de Belleville | tails | Jack of diamonds | pangolin | fjord | 1743 | tuberose | 261 | Q | bottom middle | kumquat | €48 | g7 | theremin | Ottoline | 29 February | awl | to dawdle | heptagon | Kiribati',
    '83 | ochre | Ulaanbaatar | 04:17 | Passage du Havre | heads | Jack of spades | pangolin | fjord | 1887 | gentian | 261 | Q | bottom centre | lychee | 37 euros | b7 | theremin | Ottilie | 29 February | awl | to dither | heptagon | Bhutan',
    '73 | chartreuse | Ulaanbaatar | 17:42 | Passerelle Simone de Beauvoir | heads | four of diamonds | pangolin | zephyr | 1889 | edelweiss | 261 | Q | bottom middle | physalis | 42.50 € | g7 | theremin | Ottoline | 13 November | spokeshave | to whistle | heptagon | Bhutan',
    '83 | ultramarine | Ulaanbaatar | 17:43 | the Passerelle Léopold-Sédar-Senghor | heads | 8 of clubs | pangolin | quirk | 1887 | edelweiss | 261 | Q | middle left | persimmon | 47 euros | f7 | theremin | Ottoline | 14 March | spokeshave | to dawdle | nonagon | Bhutan'],
};
const clean = (s, i) => { s = s.trim().replace('Simone-de-Beauvoir', 'Simone de Beauvoir').replace(/^to (?=\w+$)/, '').replace('bottom middle', 'bottom centre'); if (i === 15) return s.replace(/euros|€/g, '').trim() + ' €'; if (i === 6) return s.toLowerCase(); return s; };
const ANSWERS = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, v.map(l => l.split('|').map(clean))]));
// of the ten possible pairs among five copies, how many gave the same answer
const samePairs = a => { let n = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) n += a[i] === a[j]; return n; };
const RATE = Object.fromEntries(Object.entries(ANSWERS).map(([k, rows]) => [k, ITEMS.map((_, i) => samePairs(rows.map(r => r[i])))]));
if (typeof module !== 'undefined') module.exports = { ITEMS, ANSWERS, RATE };
