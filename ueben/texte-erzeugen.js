// node ueben/texte-erzeugen.js : liest die Texte (STATIONS) und Quizfragen (QUIZ) aus den sechs Welten und schreibt ueben/texte.js.
// Nach jeder Änderung an den Texten einer Welt neu ausführen, damit der Übungsraum dieselben Texte hat.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..');
const W = { alt:'altsteinzeit', jung:'jungsteinzeit', bronze:'bronzezeit', eisen:'eisenzeit', roemer:'roemerzeit', mittel:'mittelalter' };
const grab = (src, name) => { const a = src.indexOf('const ' + name + ' = ['); if (a < 0) return []; const b = src.indexOf('\n];', a); return (0, eval)('(' + src.slice(a + ('const ' + name + ' = ').length, b + 2) + ')'); };
const out = {};
for (const id in W){ const src = fs.readFileSync(path.join(dir, W[id] + '.html'), 'utf8'), st = {};
  for (const s of grab(src, 'STATIONS')) st[s.id] = { t:s.title, x:s.text, f:s.fact };
  out[id] = { welt:W[id], stationen:st, quiz:grab(src, 'QUIZ').map(q => [q.q, q.a, q.why || '']) }; }
fs.writeFileSync(path.join(__dirname, 'texte.js'), '/* Erzeugt von ueben/texte-erzeugen.js aus den Welten. Nicht von Hand ändern. */\nUEBEN.texte = ' + JSON.stringify(out) + ';\n');
for (const id in out) console.log(id, Object.keys(out[id].stationen).length, 'Stationen,', out[id].quiz.length, 'Quizfragen');
