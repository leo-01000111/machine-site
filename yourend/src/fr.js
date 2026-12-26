// La moitié française. Toutes les heures sont celles de la station de Pors-Hélou. Les chiffres viennent de data.js.
const K = require('./code.js');
module.exports = D => [
// ------------------------------------------------------------------ CARTON 1
{ intro: `<p>Association des amis du câble de Pors-Hélou</p>
<p>Chère bénévole, cher bénévole,</p>
<p>Merci d’avoir dit oui. Nous étions quatre, puis deux, et depuis l’enterrement de Jean-Yves je suis l’Association.</p>
<p>Voici les papiers de la station française du câble : Pors-Hélou à Trewhella, ouvert en 1893, mort une nuit de 1911. Il y a eu une enquête chez nous et une autre chez les Anglais. Chacune a conclu que le défaut était de l’autre côté.</p>
<p>Les papiers anglais sont chez une Mme Pengelly, qui m’écrit depuis 1994 qu’elle va m’appeler le premier mardi du mois à neuf heures du soir précises. Le premier mardi du mois, à neuf heures moins cinq, je m’assieds à côté du téléphone. À neuf heures précises : rien. J’attends jusqu’à et demie, par politesse, puis je vais à la chorale. Trente ans. Ces gens-là ont une notion très personnelle de l’exactitude.</p>
<p>Il vous faudra donc parler vous-même avec l’autre côté. Commencez par savoir qui était qui. Sur un câble, on ne donne pas son nom, on signe d’une lettre, et personne n’a pensé à noter laquelle.</p>
<p class="sig">Hervé Abgrall, président (et trésorier)</p>`,
docs: [
{ id: 'A1', t: 'Tableau de service, novembre et décembre 1910', k: 'form', h: `<table><tr><th>Nom</th><th>Emploi</th><th>Observations</th></tr>
<tr><td>Le Goffic, Théodule</td><td>Chef de station</td><td>Présent.</td></tr>
<tr><td>Vasseur, Émile</td><td>Électricien</td><td>Réside à Brest. Vient pour les essais, le lundi, une fois par mois. Repas à la charge de l’Administration.</td></tr>
<tr><td>Madec, Yves</td><td>Employé</td><td>21 nov. : uniforme à remplacer (eau de mer). 23 nov. : au lit, fièvre.</td></tr>
<tr><td>Ollivier, Baptiste</td><td>Employé</td><td>Du 6 au 9 déc. : cité comme témoin aux assises de Quimper.</td></tr>
<tr><td>Morvan, Anne, dite Annick</td><td>Dame employée</td><td>Demande les soirées. Accordé, personne d’autre n’en veut.</td></tr>
<tr><td>Bihan, Corentin</td><td>Facteur</td><td>Congé sans solde pour la saison des oignons, comme tous les ans.</td></tr></table>
<p>Nuit du 24 au 25 décembre : <b>M. Madec</b>. (Mlle Morvan ira à la messe.)</p>` },
{ id: 'A2', t: 'Cahier de la salle : la main des Anglais', k: 'log', h: `<table>
<tr><td>7 nov.</td><td>V passe la journée à démontrer à X que ses appareils sont parfaits. X démontre la même chose des nôtres.</td></tr>
<tr><td>15 nov.</td><td>Ni K ni B de toute la journée. On n’entend que S et V. Ils ont l’air de bonne humeur.</td></tr>
<tr><td>17 nov.</td><td>B est revenu. Toujours pas de K. B tape sec, les dents serrées, on dirait.</td></tr>
<tr><td>19 nov.</td><td>K de nouveau là. Il demande si on s’est ennuyé de lui.</td></tr>
<tr><td>27 nov.</td><td>Dimanche, donc pas de S. Il n’y a jamais de S le dimanche.</td></tr>
<tr><td>30 nov.</td><td>Pas de S non plus ce mercredi. V fait son trafic en plus du sien et ne dit pas merci.</td></tr>
<tr><td>12 déc.</td><td>Midi. Au milieu d’un mot, V s’arrête. Puis il reprend, et depuis ses points sont longs comme des traits. Madec dit qu’il tape avec le coude.</td></tr>
<tr><td>16 déc.</td><td>La nuit, c’est D, toujours D, pas une absence depuis que ce cahier est ouvert. Mais D a deux mains. Certains soirs il court. D’autres soirs il pèse chaque lettre comme du beurre. J’en ai parlé à Mlle Morvan, qui a ri. (B. Ollivier)</td></tr></table>` },
{ id: 'A3', t: 'Note de service nº 14', k: 'form', h: `<p>Le chef de station constate avec peine qu’il est <b>le seul</b>, à l’ouverture de la ligne, à saluer nos collègues anglais en toutes lettres, comme il se doit entre nations. Le personnel est invité à suivre cet exemple. L’argument selon lequel cela coûte dix-sept signes n’est pas recevable.</p><p class="sig">Th. Le Goffic</p>` },
{ id: 'A4', t: 'Yves Madec à sa mère', k: 'hand', h: `<p>Le 22 novembre</p><p>Chère maman, ne crois pas ce que raconte Bihan. Je ne suis pas tombé du quai, c’est le quai qui a manqué. J’ai sauvé le sac du courrier et perdu une chaussure. Comme j’étais de service à cinq heures je me suis assis à l’appareil tel quel, et le courant passait très bien, je te remercie. Les Anglais ont demandé si j’étais blessé. J’ai répondu le premier mot d’anglais qui me venait, ils ont cessé d’émettre pendant dix minutes. Depuis hier soir j’éternue.</p>
<p>Pour Noël je serai là : on m’a mis de service dans la nuit du 24, mais c’est arrangé, je me fais remplacer par quelqu’un qui a l’air d’y tenir. Garde-moi du far.</p><p class="sig">Yves</p>` },
{ id: 'A5', t: 'Le chef de station à l’Administration, copie', k: 'letter', h: `<p>Pour la quatrième année consécutive, j’ai l’honneur de vous signaler que le signal horaire de la station anglaise, annoncé pour dix heures, arrive chez nous tous les matins avec un retard inadmissible. Ce matin encore, il était à notre pendule, réglée sur l’heure de Paris :</p><p class="big">10 h 09 min 21 s</p><p>J’ai fait observer ce retard au collègue anglais. Il m’a répondu que son signal n’était pas en retard. J’ai mis cette réponse sur le compte de la langue.</p><p class="sig">Th. Le Goffic</p>` },
{ id: 'A6', t: 'Feuille d’échecs, première', k: 'hand', chess: [0, 0], h: `<p>N a les Noirs. Voici les coups partis d’ici. À l’autre bout, on note les siens à la manière anglaise, qui rendrait fou un saint.</p>%CHESS%<p>R : roi. D : dame. T : tour. F : fou. C : cavalier. Les pions n’ont pas de lettre. Les colonnes vont de a à h, les rangées de 1 à 8, toujours comptées du côté des Blancs.</p>` },
] },
// ------------------------------------------------------------------ CARTON 2
{ intro: `<p>Chère bénévole, cher bénévole,</p>
<p>Alors ils avaient des noms. J’ai lu votre liste à voix haute dans la cuisine.</p>
<p>J’ai envoyé une carte postale à Mme Pengelly. Le canot de sauvetage, c’est la seule vue qui reste au tabac. J’ai écrit « J’attends », ce qui est chaleureux, je trouve.</p>
<p>Le deuxième carton contient les papiers du Cercle des Régates, qui n’a jamais organisé de régate. Ces messieurs prenaient des paris sur les courses de Saint-Elme, y compris des paris envoyés d’Angleterre par notre câble. Tout y est très bien tenu, et tout le monde a gagné trop d’argent, sauf le Cercle.</p>
<p>Ma voisine me dit que mon téléphone sonne quelquefois dans le vide, le soir. Je lui ai dit que c’est la publicité.</p>
<p class="sig">H. Abgrall</p>`,
docs: [
{ id: 'B1', t: 'Règlement du Cercle, extraits', k: 'print', h: `<p><b>Art. 4.</b> Les paris de MM. les Anglais sont acceptés par télégramme.</p><p><b>Art. 5.</b> Un pari est valable s’il a été déposé avant l’heure du départ de la course. Pour les télégrammes, <b>fait foi l’heure inscrite au guichet anglais</b>. Un gentleman ne discute pas un timbre.</p><p><b>Art. 7.</b> La livre est comptée à 25 francs.</p><p><b>Art. 9.</b> À 3 contre 1, on reçoit trois fois sa mise. La mise elle-même n’est pas rendue. Toute protestation à ce sujet a déjà été entendue.</p>` },
{ id: 'B2', t: 'Courses de Saint-Elme : programme et résultats', k: 'print', h: `<p>Heures de l’hippodrome, qui sont celles de Paris.</p><table class="num"><tr><th>1911</th><th>Départ</th><th>Arrivée</th><th>Gagnant</th><th>Cote</th></tr>
${D.races.map(r => `<tr><td>${r.fr}</td><td>${r.off}</td><td>${r.fin}</td><td>nº ${r.win}${r.star ? '*' : ''}</td><td>${r.odds} contre 1</td></tr>`).join('\n')}</table>
<p>* Le nº 7, arrivé premier, est distancé à 15 h 25 pour avoir traversé le jardin du commissaire. Le nº 1 est déclaré gagnant.</p>` },
{ id: 'B3', t: 'Livre de caisse du Cercle : gagnants anglais', k: 'log', h: `<table class="num"><tr><th>Course du</th><th>Payé</th></tr>
${D.pays.map(p => `<tr><td>${p.fr}</td><td>${p.f} F</td></tr>`).join('\n')}</table><p>Au porteur du billet. Nous ne notons pas les noms, par délicatesse.</p>` },
{ id: 'B4', t: 'Service de l’après-midi, janvier à mars 1911', k: 'form', h: `<table><tr><td>Lundi, mercredi</td><td>Madec</td></tr><tr><td>Mardi, vendredi</td><td>Madec</td></tr><tr><td>Jeudi</td><td>Ollivier, remplacé par Mlle Morvan à la demande de celle-ci, toutes les semaines. On ne sait pas pourquoi elle aime le jeudi.</td></tr><tr><td>Samedi</td><td>Ollivier ou Madec, à la courte paille</td></tr><tr><td>Vendredi 10 mars</td><td><s>Madec</s> Morvan</td></tr></table>
<p>Le téléphone de l’hippodrome est dans la salle des appareils. Prière de ne pas s’en servir pour les oignons.</p>` },
{ id: 'B5', t: 'Le chef de station à son frère', k: 'letter', h: `<p>Le 20 février 1911</p><p>Mon cher Hippolyte,</p><p>Tu me demandes des nouvelles de la caisse de secours. J’en suis fier. Onze ans que nous y mettons chacun cinq francs par mois, pour les malades et les veuves, et elle dormait à la Caisse d’épargne. Je l’ai placée chez le président du Cercle, qui tient la banque des paris et qui m’en donne six pour cent. Quatre mille deux cents francs ! Je n’ai pas encore ennuyé le personnel avec cela.</p>
<p>Le président se plaint un peu, depuis janvier. Les Anglais ont de la chance.</p><p class="sig">Théodule</p>` },
{ id: 'B6', t: 'Feuille d’échecs, deuxième', k: 'hand', chess: [1, 1], h: `%CHESS%` },
] },
// ------------------------------------------------------------------ CARTON 3
{ intro: `<p>Chère bénévole, cher bénévole,</p>
<p>Annick Morvan ! Elle a appris à nager à ma grand-mère. En la jetant du quai, mais enfin.</p>
<p>Le troisième carton est celui de la panne. Nuit du vendredi 10 au samedi 11 mars 1911. Chez nous on a toujours dit : une ancre, au large, du côté anglais. Je l’ai dit moi-même à deux classes de CM2. Mais je n’ai jamais eu les chiffres des Anglais, et les Anglais n’ont jamais eu les nôtres, et entre nous, quand on y pense, c’est bête.</p>
<p>Mardi j’ai attendu jusqu’à neuf heures et demie, comme d’habitude. La voisine dit que cela a sonné à dix heures, très longtemps. À dix heures je chantais.</p>
<p class="sig">H. Abgrall</p>`,
docs: [
{ id: 'C1', t: 'Procès-verbal d’essai, Pors-Hélou, 11 mars 1911', k: 'form', h: `<p>Essai fait à la station, au départ du câble.</p><table><tr><td>Conducteur</td><td>rompu</td></tr><tr><td>Isolement</td><td>parfait, ce qui est absurde</td></tr><tr><td>Charge prise par le câble, de ce côté</td><td><b>${D.capF} microfarad</b></td></tr></table>
<p>La charge est proportionnelle à la longueur. Il me faudrait la valeur par mille marin de câble, qui figure sur le certificat du fabricant, qui est chez les Anglais, qui ne répondent pas.</p>
<p>Ce chiffre me paraît bien petit. J’ai vérifié l’appareil, puis je l’ai vérifié encore. M. Le Goffic me prie de conclure. Je conclus donc : <b>le défaut est de votre côté.</b></p><p class="sig">É. Vasseur</p>` },
{ id: 'C2', t: 'Tracé du câble, de la station à la mer', k: 'print', fig: 'map', h: `%FIG%<p>Distances en mètres, comptées <b>le long du câble</b> depuis l’appareil. Longueur totale posée jusqu’à l’appareil anglais, câble et mou compris : <b>${D.total} mètres</b>.</p>` },
{ id: 'C3', t: 'Déclaration de l’électricien', k: 'letter', h: `<p>Ce n’était pas mon jour, je le sais. J’étais venu voir arrêter l’horloge. On n’arrête pas l’heure tous les jours.</p><p>J’étais donc à la station. À minuit et quelque chose, je ne peux pas dire mieux, l’horloge disait minuit et elle le disait depuis un moment, je me suis assis à l’appareil et j’ai fait un petit essai. Demandez aux Anglais, si vous arrivez à leur parler.</p>
<p>On me dit que j’ai une clef de la guérite. J’en ai une. J’ai aussi cinquante-neuf ans et une jambe de bois. La guérite est au bout du sentier, il y a deux échaliers et une chèvre, et il me faut vingt minutes, et encore, en plein jour.</p><p class="sig">É. Vasseur</p>` },
{ id: 'C4', t: 'Inventaire des clefs', k: 'form', h: `<p>La guérite du câble se ferme. Il en existe trois clefs, et trois seulement :</p><table><tr><td>nº 1</td><td>le chef de station</td></tr><tr><td>nº 2</td><td>l’électricien</td></tr><tr><td>nº 3</td><td>le facteur, qui y range ses oignons. En voyage. A emporté la clef.</td></tr></table><p>Le 11 mars au matin, la porte de la guérite était fermée à clef, et la serrure intacte.</p>` },
{ id: 'C5', t: 'Corentin Bihan, dicté à sa fille', k: 'hand', h: `<p>À Penzance ils m’ont mis au violon pour les oignons. J’étais avec un monsieur anglais qui chantait faux, très gentil, un homme malheureux. Il ne voulait pas dire son nom aux agents. À moi il l’a dit, mais à sa façon : il a gratté le mur, une fois, longuement, et puis il a tapé deux petits coups. Et encore. Et encore. Toute la nuit. Il disait que c’était tout ce qu’il était, et que même cela, il l’avait prêté.</p>` },
{ id: 'C6', t: 'Le chef de station à l’Administration', k: 'letter', h: `<p>Le câble a été rompu par l’ancre d’un chalutier anglais, le <b>PZ 114</b>, que l’on voit rôder par ici. Que les Anglais disent donc où il se trouvait dans la nuit du 10.</p>
<p>Ils prétendent, eux, que c’est notre langoustier <b>MX 207</b>. Renseignement pris : le MX 207 a été scié en 1909. La moitié sert de poulailler à Mme veuve Cueff. J’ai vu les poules.</p><p>Je n’en informerai les Anglais que s’ils le demandent.</p><p class="sig">Th. Le Goffic</p>` },
] },
// ------------------------------------------------------------------ CARTON 4
{ intro: `<p>Chère bénévole, cher bénévole,</p>
<p>La guérite. J’y ai embrassé ma femme. Elle sentait encore l’oignon, la guérite.</p>
<p>Voici la nuit elle-même. Le journal est de la main de Baptiste Ollivier, qui était chargé de tenir le balancier. Cette nuit-là, la France a changé d’heure : à minuit, on a arrêté toutes les horloges du pays pendant neuf minutes et vingt et une secondes, pour laisser à Greenwich le temps de nous rejoindre. Pendant neuf minutes et vingt et une secondes, officiellement, il ne s’est rien passé en France.</p>
<p>J’ai acheté un répondeur. Je ne sais pas s’il marche. Il n’y a rien dessus, sauf une fois, le mardi, quelqu’un qui respire, et puis en anglais : « Honestly. »</p>
<p class="sig">H. Abgrall</p>`,
docs: [
{ id: 'D1', t: 'Journal de la nuit du 10 au 11 mars', k: 'log', h: `<table>
<tr><td>21 h 10</td><td>D prend son service, là-bas. Mlle Morvan est déjà assise.</td></tr>
<tr><td>22 h 50</td><td>M. le chef passe avec sa lanterne. Il vérifie que je sais arrêter une horloge. Il consulte sa montre, dit qu’il va se coucher, et part du côté de la plage.</td></tr>
<tr><td>23 h 29</td><td>Échecs.</td></tr>
<tr><td>0 h 00</td><td>J’arrête le balancier à la main, conformément à la loi.</td></tr>
<tr><td>0 h 00</td><td>Cidre.</td></tr>
<tr><td>0 h 00</td><td>M. Vasseur prend l’appareil pour s’amuser.</td></tr>
<tr><td>0 h 00</td><td>M. Vasseur rend l’appareil et reprend du cidre.</td></tr>
<tr><td>0 h 00</td><td>Réclamation anglaise, billet 4417. Mlle Morvan écrit : « reçu à minuit ». C’est exact.</td></tr>
<tr><td>0 h 00</td><td>Échecs. Mlle Morvan joue, puis plus rien. Elle dit : il va parler.</td></tr>
<tr><td>0 h 00</td><td>Il parle.</td></tr>
<tr><td>0 h 00</td><td>Neuf minutes et vingt et une secondes à la montre de M. Vasseur. Je lâche le balancier. Au même instant la ligne meurt. M. Vasseur dit que c’est moi qui l’ai cassée.</td></tr>
<tr><td>0 h 01</td><td>Mlle Morvan appelle D.</td></tr>
<tr><td>6 h 00</td><td>Mlle Morvan appelle D.</td></tr></table>` },
{ id: 'D2', t: 'Le chef de station au président du Cercle, et la réponse', k: 'letter', h: `<p>Le 9 mars 1911</p><p>Monsieur le président,</p><p>Vous m’apprenez que la banque ferme demain pour toujours, que toute réclamation doit parvenir à la station « au plus tard à minuit, à la pendule de la station », et qu’après cela notre caisse de secours me sera rendue avec ses intérêts. J’en suis soulagé.</p>
<p>Un scrupule cependant. Demain, à minuit, la pendule de la station sera <b>arrêtée</b> et dira minuit pendant neuf minutes et vingt et une secondes. Une réclamation reçue pendant ce temps-là serait donc reçue à minuit. Jusqu’à minuit, ces messieurs les Anglais sont dans leur droit et je n’y toucherai pas. Après, ce serait de la triche. Ne faudrait-il pas fermer la ligne, à la seconde même où l’on arrête la pendule ?</p><p class="sig">Th. Le Goffic</p>
<blockquote>Cher ami, vous êtes impayable. Qui voulez-vous qui pense à cela ? Faites ce qui vous amuse.</blockquote>` },
{ id: 'D3', t: 'Note de service nº 31, affichée le 10 mars', k: 'form', h: `<p>La loi étant la loi, toutes les montres du personnel seront retardées de 9 minutes et 21 secondes cette nuit, à minuit.</p><p>Le chef de station, qui n’aime pas faire les choses au dernier moment, a retardé la sienne <b>cet après-midi à quatre heures</b>.</p><p class="sig">Th. Le Goffic</p>` },
{ id: 'D4', t: 'Télégramme du président, 10 mars, 18 h', k: 'form', h: `<p>AFFREUX. CET APRÈS-MIDI UN M. BIRD GAGNE DIX MILLE FRANCS BILLET 4417. SI RÉCLAMÉ AVANT CE SOIR MINUIT JE PAIE ET IL NE RESTE RIEN NI À MOI NI À VOTRE CAISSE. SI NON RÉCLAMÉ TOUT EST SAUVÉ. PRIEZ.</p><p>Au crayon, en dessous, de la main du chef : <i>4 200. Onze ans. La veuve Guen.</i></p>` },
{ id: 'D5', t: 'Bandes de l’enregistreur, gardées par Mlle Morvan', k: 'tape', fig: 'tapes', h: `<p>Toutes signées D. Les quatre premières étaient attachées avec un ruban. La cinquième était à part.</p>%FIG%` },
{ id: 'D6', t: 'Feuille d’échecs, troisième', k: 'hand', chess: [2, 2], h: `%CHESS%<p>Aux Blancs de jouer.</p>` },
] },
// ------------------------------------------------------------------ CARTON 5
{ intro: `<p>Chère bénévole, cher bénévole,</p>
<p>J’ai failli ne pas vous envoyer ce carton. Ce n’est que du commerce. La moitié d’un code télégraphique, sans la première partie, et des dépêches de légumes. Je m’en servais pour caler l’armoire.</p>
<p>Et pourtant. Mon père vendait du homard, mon grand-père vendait du homard. En 1911, à Pors-Hélou, personne ne vendait de homard aux Anglais. Nous l’aurions su. Nous le leur aurions vendu plus cher.</p>
<p>Le répondeur dit que j’ai un message. J’appuie, et ça l’efface.</p>
<p class="sig">H. Abgrall</p>`,
docs: [
{ id: 'E1', t: 'Code télégraphique « du commerce et des familles », deuxième moitié', k: 'log', h: `<p>Chercher le nombre, lire le sens. Les mots et leurs nombres sont dans la première moitié.</p><div class="book wide2">${K.dict.map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join('')}</div>` },
{ id: 'E2', t: 'Dépêches de nuit signées D, trouvées dans un sabot', k: 'log', h: `<table>${K.M.filter(m => m.from === 'D').map(m => `<tr><td>${m.fr}</td><td>${m.words.join(' ')}</td></tr>`).join('')}</table><p>Avec elles, un double, de la main de Mlle Morvan, d’une dépêche qu’elle a envoyée :</p><table>${K.M.filter(m => m.phrases.includes('CELLE QUI')).map(m => `<tr><td>${m.fr}</td><td>${m.words.join(' ')}</td></tr>`).join('')}</table>` },
{ id: 'E3', t: 'Yves Madec à sa mère, encore', k: 'hand', h: `<p>Le 5 mars</p><p>Chère maman, tu me demandes si l’on fait des affaires à la station. Mlle Morvan, oui. La nuit elle vend aux Anglais des oignons, des artichauts, et depuis vendredi du homard. Je n’ai jamais vu un seul homard. Je le lui ai dit. Elle m’a répondu qu’ils étaient timides.</p><p>Elle a coupé un livre en deux avec le couteau à pain et elle en a mis une moitié au courrier. Je ne dis rien, mais je note. Je lui ai demandé si elle n’avait pas peur qu’on lise ses dépêches. Elle m’a répondu que tout le monde pouvait les lire, et que pour les comprendre il fallait avoir un peu d’avance.</p><p class="sig">Yves</p>` },
] },
// ------------------------------------------------------------------ CARTON 6
{ intro: `<p>Chère bénévole, cher bénévole,</p>
<p>L’armoire penche, tant pis. J’ai remis le livre sur la table.</p>
<p>Donc le seul homme qui ait respecté l’heure est celui qui l’a manquée. Je suis allé m’asseoir un moment au bout du quai.</p>
<p>La banque du Cercle n’a payé personne. Le président a pris le train de sept heures avec la caisse et on a retrouvé de lui un chapeau, à Monaco. M. Vasseur a été mis à la retraite à cause de la panne. Il n’avait rien fait, et il a protesté jusqu’en 1922.</p>
<p>Le dernier carton n’est pas de l’Administration. Il vient de la maison des demoiselles, rue Haute. Je ne sais pas pourquoi on disait « des demoiselles ». Chez nous on ne connaissait que Mlle Morvan, mais je n’ai pas pensé à demander, et maintenant il n’y a plus personne à qui demander.</p>
<p>Mardi j’essaie encore. À neuf heures précises. Après, je me désabonne.</p>
<p class="sig">H. Abgrall</p>`,
docs: [
{ id: 'F1', t: 'Annick Morvan à sa cousine, lettre jamais postée', k: 'hand', h: `<p>Le 15 mars 1911</p>
<p>Ma Jeanne, tu m’as demandé si j’avais été raisonnable. Oui, à la fin.</p>
<p>D devait me dire quelque chose. J’ai la bande sous les yeux. JE NE SUIS PAS, et puis deux points, et puis la ligne est droite jusqu’au bout du rouleau. Deux points, c’est un I. J’ai eu toute la nuit pour finir la phrase, ce n’est pas difficile, il n’y a pas trente-six possibilités. <i>Je ne suis pas ici.</i> Voilà ce qu’on dit à quelqu’un quand on ne viendra pas.</p>
<p>J’y suis allée quand même. Je lui avais dit comment me trouver, c’était une plaisanterie, et j’ai tenu parole : je me suis assise sur une bitte d’amarrage, le dos au bateau, et j’ai lu onze fois la même page. Un homme seul, avec un accent, ce n’était pas compliqué, il n’avait qu’à venir. Quand j’ai levé les yeux, il était descendu trois marchands d’oignons, et une Anglaise avec un carton à chapeau vert, qui est restée longtemps à regarder partout comme si on lui avait volé quelque chose. Elle a fini par me demander l’heure. J’ai regardé ma montre et j’ai dit : <b>onze heures trente et une minutes et vingt et une secondes</b>, parce que j’étais de mauvaise humeur.</p>
<p>Je n’ai pas changé ma montre, tu sais. L’Administration a changé ses pendules, je garde mes neuf minutes. Elles m’ont coûté assez cher.</p><p class="sig">Annick</p>` },
{ id: 'F2', t: 'Le chef de station, retraité, à l’électricien, retraité', k: 'letter', h: `<p>Janvier 1922</p><p>Monsieur Vasseur,</p><p>Vous cherchez depuis onze ans qui a rompu le câble. Vous trouverez ci-joint une clef. J’ai rendu à la caisse quatre mille deux cents francs, à raison de trente-trois francs par mois, et j’ai attendu d’avoir fini pour vous écrire, ce qui était une lâcheté de plus.</p><p>Je me croyais à l’heure.</p><p class="sig">Th. Le Goffic</p><p>P.-S. Baptiste n’a rien cassé. Dites-le-lui.</p>` },
{ id: 'F3', t: '« L’Écho de l’Arvor », Brest, 2 juin 1929 : les échecs', k: 'print', fig: 'black', h: `<p><b>Nº 88. Les Blancs jouent et font mat en deux coups.</b></p>%FIG%<p>Notre imprimeur s’excuse : une caisse est tombée et il ne lui reste plus une seule pièce blanche. Nous donnons les noires. Les blanches seront publiées dès que possible.</p><p>Position tirée d’une partie réellement jouée, à distance, et envoyée par Mlle M., de Brest, qui nous écrit : « Mon adversaire me doit un coup depuis dix-huit ans. Je l’ai trouvé entre-temps. Je voudrais seulement savoir s’il l’avait vu. »</p>` },
] },
];
