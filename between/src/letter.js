// Maud's letter, as it went through the saw at column 41. Written whole, cut here, so that the cut is honest.
const N=41,pad=' '.repeat(31);
const lines=[
pad+'9 Cope Street,',
pad+'29th October 1936',
'',
'Dear Miss Abernethy,',
'',
'It was good of you to keep the post open until the New Year.',
'It would be untrue to say that I had not longed to go,',
'and for a whole week I told everyone that I should be on the January boat.',
'I have tried, since then, to picture how my sister',
'would do on her own. She has told me she will manage perfectly well',
'and I believe her. But foolish as it is, I could not bear a whole winter',
'a long way from the noise that she makes in this house,',
'and, cross as we both are, I am happiest with only Gwen for company.',
'That is truly all there is to say, and so my mind is quite made up.',
'I am sorry for the girls. They were told that I am coming.',
'I enclose, with this letter, the money for my passage, with thanks.',
'',
' '.repeat(37)+'I remain,',
' '.repeat(43)+'Yours faithfully,',
' '.repeat(49)+'M. Purslow'];
module.exports=lines.map(l=>[l.slice(0,N),l.slice(N)]);
module.exports.whole=lines;
if(require.main===module)module.exports.forEach(l=>console.log(l[0].padEnd(N)+'|'+l[1]));
