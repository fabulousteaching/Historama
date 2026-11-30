// node ueben/pruefen.js : prüft die Übungsinhalte (Verweise auf Lernziele und Stationen, Antwortmöglichkeiten, Bilder, Schreibweise)
const fs = require('fs'), path = require('path'), dir = __dirname;
global.UEBEN = { ep:{}, texte:{}, add(e){ this.ep[e.id] = e; } };
for (const f of ['texte', 'alt', 'jung', 'bronze', 'eisen', 'roemer', 'mittel']) (0, eval)(fs.readFileSync(path.join(dir, f + '.js'), 'utf8'));
let bad = 0; const err = (...a) => { bad++; console.log('FEHLER', ...a); }, G = new Set(['g1', 'g2', 'g3']);
for (const id in UEBEN.ep){ const E = UEBEN.ep[id], T = UEBEN.texte[id], Z = new Set(E.ziele.map(z => z[0])), used = new Set(), n = {};
  const z = (v, wo) => { if (v === null || v === undefined) return; if (!Z.has(v) && !G.has(v)) err(id, wo, 'unbekanntes Lernziel', v); used.add(v); };
  const st = (v, wo) => { if (v && !T.stationen[v]) err(id, wo, 'unbekannte Station', v); };
  const txt = (s, wo) => { if (/ß/.test(s)) err(id, wo, 'ß im Text:', s); if (/\s{2,}/.test(s)) err(id, wo, 'doppelte Leerzeichen:', s); };
  const walk = (v, wo) => { if (typeof v === 'string') txt(v, wo); else if (Array.isArray(v)) v.forEach(x => walk(x, wo)); else if (v && typeof v === 'object') for (const k in v){ txt(k, wo); walk(v[k], wo); } };
  walk(E, id);
  const terms = new Set(); for (const b of E.begriffe){ if (terms.has(b[0])) err(id, 'Begriff doppelt', b[0]); terms.add(b[0]); z(b[2], 'begriffe'); st(b[3], 'begriffe ' + b[0]); if (/\.$/.test(b[1])) err(id, 'Erklärung endet mit Punkt:', b[0]); }
  const defs = new Set(E.begriffe.map(b => b[1])); if (defs.size !== E.begriffe.length) err(id, 'Erklärungen doppelt');
  for (const a of E.aussagen){ if (typeof a[1] !== 'boolean') err(id, 'Aussage ohne wahr/falsch', a[0]); if (!a[1] && !a[2]) err(id, 'falsche Aussage ohne Erklärung', a[0]); z(a[3], 'aussagen'); }
  const tr = E.aussagen.filter(a => a[1]).length; n.wahr = tr + '/' + E.aussagen.length;
  for (const f of E.fragen){ if (f[1].length !== 4 || new Set(f[1]).size !== 4) err(id, 'Frage braucht 4 verschiedene Antworten', f[0]); z(f[3], 'fragen'); st(f[4], 'fragen ' + f[0]); }
  for (const k in E.quiz || {}){ if (!T.quiz[k]) err(id, 'Quizfrage fehlt', k); z(E.quiz[k], 'quiz'); }
  for (const q of T.quiz) if (new Set(q[1]).size !== q[1].length) err(id, 'Quiz: Antworten doppelt', q[0]);
  for (const r of E.reihen){ if (r[1].length < 3 || new Set(r[1]).size !== r[1].length) err(id, 'Reihe', r[0]); z(r[2], 'reihen'); st(r[3], 'reihen ' + r[0]); }
  for (const s of E.sortieren){ const all = Object.values(s[1]).flat(); if (Object.keys(s[1]).length < 2 || all.length < 4 || new Set(all).size !== all.length) err(id, 'Sortieren', s[0]); z(s[2], 'sortieren'); }
  for (const l of E.luecken){ const g = l[0].match(/\[[^\]]+\]/g) || []; if (!g.length) err(id, 'Lückensatz ohne Lücke', l[0]); z(l[1], 'luecken'); }
  for (const k of E.karten){ if (k[1].length < 3) err(id, 'Karte mit zu wenig Punkten', k[0]); z(k[2], 'karten'); st(k[3], 'karten ' + k[0]); }
  for (const r of E.raetsel){ if (r[0].length !== 3 || r[2].length !== 3 || r[2].includes(r[1])) err(id, 'Rätsel', r[1]); z(r[3], 'raetsel'); }
  for (const b of E.bilder){ if (!fs.existsSync(path.join(dir, '..', 'bilder', 'c', b[0] + '.dat'))) err(id, 'Bild fehlt', b[0]); }
  if (new Set(E.bilder.map(b => b[1])).size < 4) err(id, 'zu wenig verschiedene Bildnamen');
  if ((E.merkmale || []).length < 6) err(id, 'zu wenig Merkmale'); for (const k of ['bauten', 'berufe', 'kleidung']) if (!E.vergleich || !E.vergleich[k]) err(id, 'Vergleich fehlt', k);
  for (const g of Z) if (!used.has(g)) err(id, 'Lernziel ohne Aufgaben', g);
  // wie viele Bausteine je Lernziel
  const cnt = {}; const c = v => { if (v) cnt[v] = (cnt[v] || 0) + 1; }; E.begriffe.forEach(b => c(b[2])); E.aussagen.forEach(a => c(a[3])); E.fragen.forEach(f => c(f[3])); Object.values(E.quiz || {}).forEach(c); E.reihen.forEach(r => c(r[2])); E.sortieren.forEach(s => c(s[2])); E.luecken.forEach(l => c(l[1])); E.karten.forEach(k => c(k[2])); E.raetsel.forEach(r => c(r[3]));
  console.log(id.padEnd(7), 'Ziele', E.ziele.length, '| Begriffe', E.begriffe.length, '| Aussagen', n.wahr, 'wahr | Fragen', E.fragen.length, '+ Quiz', T.quiz.length, '| Reihen', E.reihen.length, '| Sortieren', E.sortieren.length, '| Lücken', E.luecken.length, '| Karten', E.karten.length, '| Rätsel', E.raetsel.length, '| Bilder', E.bilder.length, '| je Ziel:', E.ziele.map(g => g[0] + ':' + (cnt[g[0]] || 0)).join(' '));
}
console.log(bad ? bad + ' FEHLER' : 'alles in Ordnung'); process.exit(bad ? 1 : 0);
