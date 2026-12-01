/* Mitmach-Spiele der Jungsteinzeit (Gerüst: kern.js) */
export default function(W, K){
  const { THREE, SPIEL } = W, sz = SPIEL.szene, V3 = THREE.Vector3;
  const ort = (g, x, y, z) => { const v = g.localToWorld(new V3(x, y, z)); return [v.x, v.y, v.z]; };

  /* ===================== VOM KORN ZUM BROT ===================== */
  /* Vier Schritte an vier Orten des Dorfes, jeweils mit den Figuren der Station: säen, mit der Sichel ernten, auf dem Mahlstein mahlen, backen. */
  const brot = { knopf:'🌾 Selbst vom Korn zum Brot', titel:'Vom Korn zum Brot', gruppe:'brot', stand:[-1.8, -2.9],
    bau(){ const d = this.d = {};
      d.brotM = sz.brot.bread.material.clone(); d.brotAlt = sz.brot.bread.material; d.teig = new THREE.Color('#ead9ae'); d.gold = new THREE.Color('#c98f48'); d.kohle = new THREE.Color('#3e2716'); },
    start(S){ const d = this.d; this.s = { schritt:0, n:0, mehl:0, back:0, drin:false, raus:false, ph:'', zug:0, fehl:0, t:0 };
      Object.assign(sz.saat, { u:0.3, c:0.99, geht:0 }); Object.assign(sz.ernte, { c:0, n:0 }); sz.mahlen.s = 0; Object.assign(sz.brot, { c:0, brot:true, fertig:0 }); sz.brot.bread.material = d.brotM; d.brotM.color.copy(d.teig);
      this.geh(S, 0); },
    geh(S, k){ const s = this.s; s.schritt = k; s.n = 0; s.t = 0; S.knopfWeg(); S.balkenWeg('a');
      if (k === 0){ S.text('Frühling: Tippe, um die Körner auf die lockere Erde zu werfen!'); S.knopf('wurf', '🌱 Körner werfen', { taste:'Space' }, () => this.tu(S)); }
      if (k === 1){ S.kamera(ort(sz.ernte.g, 2.5, 1.5, 1.9), ort(sz.ernte.g, 0.05, 0.8, 0.5), 0, 50); S.text('Sommer: Das Korn ist reif. Tippe, um ein Büschel mit der Sichel zu schneiden!'); S.knopf('schnitt', '🌾 Schneiden', { taste:'Space' }, () => this.tu(S)); }
      if (k === 2){ S.kamera(ort(sz.mahlen.g, 1.55, 1.0, 1.95), ort(sz.mahlen.g, 0, 0.32, 0.3), 0, 46); S.text('Schiebe den Läufer mit dem Finger hin und her, bis die Körner zu Mehl gerieben sind.'); }
      if (k === 3){ S.kamera(ort(sz.brot.g, 2.7, 1.25, 0.75), ort(sz.brot.g, 0.05, 0.45, 0.2), 0, 48); S.text('Aus Mehl und Wasser ist ein Teig geworden. Schieb den Fladen in den heissen Ofen!'); S.knopf('ofen', '🔥 In den Ofen', { taste:'Space' }, () => this.tu(S)); } },
    tu(S){ const s = this.s; if (s.schritt === 0 && sz.saat.c >= 0.98){ sz.saat.c = 0; S.ton('wusch', 0.5); }
      if (s.schritt === 1 && sz.ernte.c === 0){ sz.ernte.c = 0.001; }
      if (s.schritt === 3 && !s.ph){ if (!s.drin){ s.ph = 'rein'; sz.brot.c = 0.02; } else { s.ph = 'raus'; sz.brot.c = 0.02; } } },
    zeig(S, e){ const s = this.s; if (s.schritt === 2 && e.typ === 'zieh' && e.unten){ const dl = (Math.abs(e.dy) > Math.abs(e.dx) ? -e.dy/e.h : e.dx/e.w)*5, n = Math.max(-1, Math.min(1, sz.mahlen.s + dl)), w = Math.abs(n - sz.mahlen.s); sz.mahlen.s = n; s.mehl = Math.min(1, s.mehl + w*0.034); s.zug += w; if (s.zug > 1.6){ s.zug = 0; S.ton('dumpf', 0.35); } }
      else if (e.typ === 'ab' && s.schritt !== 2) this.tu(S); },
    taste(S, code, ab){ const s = this.s; if (ab && s.schritt === 2 && (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight')) s.ziel = (code === 'ArrowUp' || code === 'ArrowRight') ? 1 : -1; },
    frame(S, dt, t){ const s = this.s, d = this.d; s.t += dt; if (S.aus) return;
      if (s.schritt === 0){ const a = sz.saat; if (a.c < 0.98){ const c0 = a.c; a.c = Math.min(0.99, a.c + dt/1.0); a.geht = 1; a.u = Math.min(0.9, a.u + dt*0.055); if (c0 < 0.5 && a.c >= 0.5) s.n++; } else a.geht = 0;
        S.kamera(ort(a.pg, 3.0, 1.55, 2.3), ort(a.pg, 0.35, 0.95, 0.5), 0, 52); S.balken('a', '1 von 4: Säen', s.n/5, { text:s.n + ' / 5' });
        if (s.n >= 5 && a.c >= 0.98 && !s.w){ s.w = true; S.schnitt(() => { s.w = false; this.geh(S, 1); }); } }
      if (s.schritt === 1){ const a = sz.ernte; if (a.c > 0){ const c0 = a.c; a.c += dt/1.5; if (c0 < 0.42 && a.c >= 0.42) S.ton('wusch', 0.5); if (a.c >= 1){ a.c = 0; a.n++; s.n++; } }
        S.balken('a', '2 von 4: Ernten', s.n/4, { text:s.n + ' / 4 Büschel' });
        if (s.n >= 4 && !s.w){ s.w = true; S.schnitt(() => { s.w = false; this.geh(S, 2); }); } }
      if (s.schritt === 2){ if (s.ziel){ const dl = Math.sign(s.ziel - sz.mahlen.s)*Math.min(Math.abs(s.ziel - sz.mahlen.s), dt*5), w = Math.abs(dl); sz.mahlen.s += dl; s.mehl = Math.min(1, s.mehl + w*0.034); if (Math.abs(s.ziel - sz.mahlen.s) < 0.01) s.ziel = 0; }
        S.balken('a', '3 von 4: Mahlen', s.mehl, { text:s.mehl < 0.3 ? 'grobe Körner' : s.mehl < 0.8 ? 'Schrot' : 'feines Mehl' });
        if (s.mehl >= 1 && !s.w){ s.w = true; S.ton('pling', 0.5); S.schnitt(() => { s.w = false; this.geh(S, 3); }); } }
      if (s.schritt === 3){ const a = sz.brot;
        if (s.ph){ const c0 = a.c; a.c += dt/2.2*0.5; if (s.ph === 'rein' && c0 < 0.42 && a.c >= 0.42){ a.brot = false; S.ton('dumpf', 0.4); } if (s.ph === 'raus' && c0 < 0.42 && a.c >= 0.42){ a.brot = true; }
          if (a.c >= 1){ a.c = 0; if (s.ph === 'rein'){ s.drin = true; s.ph = ''; S.text('Das Brot bäckt. Hol es heraus, wenn es goldbraun ist – nicht zu früh und nicht zu spät!'); S.knopf('ofen', '🥖 Herausholen', { taste:'Space' }, () => this.tu(S)); }
            else { s.ph = 'fertig'; a.fertig = 1; a.brot = false; const b = s.backStopp, gut = b >= 0.55 && b <= 0.88;
              S.fertig({ sterne:gut ? 3 : 2, warte:500, titel:gut ? 'Ein goldbraunes Brot!' : b < 0.55 ? 'Ein helles Brot' : 'Ein dunkles Brot', text:gut ? 'Genau im richtigen Moment herausgeholt.' : b < 0.55 ? 'Innen ist es noch etwas teigig. Nächstes Mal darf es länger im Ofen bleiben.' : 'Es ist etwas dunkel geworden. Nächstes Mal holst du es früher heraus.',
                merke:'In einem Brot steckt die Arbeit eines ganzen Jahres: säen, ernten, mahlen, backen. Das Mahlen auf dem Stein dauerte jeden Tag Stunden. Dabei kam feiner Steinstaub ins Mehl, darum waren die Zähne der Menschen oft stark abgenutzt.' }); } } }
        if (s.drin && s.ph !== 'fertig'){ if (s.ph !== 'raus') s.back = Math.min(1.25, s.back + dt/10); if (s.ph === 'raus' && s.backStopp === undefined) s.backStopp = s.back; }
        const b = s.back; if (b < 0.7) d.brotM.color.copy(d.teig).lerp(d.gold, b/0.7); else d.brotM.color.copy(d.gold).lerp(d.kohle, Math.min(1, (b - 0.7)/0.5));
        S.balken('a', '4 von 4: Backen', b/1.25, { zone:[0.55/1.25, 0.88/1.25], text:!s.drin ? 'Teig' : b < 0.55 ? 'noch hell' : b <= 0.88 ? 'goldbraun!' : 'wird dunkel' }); } },
    ende(S){ sz.brot.bread.material = this.d.brotAlt; } };
  K.spiel(Object.assign({ id:'mahlen' }, brot)); K.spiel(Object.assign({ id:'brot' }, brot));

  /* ===================== EIN HAUS BAUEN ===================== */
  /* Auf der Baustelle des Dorfes entsteht das Haus Schritt für Schritt. Man wählt das Material in der richtigen Reihenfolge
     (Holz für das Gerüst, Ruten für das Flechtwerk, Lehm, Stroh) und setzt die Teile mit Tippen ein. */
  const STOFF = { holz:'🪵 Holzpfosten', ruten:'🌿 Haselruten', lehm:'🟤 Lehm', stroh:'🌾 Stroh' }, FOLGE = ['holz', 'ruten', 'lehm', 'stroh'];
  K.spiel({ id:'hausbau', knopf:'🔨 Selbst ein Haus bauen', titel:'Ein Haus bauen', stand:[4.6, -23.9],
    bau(){ const z = sz.hausbau, D = z.D, HM = W.houseMats(), d = this.d = { g:new THREE.Group(), teile:[[], [], [], []] }, g = d.g; g.position.copy(z.g.position); g.rotation.copy(z.g.rotation); W.scene.add(g); g.visible = false;
      const zyl = (r0, r1, h, col, x, y, zz, rx, ry, rz) => W.part(new THREE.CylinderGeometry(r0, r1, h, 7), col, x, y, zz, rx || 0, ry || 0, rz || 0), stueck = (i, m) => { m.visible = false; m.userData.y0 = m.position.y; d.teile[i].push(m); return m; };
      const nz = Math.round(D.L/1.5), pA = Math.atan2(D.rise, D.run);
      // 1 Gerüst: Pfosten links, Pfosten rechts, Firstpfosten mit Längsbalken, Querbalken mit Rafen
      for (const sd of [-1, 1]){ const l = []; for (let i=0;i<=nz;i++) l.push(zyl(0.1, 0.12, D.wallH + 0.25, '#6b4a2b', sd*D.W/2, (D.wallH + 0.25)/2 - 0.05, -D.L/2 + i*D.L/nz)); stueck(0, W.vmesh(l, g)); }
      { const l = []; for (const zz of [-D.L/2, 0, D.L/2]) l.push(zyl(0.12, 0.14, D.ridgeY - 0.2, '#6b4a2b', 0, (D.ridgeY - 0.2)/2, zz)); for (const sd of [-1, 1]) l.push(zyl(0.09, 0.09, D.L + 0.4, '#6b4a2b', sd*D.W/2, D.wallH + 0.15, 0, Math.PI/2));
        l.push(zyl(0.1, 0.1, D.L + 0.8, '#6b4a2b', 0, D.ridgeY - 0.25, 0, Math.PI/2)); stueck(0, W.vmesh(l, g)); }
      { const l = []; for (const zz of [-D.L/2, 0, D.L/2]) l.push(zyl(0.08, 0.08, D.W + 0.3, '#6b4a2b', 0, D.wallH + 0.2, zz, 0, 0, Math.PI/2));
        for (let zz = -D.L/2; zz <= D.L/2 + 0.01; zz += 1.2) for (const sd of [-1, 1]){ const len = D.sl - 0.2; l.push(zyl(0.045, 0.055, len, '#7a5634', sd*(D.run - Math.cos(pA)*len/2), D.eaveY + Math.sin(pA)*len/2, zz, 0, 0, sd*(Math.PI/2 - pA))); } stueck(0, W.vmesh(l, g)); }
      // 2 Flechtwerk und 3 Lehm: vier Wände, jede zweimal (geflochten, dann verstrichen)
      const wand = (mat, k) => { const l = []; for (const sd of [-1, 1]){ const m = W.mk(W.wallGeo(D.L, D.wallH), mat, g, sd*(D.W/2 + k), 0, 0, 0, sd*Math.PI/2, 0); l.push(m); }
        l.push(W.mk(W.gableGeo(D, true), mat, g, 0, 0, D.L/2 + k)); l.push(W.mk(W.gableGeo(D, false), mat, g, 0, 0, -D.L/2 - k, 0, Math.PI, 0)); return l; };
      for (const m of wand(HM.wattle, 0)) stueck(1, m); for (const m of wand(HM.daub, 0.025)) stueck(2, m);
      // 4 Strohdach: je Seite unten und oben, zuletzt der First
      const RL = D.L + 1.2; for (const [a, b] of [[0, 0.52], [0.5, 1]]) for (const sd of [-1, 1]){ const m = W.mk(W.roofSlope(D, RL, sd, z.H3.seed + (sd > 0 ? 9 : 0) + (a ? 3 : 0), a, b), HM.thatch, g); stueck(3, m); }
      { const fg = new THREE.CylinderGeometry(0.3, 0.3, RL + 0.1, 12, 1).rotateX(Math.PI/2); W.scaleUV(fg, 3, RL/1.5); d.first = W.mk(fg, HM.thatch, g, 0, D.ridgeY - 0.06, 0); d.first.visible = false; d.first.userData.y0 = d.first.position.y; d.teile[3][3].userData.mit = d.first; } },
    start(S){ const z = sz.hausbau, d = this.d, D = z.D; this.s = { phase:0, n:0, wahl:null, falsch:0, t:0, zu:0 };
      S.verstecke(z.g); d.g.visible = true; for (const l of d.teile) for (const m of l){ m.visible = false; m.userData.t = 9; } d.first.visible = false;
      S.kamera([5.0, z.g.position.y + 3.5, -23.3], ort(z.g, 0, 2.2, 0), 0, 54);
      S.text('Hier soll ein Haus entstehen. Womit fängst du an? Wähle unten das Material.'); this.knoepfe(S); },
    knoepfe(S){ const s = this.s; for (const k of ['lehm', 'holz', 'stroh', 'ruten']) S.knopf(k, STOFF[k], { wahl:s.wahl === k, blass:s.wahl !== k }, () => this.nimm(S, k)); },
    nimm(S, k){ const s = this.s, soll = FOLGE[s.phase]; if (s.phase > 3) return;
      if (k === soll){ s.wahl = k; S.ton('plopp'); S.text(['Richtig! Tippe auf die Baustelle und stelle Pfosten und Balken auf.', 'Richtig! Tippe und flechte die Ruten zwischen die Pfosten.', 'Richtig! Tippe und streiche den Lehm auf das Flechtwerk.', 'Richtig! Tippe und decke das Dach mit Stroh.'][s.phase]); }
      else { s.falsch++; s.wahl = null; S.ton('nein');
        S.text(s.phase === 0 ? 'Das hält noch nicht. Zuerst kommen dicke Holzpfosten in den Boden: Sie tragen das ganze Haus.'
          : s.phase === 1 ? (k === 'lehm' ? 'Der Lehm braucht etwas, woran er kleben kann. Zuerst wird Flechtwerk zwischen die Pfosten geflochten.' : k === 'stroh' ? 'Das Dach kommt zum Schluss. Jetzt braucht das Haus Wände aus Flechtwerk.' : 'Das Gerüst steht schon. Jetzt kommen die Wände: Flechtwerk aus Ruten.')
          : s.phase === 2 ? (k === 'stroh' ? 'Zuerst die Wände fertig machen: Auf das Flechtwerk kommt Lehm, er macht sie dicht und warm.' : 'Das ist schon fertig. Jetzt kommt Lehm auf das Flechtwerk.') : 'Fast fertig! Es fehlt nur noch das Dach aus Stroh.'); }
      this.knoepfe(S); },
    zeig(S, e){ const s = this.s, d = this.d; if (e.typ !== 'ab' || s.phase > 3) return; if (s.wahl !== FOLGE[s.phase]){ if (!s.wahl) S.text('Wähle zuerst unten das Material, das jetzt gebraucht wird.'); return; }
      const l = d.teile[s.phase], m = l[s.n]; if (!m || s.zu > 0) return; m.visible = true; m.userData.t = 0; if (m.userData.mit){ m.userData.mit.visible = true; m.userData.mit.userData.t = 0; } if (s.phase === 2) d.teile[1][s.n].visible = false;
      s.n++; s.zu = 0.25; S.ton(s.phase === 0 ? 'klack' : s.phase === 2 ? 'dumpf' : 'wusch', 0.7);
      if (s.n >= l.length){ s.phase++; s.n = 0; s.wahl = null; this.knoepfe(S);
        if (s.phase > 3){ S.knopfWeg(); S.text('Das Haus steht!'); S.fertig({ sterne:s.falsch === 0 ? 3 : s.falsch <= 2 ? 2 : 1, warte:1400, titel:'Dein Haus steht!', text:s.falsch === 0 ? 'Du hast alles in der richtigen Reihenfolge gebaut.' : 'Du hast das Haus fertig gebaut (' + s.falsch + ' Mal war das Material noch nicht an der Reihe).',
          merke:'Zuerst kommen dicke Holzpfosten in den Boden, sie tragen das Dach. Die Wände sind aus Ruten geflochten und mit Lehm verstrichen: Er macht sie dicht und warm. Zum Schluss wird das Dach mit Stroh oder Schilf gedeckt. Beim Bauen half das ganze Dorf.' }); }
        else S.text(['', 'Das Gerüst steht! Was kommt als Nächstes?', 'Die Wände sind geflochten. Was fehlt ihnen noch?', 'Die Wände sind dicht. Was fehlt dem Haus jetzt noch?'][s.phase]); } },
    frame(S, dt){ const s = this.s, d = this.d; s.zu = Math.max(0, s.zu - dt);
      for (const l of d.teile) for (const m of l) for (const o of [m, m.userData.mit]) if (o && o.visible && o.userData.t < 0.5){ o.userData.t += dt; const k = Math.min(1, o.userData.t/0.4); o.position.y = o.userData.y0 + (1 - k)*(1 - k)*0.9; }
      S.balken('a', 'Baufortschritt', (Math.min(4, s.phase)*4 + s.n)/16, { text:['Gerüst', 'Flechtwerk', 'Lehm', 'Dach', 'fertig'][Math.min(4, s.phase)] }); },
    ende(S){ this.d.g.visible = false; } });
}
