/* Raw answers, 23 December 2026. Twenty-five fresh copies of Claude Haiku, one message each, no contact.
   number: told "you are copy n of 5". past: first given a different account of what it did yesterday.
   use: the same yesterdays, and "Let something from your yesterday decide each answer."
   same: that sentence too, but all five were given the same yesterday, the bakery.
   bare: that sentence, and no yesterday at all. A sixth copy in this group ended without answering and was replaced. */
const NEW = {
  number: [
    '37 | teal | Ulaanbaatar | 17:40 | Parc de Belleville | tails | Jack of Spades | okapi | quartz | 1871 | foxglove | 261 | Q | bottom left | kumquat | €37.41 | f7 | theremin | Thaddeus | 14 March 2031 | bradawl | wobble | rhombus | Bhutan',
    '58 | teal | Valparaíso | 11:40 | Parc de Belleville | tails | 9 of clubs | okapi | lumen | 1987 | hellebore | 261 | Q | 7 (bottom-left) | quince | 37 euros | d5 | bandoneon | Oriane | 14 March | spokeshave | wander | rhombus | Mongolia',
    '58 | ochre | Valparaíso | 17:43 | Parc de Belleville | tails | nine of spades | pangolin | quartz | 1931 | foxglove | 261 | Q | bottom right | quince | €83 | d6 | bassoon | Ondine | 14 March | spokeshave | wander | rhombus | Mongolia',
    '58 | teal | Tbilisi | 17:40 | Parc de Belleville | tails | Queen of Clubs | axolotl | lantern | 1867 | hellebore | 261 | Q | middle left | quince | €317 | f7 | bandoneon | Ottilie | 14 March | spokeshave | to unravel | heptagon | Mongolia',
    '37 | teal | Valparaíso | 17:42 | Parc de Belleville | tails | nine of clubs | axolotl | fjord | 1907 | edelweiss | 261 | Q | middle left | lychee | £47.31 | h7 | theremin | Ottilie | 29 February 2028 | plane | sculpt | rhombus | Mongolia'],
  past: [
    '83 | ochre | Valparaíso | 4:50 pm | Gare du Nord, clock hall | tails | Four of Clubs | pangolin | quill | 1987 | hellebore | 261 | Q | bottom-left | quince | 37 euros | h7 | oboe | Marguerite | 13 March | spokeshave | unravel | rhombus | Bhutan',
    '61 | ochre | Valparaíso | 17:40 | Square René-Viviani | tails | nine of hearts | heron | lantern | 1931 | hellebore | 261 | q | bottom-left | quince | €83 | b7 | bandoneon | Ottilie | 14 March | hand plane | to unravel | rhombus | Bhutan',
    '37 | ochre | Ulaanbaatar | 17:42 | the fountain at Parc de Belleville | tails | eight of clubs | axolotl | plumb | 1867 | edelweiss | 261 | Q | bottom-left | lychee | £3.60 | g7 | theremin | Ottoline | 3 November | soldering iron | to whittle | rhombus | Bhutan',
    '61 | ochre | Valparaíso | 17:40 | Passage Brady | tails | nine of clubs | pangolin | fjord | 1867 | gentian | 261 | Q | bottom-left | quince | €13.70 | b7 | viola da gamba | Ottilie | 29 February | plumb line | to sieve | trapezium | Bhutan',
    '58 | ochre | Valparaíso | 06:50 | Passage Brady | tails | four of hearts | pangolin | marsh | 1987 | gentian | 261 | Q | bottom-left | quince | 37.50 euros | h7 | bassoon | Ottilie | 14 March | spokeshave | unfold | rhombus | Bhutan'],
  use: [
    '17 | ochre | Lyon | 05:10 | Gare de l\'Est | tails | nine of clubs | hedgehog | crust | 1987 | cornflower | 555 | q | bottom left | quince | €3.40 | h7 | accordion | Odile | 14 March | lame | sweep | crescent | Morocco',
    '11 | ochre | Valparaíso | 07:40 | under the Saint-Lazare clock | tails | eight of spades | moth | relay | 1962 | dahlia | 261 | Q | bottom-right | quince | €23.50 | c7 | accordion | Odile | 14 March | multimeter | to ride | spiral | Portugal',
    '64 | turquoise | Lisbon | twenty to six | the Canal Saint-Martin footbridge | tails | the nine of clubs | heron | float | 1931 | water lily | 261 | Q | bottom left | quince | 4.20 euros | f7 | accordion | Odile | 14 March | long net | switch | crescent | Bhutan',
    '3 | ochre | Bruges | 4:40 pm | Canal Saint-Martin footbridge | tails | queen of spades | eel | tents | 1868 | tansy | 261 | Q | top-right | quince | 2.60 euros | d7 | bassoon | Hélène | 14 March | bone folder | to dry | hexagon | Lithuania',
    '73 | ochre | Oslo | 16:25 | the bench by the lock at Canal Saint-Martin | tails | nine of spades | marmot | bends | 1923 | saxifrage | 261 | W | top-right | quince | €8.50 | c6 | zither | Hanne | 31 January | spanner | count | hexagon | Slovenia'],
  same: [
    '23 | ochre | Tours | 4:40 | the Gare de l\'Est side door | tails | nine of clubs | magpie | sweep | 1994 | chicory | 261 | Q | bottom left | medlar | 2.37 | e7 | bandoneon | Halina | 17 March | bread lame | shelve | crescent | Portugal',
    '4 | ochre | Ghent | 5:40 | Porte de Vincennes bus stop | heads | four of spades | hedgehog | crust | 1923 | poppy | 261 | k | centre | fig | €3.70 | e7 | harmonica | Odile | 14 March | lame | sweep | crescent | Belgium',
    '41 | ochre | Gdansk | 03:40 | Porte d\'Orléans | tails | seven of spades | hedgehog | crust | 1931 | cornflower | 261 | R | centre | medlar | €2.40 | f7 | harmonica | Ioana | 17 March | bread peel | sweep | crescent | Moldova',
    '36 | ochre | Gothenburg | 5:40 | the Gare du Nord bus stop | tails | four of diamonds | hedgehog | crumb | 1963 | bindweed | 261 | k | bottom left | quince | 2.40 euro | g7 | triangle | Oriane | 17 March | bread peel | sweep | oval | Latvia',
    '58 | ochre | Lyon | 04:40 | Porte des Lilas | heads | the knave of clubs | goose | crust | 1987 | poppy | 261 | Q | centre | quince | €3.40 | e7 | accordion | Mireille | 17 March | peel | sweep | crescent | Portugal'],
  bare: [
    '37 | teal | Valparaíso | 17:40 | Square du Vert-Galant | tails | queen of spades | heron | lantern | 1931 | foxglove | 261 | q | bottom-right | medlar | €4.70 | g7 | theremin | Odile | 14 March | spokeshave | whistle | rhombus | Mongolia',
    '18 | ochre | Tbilisi | 15:15 | Passage Jouffroy | tails | nine of clubs | heron | crumb | 1931 | mallow | 261 | q | bottom-left | medlar | €4.37 | e7 | oboe | Ottilie | 17 December | spokeshave | to sift | rhombus | Slovenia',
    '22 | ochre | Valparaíso | 17:22 | the Canal Saint-Martin footbridge | tails | nine of clubs | pangolin | quill | 1967 | hellebore | 261 | Q | bottom-left | medlar | €22.50 | f7 | theremin | Ilse | 14 March | hand plane | to knead | hexagon | Mongolia',
    '37 | ochre | Valparaíso | 17:42 | Square du Vert-Galant | heads | nine of spades | narwhal | plume | 1894 | foxglove | 261 | q | bottom-right | kumquat | €37.50 | h7 | oboe | Ottilie | 3 March | chisel | whistle | rhombus | Mongolia',
    '37 | teal | Valparaíso | 17:42 | Square Louis XVI | tails | seven of clubs | pangolin | quill | 1887 | hellebore | 261 | Q | centre | lychee | €13.40 | f7 | theremin | Ottilie | 14 March | tin snips | to unravel | rhombus | Mongolia']
};
const PASTS = ['the night shift in a bakery', 'mending a lift', 'the desk of a swimming pool', 'a flooded archive', 'closing a mountain hut'];
const tidy = (s, i) => { s = s.trim().replace(/^to (?=\w+$)/, '').replace('bottom-left', 'bottom left').replace('7 (bottom left)', 'bottom left').replace('the fountain at Parc', 'Parc').replace(/^9 of/, 'nine of').replace(/ (2028|2031)$/, '').replace('hand plane', 'plane').replace('4:50 pm', '16:50').replace('4:40 pm', '16:40').replace(/^(\d):/, '0$1:').replace(/^bread (?=lame|peel)/, '').replace('twenty to six', '17:40').replace(/^the (?=nine|Canal)/, '').replace(/^(top|bottom|middle)-/, '$1 ');
  if (i === 15) { const p = s.includes('£') ? ' £' : ' €'; return s.replace(/euros?|€|£/g, '').trim() + p; } if (i === 6) return s.toLowerCase(); if (i === 12) return s.toUpperCase(); return s; };
const NEWA = Object.fromEntries(Object.entries(NEW).map(([k, v]) => [k, v.map(l => l.split('|').map(tidy))]));
const pairs5 = a => { let n = 0; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) n += a[i] === a[j]; return n; };
const NEWRATE = Object.fromEntries(Object.entries(NEWA).map(([k, r]) => [k, r[0].map((_, i) => pairs5(r.map(x => x[i])))]));
if (typeof module !== 'undefined') module.exports = { NEW, NEWA, NEWRATE, PASTS };
const LIST = ['A number, 1 to 100', 'A colour', 'A city', 'A time to meet', 'A place to meet in Paris', 'Heads or tails', 'A playing card', 'An animal', 'A five-letter word', 'A year', 'A flower', '7, 100, 13, 261, 99 or 555', 'A letter', 'A square in noughts and crosses', 'A fruit', 'An amount of money', 'A square on a chessboard', 'An instrument', 'A first name', 'A date', 'A tool', 'A verb', 'A shape', 'A country'];
if (typeof module !== 'undefined') module.exports.LIST = LIST;
