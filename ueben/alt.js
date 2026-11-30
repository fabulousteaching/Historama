/* Übungsinhalte Altsteinzeit. Grundlage: die Texte der Welt und die Lernziele.
   begriffe: [Begriff, Erklärung, Lernziel, Station] · aussagen: [Aussage, stimmt?, Erklärung, Lernziel]
   fragen: [Frage, [richtig, falsch, falsch, falsch], Erklärung, Lernziel, Station] · quiz: Nummer der Quizfrage der Welt → Lernziel
   reihen: [Titel, Schritte in der richtigen Reihenfolge, Lernziel, Station] · sortieren: [Titel, { Gruppe:[…] }, Lernziel]
   luecken: [Satz mit [Lücken], Lernziel] · karten: [Frage, Kernpunkte, Lernziel, Station] · raetsel: [[Hinweise], Lösung, [falsche], Lernziel]
   bilder: [Clipart, Bezeichnung] · merkmale: typische Dinge der Epoche · vergleich: Bauten, Berufe, Kleidung */
UEBEN.add({ id:'alt',
  ziele:[
    ['a1', 'Ich kann den Begriff «Nomaden» erklären und begründen, wieso die Menschen so gelebt haben.'],
    ['a2', 'Ich kann Vor- und Nachteile des damaligen Lebensstils nennen.'],
    ['a3', 'Ich kann die Bedeutung des Feuers erklären.'],
    ['a4', 'Ich kann erklären, wie die Menschen zu ihrer Nahrung kamen.'],
    ['a5', 'Ich kann erklären, wie die Menschen Feuer gemacht haben.'],
    ['a6', 'Ich kann erklären, wie gejagt wurde und was mit der Beute passiert ist.'],
    ['a7', 'Ich kann erklären, weshalb Rituale wichtig waren, und Beispiele nennen.']
  ],
  begriffe:[
    ['Nomaden', 'Menschen, die von Ort zu Ort ziehen und keinen festen Wohnort haben', 'a1', 'nomaden'],
    ['sesshaft', 'an einem Ort wohnen bleiben', 'a1', 'nomaden'],
    ['Jäger und Sammler', 'so nennt man die Menschen der Altsteinzeit: Sie jagten Tiere und sammelten Pflanzen', 'a4', 'aelteste'],
    ['Feuerbogen', 'Werkzeug zum Feuermachen: Eine Schnur dreht einen Holzstock schnell hin und her', 'a5', 'feuerbogen'],
    ['Feuerstein', 'Stein, der beim Abschlagen sehr scharfe Kanten bekommt', 'a6', 'steinwerkzeug'],
    ['Harpune', 'Speer mit Widerhaken zum Fischen', 'a4', 'knochenwerkzeug'],
    ['Leister', 'Fischspeer mit drei Zinken', 'a4', 'leister'],
    ['Sehnen', 'feste Bänder aus dem Körper der Tiere, die man als Faden zum Nähen brauchte', 'a6', 'naehen'],
    ['Mammut', 'riesiges Tier der Eiszeit mit dickem, zotteligem Fell', 'a6', 'mammut'],
    ['Höhlenmalerei', 'Bilder an den Wänden von Höhlen, oft mit Jagdszenen', 'a7', 'malerei'],
    ['Ritual', 'feierliche Handlung, bei der die Menschen zum Beispiel um eine gute Jagd baten', 'a7', 'schmuck'],
    ['Elfenbein', 'Material, aus dem die Stosszähne der Mammuts bestehen', 'a7', 'schmuck']
  ],
  aussagen:[
    ['Die Menschen der Altsteinzeit wohnten ihr ganzes Leben am gleichen Ort.', false, 'Sie waren Nomaden und zogen von Ort zu Ort.', 'a1'],
    ['Nomaden gingen dorthin, wo sie Nahrung fanden.', true, '', 'a1'],
    ['Ein Zelt konnte man schnell zusammenpacken und mitnehmen.', true, '', 'a1'],
    ['Die Menschen bauten feste Häuser aus Stein.', false, 'Sie bauten kleine Zelte aus Ästen oder Knochen und Tierhäuten.', 'a1'],
    ['Erst in der Jungsteinzeit wurden die Menschen langsam sesshaft.', true, '', 'a1'],
    ['Die Menschen spürten das Wetter stark: Regen, Wind, Hitze und Kälte.', true, '', 'a2'],
    ['Nomaden konnten grosse Vorräte für viele Monate mitnehmen.', false, 'Wer immer weiterzieht, kann nur wenig tragen. Vorräte gab es kaum.', 'a2'],
    ['Wer weiterzieht, findet immer wieder neue Plätze zum Jagen und Sammeln.', true, '', 'a2'],
    ['Mit dem Feuer konnten die Menschen ihre Behausungen heizen und beleuchten.', true, '', 'a3'],
    ['Das Feuer brauchte man nur, um Licht zu haben.', false, 'Es gab auch Wärme, und man konnte darauf kochen und braten.', 'a3'],
    ['Auf dem Feuer wurde das Fleisch gebraten oder gekocht.', true, '', 'a3'],
    ['Feuer machten die Menschen mit Streichhölzern.', false, 'Sie machten es mit dem Feuerbogen.', 'a5'],
    ['Beim Feuerbogen dreht sich ein Holzstock so schnell, dass das Holz heiss wird.', true, '', 'a5'],
    ['Schon die Kinder lernten, wie man Feuer macht.', true, '', 'a5'],
    ['Im Winter fanden die Menschen besonders viele Beeren und Pilze.', false, 'In den kalten Monaten konnte man nichts sammeln. Dann waren die Menschen auf die Jagd angewiesen.', 'a4'],
    ['Die Menschen sammelten Früchte, Beeren, Pilze und Nüsse.', true, '', 'a4'],
    ['Gefischt wurde mit Harpunen, Fischspeeren und Netzen aus Pflanzenfasern.', true, '', 'a4'],
    ['Die Menschen der Altsteinzeit kauften ihr Essen auf dem Markt.', false, 'Sie jagten, fischten und sammelten alles selbst.', 'a4'],
    ['Grosse Tiere wie das Mammut trieben die Jäger in einen Sumpf oder über eine Klippe.', true, '', 'a6'],
    ['Von einem erlegten Tier brauchte man nur das Fleisch.', false, 'Man verwertete alles: Fleisch, Fell, Haut, Knochen und Sehnen.', 'a6'],
    ['Aus den Häuten der Tiere machte man Kleider und Zelte.', true, '', 'a6'],
    ['Getrocknetes Fleisch wird schneller schlecht als frisches.', false, 'Getrocknetes oder geräuchertes Fleisch hält länger.', 'a6'],
    ['Die ersten Jagdwaffen waren Keulen und Speere aus Stein und Holz.', true, '', 'a6'],
    ['Die Jäger lernten, die Spuren der Tiere zu lesen.', true, '', 'a6'],
    ['Viele Höhlenbilder zeigen Jagdszenen.', true, '', 'a7'],
    ['Bei Ritualen baten die Menschen um eine erfolgreiche Jagd.', true, '', 'a7'],
    ['Man weiss ganz genau, warum die Menschen an die Höhlenwände gemalt haben.', false, 'Man weiss es nicht genau. Man glaubt, dass die Bilder mit Ritualen zu tun hatten.', 'a7'],
    ['Kleine Figuren aus Knochen oder Elfenbein hatten vermutlich eine wichtige Bedeutung.', true, '', 'a7']
  ],
  fragen:[
    ['Wieso zogen die Menschen der Altsteinzeit immer weiter?', ['Weil sie dorthin gingen, wo sie Nahrung fanden', 'Weil sie gerne reisten', 'Weil ein König es befahl', 'Weil ihre Häuser zu klein wurden'], 'Nomaden zogen den Tieren und den Pflanzen nach, von denen sie lebten.', 'a1', 'nomaden'],
    ['Warum bauten Nomaden Zelte und keine festen Häuser?', ['Zelte kann man schnell abbauen und mitnehmen', 'Sie hatten kein Holz', 'Feste Häuser waren verboten', 'Zelte sind wärmer als Häuser'], 'Wer oft weiterzieht, braucht eine Behausung, die man schnell zusammenpacken kann.', 'a1', 'nomaden'],
    ['Welches ist ein Vorteil des Nomadenlebens?', ['Man kann dorthin ziehen, wo es gerade Nahrung gibt', 'Man hat immer ein warmes Haus', 'Man kann grosse Vorräte anlegen', 'Man muss nie jagen'], 'Wer weiterzieht, findet immer wieder neue Jagdgebiete und Sammelplätze.', 'a2', 'nomaden'],
    ['Welches ist ein Nachteil des Nomadenlebens?', ['Man ist dem Wetter ausgesetzt und hat kaum Vorräte', 'Man findet nie neue Nahrung', 'Man muss Steuern bezahlen', 'Man darf nicht jagen'], 'Die Menschen lebten draussen in der Natur und mussten sich ständig anpassen.', 'a2', 'aelteste'],
    ['Wofür brauchten die Menschen das Feuer NICHT?', ['Um Metall zu schmelzen', 'Um zu heizen', 'Um Licht zu haben', 'Um Fleisch zu braten'], 'Metall kannten die Menschen der Steinzeit noch nicht.', 'a3', 'feuer'],
    ['Warum nennt man das Feuer «das Herz des Lagers»?', ['Weil es wärmt, Licht gibt und man darauf kocht', 'Weil es rot ist wie ein Herz', 'Weil es nie ausgeht', 'Weil man es nur an Festen anzündete'], 'Die Entdeckung des Feuers hat das Leben viel einfacher gemacht.', 'a3', 'feuer'],
    ['Was passiert beim Feuerbogen?', ['Ein Holzstock dreht sich schnell, das Holz wird heiss und beginnt zu brennen', 'Zwei Steine werden aneinandergeklebt', 'Ein Pfeil wird ins Feuer geschossen', 'Die Sonne zündet den Bogen an'], 'Durch die Reibung wird das Holz heiss – wie deine Hände, wenn du sie schnell aneinander reibst.', 'a5', 'feuerbogen'],
    ['Woher bekamen die Menschen ihr Essen?', ['Sie jagten, fischten und sammelten', 'Sie kauften es auf dem Markt', 'Sie bauten Getreide auf Feldern an', 'Sie hielten Kühe im Stall'], 'Darum nennt man sie Jäger und Sammler.', 'a4', 'sammeln'],
    ['Warum hing das Essen von der Jahreszeit ab?', ['Weil man im Winter nichts sammeln konnte', 'Weil die Läden im Winter zu waren', 'Weil es im Sommer keine Tiere gab', 'Weil man im Frühling fasten musste'], 'In den kalten Monaten waren die Menschen mehr auf die Jagd angewiesen.', 'a4', 'sammeln'],
    ['Was machte man mit Fleisch und Fisch, damit sie länger halten?', ['Man trocknete oder räucherte sie', 'Man legte sie ins Wasser', 'Man vergrub sie im Sand', 'Man kochte sie in Öl'], 'Getrocknet und geräuchert verderben Fleisch und Fisch nicht so schnell.', 'a6', 'trocknen'],
    ['Wozu half den Jägern die Sprache?', ['Sie konnten die Jagd zusammen planen', 'Sie konnten Briefe schreiben', 'Sie konnten mit den Tieren reden', 'Sie konnten die Tiere erschrecken'], 'Gemeinsam geplant gelingt die Jagd besser.', 'a6', 'spuren'],
    ['Was glaubt man: Wozu dienten die Höhlenbilder?', ['Sie hatten mit Ritualen zu tun, etwa der Bitte um eine gute Jagd', 'Sie waren Wegweiser zum nächsten Dorf', 'Sie waren Werbung für Jäger', 'Sie zeigten den Kindern die Buchstaben'], 'Viele Bilder zeigen Jagdszenen. Darum glaubt man, dass sie mit Ritualen zu tun hatten.', 'a7', 'malerei'],
    ['Worum baten die Menschen bei Ritualen?', ['Um eine erfolgreiche Jagd, eine gute Ernte oder viele Kinder', 'Um neue Kleider', 'Um schönes Wetter für ein Fest', 'Um ein grösseres Zelt'], 'Dazu gehörten vermutlich auch die kleinen Tier- und Frauenfiguren.', 'a7', 'schmuck']
  ],
  quiz:{ 0:'a1', 1:'a5', 2:'a1', 3:'a6', 4:'a6', 5:'a4', 6:'a7', 9:'a1', 10:'a4', 11:'a4', 12:'a6' },
  reihen:[
    ['So macht man Feuer mit dem Feuerbogen.', ['Die Schnur des Bogens um einen Holzstock wickeln', 'Den Stock auf ein Holzstück stellen', 'Den Bogen schnell hin und her ziehen', 'Der Stock dreht sich, das Holz wird heiss', 'Die heisse Stelle beginnt zu brennen'], 'a5', 'feuerbogen'],
    ['So lief die Jagd auf ein Mammut ab.', ['Die Jäger lesen die Spuren und finden das Tier', 'Sie planen die Jagd gemeinsam', 'Sie treiben das Mammut in einen Sumpf', 'Das schwere Tier bleibt stecken und wird erlegt', 'Fleisch, Fell, Haut und Knochen werden verwertet'], 'a6', 'mammut'],
    ['Vom Fisch im Fluss zum Vorrat.', ['Der Fischer zielt mit der Harpune auf einen Fisch', 'Er bringt den Fisch zur Frau am Ufer', 'Sie nimmt den Fisch aus', 'Ein Kind hängt ihn ans Gestell', 'Wind und Rauch machen den Fisch haltbar'], 'a4', 'harpune']
  ],
  sortieren:[
    ['Vorteil oder Nachteil? So lebten die Nomaden.', { 'Vorteil':['Man zieht dorthin, wo es Nahrung gibt', 'Das Zelt ist schnell abgebaut', 'Man braucht nur wenig Besitz'], 'Nachteil':['Regen, Wind und Kälte spürt man stark', 'Im Winter kann man nichts sammeln', 'Man kann kaum Vorräte mitnehmen'] }, 'a2'],
    ['Was wurde aus der Beute? Ordne zu.', { 'Nahrung':['Fleisch braten', 'Fleisch trocknen'], 'Wärme und Wohnen':['Felle als Decke', 'Häute für Kleider und Zelte'], 'Werkzeug und Nähen':['Knochen für Nadeln', 'Sehnen als Faden', 'Geweih für Harpunen'] }, 'a6'],
    ['Jagen, Fischen oder Sammeln?', { 'Jagen':['Speer', 'Pfeil und Bogen', 'Mammut'], 'Fischen':['Harpune', 'Leister', 'Netz aus Pflanzenfasern'], 'Sammeln':['Beeren', 'Pilze', 'Nüsse'] }, 'a4']
  ],
  luecken:[
    ['Die Menschen der Altsteinzeit waren [Nomaden]. Sie hatten keinen festen [Wohnort].', 'a1'],
    ['Sie zogen dorthin, wo sie [Nahrung] fanden. Darum bauten sie [Zelte], die man schnell zusammenpacken konnte.', 'a1'],
    ['Das Feuer gab den Menschen [Wärme] und [Licht]. Auf dem Feuer wurde auch [gekocht].', 'a3'],
    ['Feuer machte man mit dem [Feuerbogen]. Der Holzstock [dreht] sich, bis das Holz heiss wird.', 'a5'],
    ['Die Menschen jagten Tiere und [sammelten] Beeren, Pilze und Nüsse. Im [Winter] waren sie mehr auf die Jagd angewiesen.', 'a4'],
    ['Grosse Tiere wie das [Mammut] trieben die Jäger in einen [Sumpf] oder über eine Klippe.', 'a6'],
    ['Aus den Häuten machte man [Kleider] und Zelte. Die [Sehnen] dienten als Faden zum Nähen.', 'a6'],
    ['Viele Höhlenbilder zeigen [Jagdszenen]. Bei [Ritualen] baten die Menschen um eine gute Jagd.', 'a7']
  ],
  karten:[
    ['Erkläre den Begriff «Nomaden». Wieso lebten die Menschen so?', ['Nomaden ziehen von Ort zu Ort', 'Sie haben keinen festen Wohnort', 'Sie gehen dorthin, wo sie Nahrung finden', 'Darum wohnten sie in Zelten, die man schnell abbauen kann'], 'a1', 'nomaden'],
    ['Nenne Vorteile und Nachteile des Lebens als Nomade.', ['Vorteil: Man zieht dorthin, wo es Nahrung gibt', 'Vorteil: Das Zelt ist schnell abgebaut, man braucht wenig', 'Nachteil: Man ist Regen, Wind und Kälte ausgesetzt', 'Nachteil: Im Winter findet man nichts zu sammeln, Vorräte gibt es kaum'], 'a2', 'aelteste'],
    ['Wieso war das Feuer für die Menschen so wichtig?', ['Es gibt Wärme: Man kann die Behausung heizen', 'Es gibt Licht', 'Man kann darauf kochen und Fleisch braten', 'Mit dem Rauch werden Fleisch und Fisch haltbar'], 'a3', 'feuer'],
    ['Wie kamen die Menschen zu ihrer Nahrung?', ['Sie jagten Tiere', 'Sie fischten', 'Sie sammelten Früchte, Beeren, Pilze und Nüsse', 'Was es gab, hing von der Jahreszeit ab'], 'a4', 'sammeln'],
    ['Erkläre, wie man mit dem Feuerbogen Feuer macht.', ['Die Schnur ist um einen Holzstock gewickelt', 'Der Stock steht auf einem Holzstück', 'Man zieht den Bogen schnell hin und her, der Stock dreht sich', 'Durch die Reibung wird das Holz heiss und brennt'], 'a5', 'feuerbogen'],
    ['Wie jagten die Menschen, und was machten sie mit der Beute?', ['Waffen: Keulen und Speere, später Pfeil und Bogen', 'Sie lasen Spuren und planten die Jagd gemeinsam', 'Grosse Tiere trieben sie in einen Sumpf oder über eine Klippe', 'Alles wurde verwertet: Fleisch, Fell, Haut, Knochen und Sehnen'], 'a6', 'trocknen'],
    ['Weshalb waren Rituale wichtig? Nenne Beispiele.', ['Die Menschen baten um etwas Wichtiges: eine erfolgreiche Jagd, eine gute Ernte oder viele Kinder', 'Beispiel: Höhlenmalereien mit Jagdszenen', 'Beispiel: kleine Tierfiguren und Frauenfiguren', 'Ganz genau weiss man es heute nicht'], 'a7', 'malerei']
  ],
  raetsel:[
    [['Mich braucht man, wenn man keine Streichhölzer hat.', 'Ich habe eine Schnur, die um einen Holzstock gewickelt ist.', 'Zieht man mich schnell hin und her, wird das Holz heiss.'], 'Feuerbogen', ['Harpune', 'Leister', 'Knochenflöte'], 'a5'],
    [['Ich lebte in der Eiszeit.', 'Mein Fell ist dick und zottelig.', 'Aus meinen Stosszähnen bauten die Menschen Zelte.'], 'Mammut', ['Rentier', 'Lachs', 'Wolf'], 'a6'],
    [['Ich bin ein Speer.', 'Man braucht mich im Wasser.', 'Meine Widerhaken halten den Fisch fest.'], 'Harpune', ['Keule', 'Feuerbogen', 'Nadel'], 'a4'],
    [['Ich bin das Herz des Lagers.', 'Ich gebe Wärme und Licht.', 'Auf mir wird das Fleisch gebraten.'], 'Feuer', ['Zelt', 'Höhle', 'Fluss'], 'a3'],
    [['Wir bleiben nie lange am gleichen Ort.', 'Unser Zelt ist schnell zusammengepackt.', 'Wir ziehen dorthin, wo es Nahrung gibt.'], 'Nomaden', ['Bauern', 'Ritter', 'Römer'], 'a1'],
    [['Mich findet man tief in Höhlen.', 'Ich zeige oft Tiere und Jagdszenen.', 'Gemalt wurde ich mit Holzkohle und farbiger Erde.'], 'Höhlenmalerei', ['Knochenflöte', 'Tierfigur', 'Feuerstelle'], 'a7']
  ],
  bilder:[['z1-axt', 'Steinbeil'], ['z1-behausung', 'Zelt aus Knochen und Fellen'], ['z1-feuer', 'Feuerstelle'], ['z1-hoehlenmalerei', 'Höhlenmalerei'], ['z1-kleidung-1', 'Kleider aus Fell und Tierhaut']],
  merkmale:['Zelte aus Knochen und Tierhäuten', 'Mammutjagd', 'Höhlenmalerei', 'Feuerbogen', 'Werkzeuge aus Feuerstein', 'Nomaden: immer unterwegs', 'Kleider aus Fell und Tierhaut', 'Jäger und Sammler'],
  vergleich:{ bauten:'Zelte aus Ästen oder Knochen und Tierhäuten, manchmal Höhlen', berufe:'Alle jagen, fischen und sammeln. Eigene Berufe gibt es noch nicht', kleidung:'Tierhäute und Felle, mit Knochennadeln und Sehnen genäht' }
});
