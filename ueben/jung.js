/* Übungsinhalte Jungsteinzeit. Aufbau der Einträge: siehe ueben/alt.js */
UEBEN.add({ id:'jung',
  ziele:[
    ['j1', 'Ich kann erklären, wieso die Menschen das Nomadenleben aufgegeben haben.'],
    ['j2', 'Ich kann Vorteile nennen, die der Anbau von Ackerfeldern brachte.'],
    ['j3', 'Ich kann erklären, wie sich das Verhältnis zu den Tieren geändert hat.'],
    ['j4', 'Ich kann drei neue Erfindungen nennen (Langhäuser, Töpferei, Rad) und ihre Vorteile erklären.']
  ],
  begriffe:[
    ['sesshaft', 'an Ort und Stelle bleiben und nicht mehr weiterziehen', 'j1', 'ernte'],
    ['Ackerbau', 'Samen in die Erde säen, damit neues Getreide wächst', 'j2', 'saat'],
    ['Viehzucht', 'wilde Tiere zähmen und züchten', 'j3', 'hund'],
    ['Langhaus', 'festes Holzhaus der Bauern, etwa 20 Meter lang', 'j4', 'langhaus'],
    ['Flechtwerk', 'biegsame Äste, die man zwischen die Holzpfosten einer Wand flicht', 'j4', 'hausbau'],
    ['Keramik', 'im Feuer gebrannter, steinharter Ton', 'j4', 'brennen'],
    ['Sichel', 'Werkzeug mit Feuersteinklingen, mit dem man das Getreide schneidet', 'j2', 'ernte'],
    ['Mahlstein', 'grosser, flacher Stein, auf dem man Körner zu Mehl reibt', 'j2', 'mahlen'],
    ['roden', 'Bäume fällen, um Platz für Felder und Weiden zu schaffen', 'j2', 'roden'],
    ['räuchern', 'Fleisch in den Rauch hängen, damit es lange hält', 'j3', 'fleisch'],
    ['Einbaum', 'Boot aus einem einzigen, ausgehöhlten Baumstamm', 'j1', 'fluss'],
    ['Auerochse', 'grosses, wildes Rind, aus dem das Hausrind gezüchtet wurde', 'j3', 'rinder'],
    ['Speicher', 'Vorratshaus auf Pfosten für das Getreide', 'j2', 'vorrat']
  ],
  aussagen:[
    ['In der Jungsteinzeit wurden die Menschen sesshaft.', true, '', 'j1'],
    ['Die Bauern zogen weiterhin den Tierherden hinterher.', false, 'Die Nahrung wuchs jetzt vor Ort. Die Menschen mussten nicht mehr weiterziehen.', 'j1'],
    ['Weil das Getreide auf dem Feld wächst, lohnt es sich, am gleichen Ort zu bleiben.', true, '', 'j1'],
    ['Die Bauern bauten ihre Dörfer gerne an Flussufern.', true, '', 'j1'],
    ['Als die Menschen sesshaft wurden, gab es immer weniger Kinder.', false, 'Es gab mehr Kinder: Die Mütter mussten nicht mehr umherziehen, und der Ackerbau ernährte mehr Menschen.', 'j1'],
    ['Wer sesshaft ist, kann Vorräte für den Winter anlegen.', true, '', 'j2'],
    ['Mit dem Ackerbau konnten mehr Menschen ernährt werden.', true, '', 'j2'],
    ['Alle Körner wurden gegessen. Für das nächste Jahr sammelte man neue im Wald.', false, 'Einen Teil der Körner säten die Bauern im Frühling wieder aus.', 'j2'],
    ['Aus Getreide machte man Mehl und daraus Brot.', true, '', 'j2'],
    ['Getreide kann man lange aufbewahren.', true, '', 'j2'],
    ['Für die Felder musste zuerst Wald gerodet werden.', true, '', 'j2'],
    ['In der Jungsteinzeit zähmten und züchteten die Menschen wilde Tiere.', true, '', 'j3'],
    ['Um Fleisch zu essen, mussten die Bauern immer auf die Jagd gehen.', false, 'Sie hielten Tiere und schlachteten sie, wenn sie Fleisch brauchten.', 'j3'],
    ['Der Hund stammt vom Wolf ab und ist das älteste Haustier.', true, '', 'j3'],
    ['Schafe, Ziegen und Rinder lieferten Milch, Fleisch und Felle.', true, '', 'j3'],
    ['Das Hausschwein wurde aus dem Mammut gezüchtet.', false, 'Das Hausschwein stammt vom Wildschwein ab.', 'j3'],
    ['Milch war ein neues Nahrungsmittel. Daraus machte man auch Käse.', true, '', 'j3'],
    ['Rinder zogen gegen Ende der Jungsteinzeit sogar Wagen.', true, '', 'j3'],
    ['Die Langhäuser waren aus Holzpfosten, Flechtwerk und Lehm gebaut.', true, '', 'j4'],
    ['Ein Langhaus konnte man in wenigen Minuten abbauen und mitnehmen.', false, 'Langhäuser waren feste Häuser. Das lohnt sich nur, wenn man am Ort bleibt.', 'j4'],
    ['Die Töpferin formte ihre Gefässe auf einer Töpferscheibe.', false, 'Eine Töpferscheibe gab es noch nicht. Sie legte Tonwürste übereinander.', 'j4'],
    ['In Gefässen aus Keramik kann man Lebensmittel aufbewahren und Brei kochen.', true, '', 'j4'],
    ['Schwere Tongefässe machten erst Sinn, als man nicht mehr umherzog.', true, '', 'j4'],
    ['Die ersten Räder waren leicht und hatten Speichen.', false, 'Die ersten Räder waren dicke, schwere Holzscheiben.', 'j4'],
    ['Mit Rad und Wagen konnten Rinder schwere Lasten ziehen.', true, '', 'j4']
  ],
  fragen:[
    ['Wieso gaben die Menschen das Nomadenleben auf?', ['Weil die Nahrung jetzt auf dem Feld und im Stall vor Ort wuchs', 'Weil es keine Tiere mehr gab', 'Weil das Wandern verboten wurde', 'Weil die Zelte kaputt waren'], 'Mit Ackerbau und Viehzucht mussten sie nicht mehr den Tierherden hinterherziehen.', 'j1', 'ernte'],
    ['Was braucht man für den Ackerbau? Darum standen die Dörfer oft am Fluss.', ['Wasser und Sonne', 'Schnee und Eis', 'Sand und Salz', 'Höhlen und Felsen'], 'Am Fluss holten die Bauern auch Trinkwasser und fingen Fische.', 'j1', 'fluss'],
    ['Warum gab es im Dorf mehr Kinder als bei den Nomaden?', ['Die Mütter mussten kein Kind mehr über weite Strecken tragen, und es gab mehr Nahrung', 'Die Kinder kamen aus anderen Dörfern', 'Die Nomaden mochten keine Kinder', 'Im Dorf gab es Kinderärzte'], 'Das nennt man Bevölkerungswachstum: Es gibt immer mehr Menschen.', 'j1', 'familie'],
    ['Welchen Vorteil brachte der Ackerbau?', ['Man konnte Vorräte anlegen und mehr Menschen ernähren', 'Man musste nie mehr arbeiten', 'Es regnete öfter', 'Die Tiere wurden grösser'], 'Getreide lässt sich lange aufbewahren. So gab es auch im Winter genug zu essen.', 'j2', 'vorrat'],
    ['Warum steht der Getreidespeicher auf Pfosten?', ['Damit Mäuse und Feuchtigkeit nicht so leicht hineinkommen', 'Damit man weiter sehen kann', 'Damit er schöner aussieht', 'Damit der Wind ihn dreht'], 'So bleiben die Vorräte trocken und sicher.', 'j2', 'vorrat'],
    ['Was machten die Bauern mit einem Teil der Körner?', ['Sie säten sie im Frühling wieder aus', 'Sie warfen sie in den Fluss', 'Sie verbrannten sie', 'Sie schenkten sie den Wölfen'], 'Nur so wächst im nächsten Jahr wieder neues Getreide.', 'j2', 'vorrat'],
    ['Wie änderte sich das Verhältnis der Menschen zu den Tieren?', ['Sie jagten Tiere nicht nur, sondern zähmten und züchteten sie', 'Sie hatten jetzt Angst vor allen Tieren', 'Sie assen kein Fleisch mehr', 'Sie liessen alle Tiere frei'], 'Das nennt man Viehzucht. So entstanden Hund, Schaf, Ziege, Rind und Schwein.', 'j3', 'hund'],
    ['Welchen Vorteil hat es, eigene Tiere zu halten?', ['Man bekommt Milch und Fleisch, ohne auf die Jagd gehen zu müssen', 'Die Tiere bauen die Häuser', 'Man braucht kein Wasser mehr', 'Die Tiere säen das Getreide'], 'Die Tiere liefern auch Felle, Leder und Knochen für Werkzeuge.', 'j3', 'melken'],
    ['Wobei halfen die Hunde?', ['Sie bewachten das Dorf und halfen beim Hüten', 'Sie zogen den Pflug', 'Sie mahlten das Korn', 'Sie fingen Fische'], 'Dafür bekamen sie Essensreste.', 'j3', 'hund'],
    ['Welche drei Erfindungen gehören zur Jungsteinzeit?', ['Langhaus, Töpferei und Rad', 'Feuerbogen, Zelt und Harpune', 'Schwert, Helm und Schild', 'Burg, Zugbrücke und Fallgatter'], 'Alle drei machen erst Sinn, wenn man an einem Ort bleibt.', 'j4', 'langhaus'],
    ['Welchen Vorteil hat ein Langhaus gegenüber einem Zelt?', ['Es ist fest, warm und bietet Platz für eine grosse Familie und Vorräte', 'Man kann es schneller abbauen', 'Es ist leichter zu tragen', 'Es braucht kein Holz'], 'Im Langhaus gab es eine Feuerstelle, Schlafplätze und Platz für die Vorräte.', 'j4', 'langhaus'],
    ['Wozu brauchte man Gefässe aus Keramik?', ['Zum Aufbewahren, zum Wasserholen und zum Kochen', 'Als Helme', 'Als Räder für den Wagen', 'Als Spielzeug für die Hunde'], 'In der Hitze des Feuers wird der weiche Ton steinhart.', 'j4', 'brennen'],
    ['Warum war das Rad eine so grosse Hilfe?', ['Mit dem Wagen konnten Rinder schwere Lasten ziehen', 'Man konnte damit Getreide mahlen', 'Man konnte damit Feuer machen', 'Es hielt die Wölfe fern'], 'Vorher mussten die Menschen alles selbst tragen.', 'j4', 'rad'],
    ['Was ist am Rad so besonders?', ['In der Natur gibt es nichts Ähnliches zum Abschauen', 'Es wächst auf Bäumen', 'Es war aus Eisen', 'Nur Könige durften es benutzen'], 'Trotzdem wurde es an mehreren Orten gleichzeitig erfunden.', 'j4', 'rad']
  ],
  quiz:{ 0:'j2', 1:'j1', 2:'j4', 3:'j4', 4:'j1', 5:'j3', 6:'j3', 7:'j3', 8:'j3', 9:'j3', 10:'j3', 11:'j3', 12:'j2', 14:'j4', 15:'j4', 16:'j4', 17:'j1', 19:'j2' },
  reihen:[
    ['Vom Korn zum Brot.', ['Die Bäuerin sät die Körner auf die gelockerte Erde', 'Das reife Getreide wird mit der Sichel geschnitten', 'Die Körner werden auf dem Mahlstein zu Mehl gerieben', 'Aus Mehl und Wasser knetet man einen Teig', 'Die Fladen backen auf heissen Steinen'], 'j2', 'brot'],
    ['So entsteht ein Langhaus.', ['Löcher graben und dicke Holzpfosten hineinstellen', 'Biegsame Äste zwischen die Pfosten flechten', 'Lehm auf das Flechtwerk streichen', 'Das Dach mit Stroh oder Schilf decken'], 'j4', 'hausbau'],
    ['So entsteht ein Gefäss aus Keramik.', ['Den Ton zu langen Würsten rollen', 'Die Würste rundherum übereinanderlegen und glatt streichen', 'Das Gefäss mit Mustern verzieren', 'Einige Tage trocknen lassen', 'Im Feuer brennen, bis der Ton steinhart ist'], 'j4', 'toepfern'],
    ['Aus Milch wird Käse.', ['Die Ziege oder Kuh wird gemolken', 'Die Milch wird an einem warmen Ort sauer und dick', 'Sie kommt in ein Tongefäss mit vielen Löchern', 'Die Molke tropft ab', 'Der weiche Käse wird geformt und getrocknet'], 'j3', 'kaese']
  ],
  sortieren:[
    ['Nomaden oder Bauern? Sortiere.', { 'Nomaden (Altsteinzeit)':['ziehen den Tierherden nach', 'wohnen im Zelt', 'nehmen nur das Nötigste mit'], 'Bauern (Jungsteinzeit)':['bleiben am gleichen Ort', 'wohnen im Langhaus', 'legen Vorräte an', 'halten Tiere im Pferch'] }, 'j1'],
    ['Aus welchem wilden Tier wurde welches Haustier? Was liefern sie?', { 'Vom Wolf':['Hund', 'bewacht das Dorf'], 'Vom Auerochsen':['Rind', 'zieht den Wagen'], 'Vom Mufflon':['Schaf'], 'Vom Wildschwein':['Hausschwein', 'frisst Eicheln im Wald'] }, 'j3'],
    ['Welcher Vorteil gehört zu welcher Erfindung?', { 'Langhaus':['Platz für eine grosse Familie', 'warm und fest'], 'Töpferei':['Vorräte bleiben trocken', 'Brei kochen', 'Wasser holen'], 'Rad':['schwere Lasten ziehen', 'Wagen für die Rinder'] }, 'j4']
  ],
  luecken:[
    ['Die Menschen wurden [sesshaft]: Sie blieben an Ort und Stelle. Die Nahrung wuchs jetzt auf dem [Feld].', 'j1'],
    ['Die Bauern bauten ihre Dörfer gerne an [Flussufern]. Für den Ackerbau brauchten sie [Wasser] und Sonne.', 'j1'],
    ['Wer sesshaft ist, kann [Vorräte] anlegen. So gibt es auch im [Winter] genug zu essen.', 'j2'],
    ['Aus Getreide wird [Mehl], und aus Mehl und Wasser wird [Brot].', 'j2'],
    ['Wilde Tiere wurden gezähmt und [gezüchtet]. Aus dem Wolf wurde der [Hund].', 'j3'],
    ['Die Tiere liefern [Milch] und Fleisch. Die Bauern müssen nicht mehr auf die [Jagd] gehen.', 'j3'],
    ['Die Wände der Langhäuser bestehen aus Holzpfosten, [Flechtwerk] und [Lehm]. Das Dach ist mit Stroh gedeckt.', 'j4'],
    ['Im Feuer wird der weiche Ton steinhart. Jetzt heisst er [Keramik].', 'j4'],
    ['Die ersten Räder waren dicke [Holzscheiben]. Mit dem Wagen ziehen [Rinder] schwere Lasten.', 'j4']
  ],
  karten:[
    ['Wieso haben die Menschen das Nomadenleben aufgegeben?', ['Sie erfanden den Ackerbau: Getreide wächst auf dem Feld', 'Sie hielten eigene Tiere (Viehzucht)', 'Die Nahrung war jetzt immer vor Ort', 'Darum mussten sie nicht mehr den Tierherden hinterherziehen'], 'j1', 'ernte'],
    ['Welche Vorteile brachte der Anbau von Ackerfeldern?', ['Die Nahrung wächst vor Ort', 'Getreide lässt sich lange aufbewahren: Vorräte für den Winter', 'Mehr Menschen können ernährt werden', 'Aus Getreide macht man Mehl und Brot'], 'j2', 'vorrat'],
    ['Wie hat sich das Verhältnis zu den Tieren geändert?', ['Früher wurden Tiere nur gejagt', 'Jetzt wurden wilde Tiere gezähmt und gezüchtet', 'Beispiele: Wolf → Hund, Auerochse → Rind, Mufflon → Schaf, Wildschwein → Schwein', 'Die Tiere liefern Milch, Fleisch und Felle, ohne dass man jagen muss'], 'j3', 'hund'],
    ['Nenne drei neue Erfindungen der Jungsteinzeit und je einen Vorteil.', ['Langhaus: festes, warmes Haus für eine grosse Familie und die Vorräte', 'Töpferei: Gefässe zum Aufbewahren, Wasserholen und Kochen', 'Rad: Mit dem Wagen ziehen Rinder schwere Lasten'], 'j4', 'rad'],
    ['Beschreibe, wie ein Langhaus gebaut ist.', ['Etwa 20 Meter lang und über 6 Meter breit', 'Wände aus Holzpfosten und Flechtwerk aus Ästen', 'Das Flechtwerk ist mit Lehm verkleidet', 'Das Dach ist mit Stroh gedeckt'], 'j4', 'langhaus']
  ],
  raetsel:[
    [['Ich bin etwa 20 Meter lang.', 'Meine Wände sind aus Holzpfosten, Flechtwerk und Lehm.', 'In mir wohnt eine grosse Bauernfamilie.'], 'Langhaus', ['Zelt', 'Höhle', 'Speicher'], 'j4'],
    [['In der Natur gibt es nichts, was mir ähnlich ist.', 'Am Anfang war ich eine dicke, schwere Holzscheibe.', 'Mit mir ziehen Rinder einen Wagen.'], 'Rad', ['Mahlstein', 'Sichel', 'Einbaum'], 'j4'],
    [['Zuerst bin ich weich und lasse mich formen.', 'Dann muss ich einige Tage trocknen.', 'Im Feuer werde ich steinhart.'], 'Ton', ['Lehm', 'Brot', 'Käse'], 'j4'],
    [['Mein wilder Vorfahre heult den Mond an.', 'Ich bin das älteste Haustier des Menschen.', 'Ich bewache das Dorf und hüte die Schafe.'], 'Hund', ['Schwein', 'Rind', 'Ziege'], 'j3'],
    [['Ohne mich gäbe es kein Mehl.', 'Auf mir werden Körner hin und her gerieben.', 'Ich bin ein grosser, flacher Stein.'], 'Mahlstein', ['Steinbeil', 'Sichel', 'Webstuhl'], 'j2'],
    [['Ich bin frisch nur kurz haltbar.', 'Man gewinnt mich von Ziegen und Kühen.', 'Aus mir macht man Käse.'], 'Milch', ['Brot', 'Honig', 'Mehl'], 'j3']
  ],
  bilder:[['z2-langhaus-1', 'Langhaus'], ['z2-rad-alt', 'Scheibenrad aus Holz'], ['z2-toepferei', 'Gefässe aus Ton'], ['z2-toepferei-2', 'Töpfern'], ['z2-getreide', 'Getreide'], ['z2-ackerbau-2', 'Getreide ernten'], ['z2-viehzucht', 'Schafe hüten'], ['z2-viehzucht-milch', 'Ziege melken'], ['z2-hund', 'Hund'], ['z2-ackerbau-1', 'Den Acker pflügen']],
  merkmale:['Langhäuser aus Holz, Flechtwerk und Lehm', 'Die ersten Ackerbauern', 'Töpferei ohne Töpferscheibe', 'Erfindung des Rades (Holzscheibe)', 'Geschliffene Steinbeile', 'Wolf wird zum Hund', 'Kleider aus Leinenstoff', 'Die Menschen werden sesshaft'],
  vergleich:{ bauten:'Langhäuser aus Holzpfosten, Flechtwerk und Lehm mit Strohdach', berufe:'Fast alle sind Bauern: Ackerbau und Viehzucht, dazu Töpfern und Weben', kleidung:'Neu: gewebter Leinenstoff, daneben noch Fell und Leder' }
});
