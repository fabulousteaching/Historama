/* Mitmach-Spiele der Altsteinzeit (Gerüst: kern.js) */
export default function(W, K){
  const { THREE, SPIEL } = W, sz = SPIEL.szene, V3 = THREE.Vector3;

  /* ===================== FEUER BOHREN MIT DEM FEUERBOGEN ===================== */
  /* Man zieht den Bogen der Station selbst hin und her: Der Stab dreht sich, es raucht, Holzmehl beginnt zu glimmen.
     Die Glut kommt ins Zundernest, dann pustet man, bis eine Flamme aufschlägt. */
  K.spiel({ id:'feuerbogen', knopf:'🔥 Selbst Feuer machen', titel:'Feuer machen mit dem Feuerbogen',
    bau(){ const z = sz.feuerbogen, g = z.g, d = this.d = {};
      d.rauchAlt = g.children.filter(o => o.isSprite);
      d.rauch = []; for (let i=0;i<7;i++){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:W.TEX.smoke.map, color:0xd6d2ca, transparent:true, opacity:0, depthWrite:false })); sp.visible = false; g.add(sp); d.rauch.push(sp); }
      d.glut = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshStandardMaterial({ color:0x2a0c04, emissive:new THREE.Color(1, 0.28, 0.04), emissiveIntensity:2.2, roughness:0.9 })); d.glut.visible = false; g.add(d.glut);
      d.schein = new THREE.Sprite(new THREE.SpriteMaterial({ map:W.softTex, color:new THREE.Color(1.6, 0.5, 0.1), blending:THREE.AdditiveBlending, transparent:true, depthWrite:false, opacity:0 })); d.schein.visible = false; g.add(d.schein);
      d.feuerG = new THREE.Group(); d.feuerG.position.set(0.12, 0.05, 0.3); d.feuerG.visible = false; g.add(d.feuerG); W.makeFireFx(d.feuerG, 0.16, 2.5, false);
      // ein Fell als Unterlage: darauf kniet man beim Bohren
      { const fg = new THREE.CircleGeometry(1, 26), fp = fg.attributes.position; for (let i=1;i<fp.count;i++){ const a = Math.atan2(fp.getY(i), fp.getX(i)), r = 0.82 + 0.14*Math.sin(a*3 + 1) + 0.07*Math.sin(a*7); fp.setXY(i, Math.cos(a)*r*1.25, Math.sin(a)*r*0.95); }
        d.fell = W.mk(fg.rotateX(-Math.PI/2), W.M('#7a5a3c', { tex:'fur' }), g, 0.12, 0.012, 0.25); d.fell.castShadow = false; d.fell.visible = false; } },
    start(S){ const z = sz.feuerbogen, g = z.g, d = this.d;
      this.s = { hitze:0, lage:0, ziel:0, phase:'bohren', glut:0, t:0, tp:0, tf:0, weg:0 };
      for (const o of d.rauchAlt) o.visible = false; for (const sp of d.rauch) sp.visible = true; d.glut.visible = false; d.schein.visible = false; d.feuerG.visible = false;
      d.fell.visible = true; const a = g.localToWorld(new V3(0.95, 0.92, 1.75)), b = g.localToWorld(new V3(0.1, 0.3, 0.08)); S.kamera([a.x, a.y, a.z], [b.x, b.y, b.z], 0, 40);
      S.text(W.isTouch ? 'Zieh den Bogen mit dem Finger schnell hin und her!' : 'Zieh den Bogen mit gedrückter Maustaste schnell hin und her (oder drücke abwechselnd ← und →).'); },
    schieb(dl){ const s = this.s; if (s.phase !== 'bohren') return; const n = Math.max(-0.15, Math.min(0.15, s.lage + dl)), w = Math.abs(n - s.lage); s.lage = n; s.weg += w; s.hitze = Math.min(1, s.hitze + w*0.13); sz.feuerbogen.drill.rotation.y += (dl > 0 ? 1 : -1)*w*70; },
    zeig(S, e){ if (e.typ === 'zieh' && e.unten) this.schieb(e.dx/e.w*0.95); },
    taste(S, code, ab){ if (!ab) return; if (code === 'ArrowLeft' || code === 'KeyA') this.s.ziel = -0.15; if (code === 'ArrowRight' || code === 'KeyD') this.s.ziel = 0.15; },
    frame(S, dt, t){ const z = sz.feuerbogen, s = this.s, d = this.d; s.t += dt;
      if (s.phase === 'bohren'){
        if (s.ziel){ const dl = Math.sign(s.ziel - s.lage)*Math.min(Math.abs(s.ziel - s.lage), dt*1.6); this.schieb(dl); if (Math.abs(s.ziel - s.lage) < 0.002) s.ziel = 0; }
        s.hitze = Math.max(0, s.hitze - dt*0.03);
        S.text(s.hitze < 0.02 && s.t > 3 ? 'Schneller! Nur wenn sich der Stab schnell dreht, wird das Holz heiss.' : s.hitze < 0.35 ? (W.isTouch ? 'Zieh den Bogen mit dem Finger schnell hin und her!' : 'Zieh den Bogen schnell hin und her (Maus ziehen oder abwechselnd ← und →).') : s.hitze < 0.75 ? 'Es raucht schon! Nicht nachlassen.' : 'Gleich glimmt das Holzmehl. Weiter!');
        if (s.hitze >= 0.97){ s.hitze = 1; s.phase = 'glut'; s.tp = 0; s.tb = s.t; d.glut.visible = true; d.schein.visible = true; S.ton('pling', 0.5); S.text('Es glimmt! Die Glut kommt jetzt in das Nest aus trockenem Gras.'); } }
      z.bow.position.set(0.12 + z.dir.x*s.lage, 0.38, z.dir.z*s.lage);
      // Rauch an der Bohrstelle, später aus dem Zundernest
      const amNest = s.phase !== 'bohren' && s.tp > 1.1, rk = s.phase === 'bohren' ? Math.max(0, (s.hitze - 0.22)/0.78) : s.phase === 'feuer' ? 0.5 : 0.45 + s.glut*0.55;
      d.rauch.forEach((sp, i) => { const q = (t*0.35 + i/7) % 1; sp.position.set(0.12 + Math.sin(q*5 + i)*0.05*q, (amNest ? 0.1 : 0.09) + q*(0.7 + rk*0.5), (amNest ? 0.3 : 0.02) + Math.cos(q*4 + i)*0.04*q); const sc = 0.1 + q*(0.3 + rk*0.35); sp.scale.set(sc, sc, 1); sp.material.opacity = Math.sin(q*Math.PI)*0.6*rk; });
      if (s.phase === 'glut'){ s.tp += dt; const k = Math.min(1, s.tp/1.1), e = k*k*(3 - 2*k); d.glut.position.set(0.12, 0.03 + Math.sin(e*Math.PI)*0.12 + e*0.05, 0.17 + e*0.13);
        if (s.tp > 1.4){ s.phase = 'pusten'; S.text('Puste vorsichtig in das Nest, immer wieder, bis eine Flamme kommt!'); S.knopf('pust', '💨 Pusten', { taste:'Space' }, () => { if (this.s.phase !== 'pusten') return; this.s.glut = Math.min(1.05, this.s.glut + 0.19); S.ton('wusch'); }); } }
      if (s.phase === 'pusten'){ s.tp += dt; s.glut = Math.max(0, s.glut - dt*0.11); if (s.glut >= 1){ s.phase = 'feuer'; s.tf = 0; d.feuerG.visible = true; d.glut.visible = false; S.knopfWeg('pust'); S.text('Es brennt! Du hast Feuer gemacht.'); } }
      if (s.phase === 'glut' || s.phase === 'pusten'){ const gl = 0.5 + s.glut; d.glut.material.emissiveIntensity = 1.6 + gl*2.5 + Math.sin(t*9)*0.3; d.glut.scale.setScalar(1 + s.glut*1.2); d.schein.position.copy(d.glut.position); d.schein.position.y += 0.02; const sc = 0.14 + s.glut*0.3; d.schein.scale.set(sc, sc, 1); d.schein.material.opacity = 0.35 + s.glut*0.4; }
      if (s.phase === 'feuer'){ s.tf += dt; d.schein.material.opacity = Math.max(0, d.schein.material.opacity - dt); d.feuerG.scale.setScalar(Math.min(1, 0.3 + s.tf*0.7));
        if (s.tf > 1.6) S.fertig({ sterne:s.tb < 14 ? 3 : s.tb < 26 ? 2 : 1, titel:'Es brennt!', text:'Nach ' + Math.round(s.tb) + ' Sekunden hat das Holzmehl geglimmt, dann hast du die Glut zur Flamme geblasen.',
          merke:'Der Stab dreht sich sehr schnell auf dem Holz. Durch die Reibung wird die Stelle so heiss, dass feines Holzmehl zu glimmen beginnt. Die Glut legt man in trockenes Gras und bläst sie an. Das brauchte viel Übung und Kraft.' }); }
      if (s.phase === 'bohren') S.balken('h', 'Hitze', s.hitze, { text:s.hitze < 0.3 ? 'kalt' : s.hitze < 0.7 ? 'warm' : 'heiss' });
      else if (s.phase === 'pusten') S.balken('h', 'Glut', s.glut, { text:s.glut < 0.4 ? 'glimmt' : s.glut < 0.8 ? 'glüht' : 'fast Feuer' });
      else S.balken('h', s.phase === 'feuer' ? 'Feuer' : 'Glut', 1, { text:'' }); },
    ende(S){ const d = this.d; for (const o of d.rauchAlt) o.visible = true; for (const sp of d.rauch) sp.visible = false; d.glut.visible = d.schein.visible = d.feuerG.visible = d.fell.visible = false; } });

  /* ===================== DIE HÖHLENWAND BEMALEN ===================== */
  /* Man malt mit dem Finger direkt auf die Rückwand der Höhle, neben die alten Tierbilder: roter und gelber Ocker, Kohle, Kalk.
     Mit «Hand» sprüht man Farbe um die eigene Hand. Das Bild bleibt an der Wand (auch beim nächsten Besuch auf diesem Gerät). */
  const FARBEN = { rot:['🔴 Rot', '#9c3a22'], gelb:['🟡 Gelb', '#c8902e'], schwarz:['⚫ Kohle', '#1c1410'], weiss:['⚪ Kalk', '#efe2c8'] }, MERK = 'zeitreise-hoehlenbild-1';
  const mal = { wand:null, tex:null, cv:null, cx:null, basis:null, lage:null, lx:null, schmutz:false, tUp:0, gemalt:false };
  function malBereit(){ if (mal.cv) return true; const C = W.CAVE; if (!C || !C.wall || !C.wall.material.map || !C.wall.material.map.image) return false;
    mal.wand = C.wall; mal.tex = C.wall.material.map; mal.cv = mal.tex.image; mal.cx = mal.cv.getContext('2d');
    mal.basis = document.createElement('canvas'); mal.basis.width = mal.cv.width; mal.basis.height = mal.cv.height; mal.basis.getContext('2d').drawImage(mal.cv, 0, 0);
    mal.lage = document.createElement('canvas'); mal.lage.width = mal.cv.width/2; mal.lage.height = mal.cv.height/2; mal.lx = mal.lage.getContext('2d'); return true; }
  const rz = (() => { let a = 12345; return () => { a = (a*1664525 + 1013904223) >>> 0; return a/4294967296; }; })();
  /* Ein Tupfer Farbe: unregelmässig wie mit dem Finger aufgetragen (auf die Wand und auf die eigene Schicht) */
  function tupf(x, y, r, col, al){ for (const [c, k] of [[mal.cx, 1], [mal.lx, 0.5]]){ c.fillStyle = col; c.globalAlpha = al;
      c.beginPath(); c.arc(x*k, y*k, r*k, 0, 6.2832); c.fill(); } mal.cx.globalAlpha = mal.lx.globalAlpha = 1; }
  function strich(x0, y0, x1, y1, r, col){ const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L/(r*0.45)));
    for (let i=1;i<=n;i++){ const k = i/n; tupf(x0 + (x1 - x0)*k + (rz() - 0.5)*r*0.5, y0 + (y1 - y0)*k + (rz() - 0.5)*r*0.5, r*(0.7 + rz()*0.5), col, 0.5 + rz()*0.3); if (rz() < 0.3) tupf(x0 + (x1 - x0)*k + (rz() - 0.5)*r*2.4, y0 + (y1 - y0)*k + (rz() - 0.5)*r*2.4, r*0.25, col, 0.5); }
    mal.schmutz = true; mal.gemalt = true; }
  /* Handabdruck: Farbe wird um die aufgelegte Hand gesprüht, die Hand selbst bleibt frei */
  function hand(x, y, col){ const s = 76, st = document.createElement('canvas'); st.width = st.height = s*2; const c = st.getContext('2d'); c.fillStyle = col;
    for (let i=0;i<1500;i++){ const a = rz()*6.2832, rr = Math.pow(rz(), 0.7)*s*0.98; c.globalAlpha = 0.35 + rz()*0.5; c.beginPath(); c.arc(s + Math.cos(a)*rr, s + Math.sin(a)*rr*1.08, 0.8 + rz()*2.2, 0, 6.2832); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(s, s + 16, 19, 22, 0, 0, 6.2832); c.fill();
    const rund = (x, y, w, h, r) => { if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.rect(x, y + r, w, h - r); c.arc(x + w/2, y + r, w/2, 0, 6.2832); } };   // ältere Geräte kennen roundRect nicht
    const finger = (dx, len, w, rot) => { c.save(); c.translate(s + dx, s + 4); c.rotate(rot); c.beginPath(); rund(-w/2, -len, w, len + 8, w/2); c.fill(); c.restore(); };
    finger(-15, 30, 8.5, -0.2); finger(-5, 36, 9, -0.06); finger(6, 34, 9, 0.07); finger(16, 26, 8, 0.24); c.save(); c.translate(s - 17, s + 14); c.rotate(-1.05); c.beginPath(); rund(-5, -26, 10, 30, 5); c.fill(); c.restore();
    mal.cx.drawImage(st, x - s, y - s); mal.lx.drawImage(st, (x - s)/2, (y - s)/2, s, s); mal.schmutz = true; mal.gemalt = true; }
  function merken(){ try { if (mal.gemalt) localStorage.setItem(MERK, mal.lage.toDataURL('image/png')); else localStorage.removeItem(MERK); } catch(e){} }
  /* Das gemerkte Bild beim Laden der Welt wieder an die Wand bringen */
  { let img = null, da = false; try { const u = localStorage.getItem(MERK); if (u){ img = new Image(); img.onload = () => { da = true; }; img.src = u; } } catch(e){}
    if (img){ const warte = () => { if (!da || !malBereit()){ setTimeout(warte, 700); return; } mal.lx.drawImage(img, 0, 0); mal.cx.drawImage(img, 0, 0, mal.cv.width, mal.cv.height); mal.gemalt = true; mal.tex.needsUpdate = true; }; warte(); } }
  K.spiel({ id:'malerei', knopf:'🖐️ Selbst an die Wand malen', titel:'Die Höhlenwand bemalen',
    start(S){ if (!malBereit()){ S.text('Die Höhlenwand ist noch nicht bereit.'); return; } const w = mal.wand;
      this.s = { farbe:'rot', hand:false, lu:null };
      const a = w.localToWorld(new V3(2.3, 1.55, -2.35)), b = w.localToWorld(new V3(2.3, 1.75, -4.9)); S.kamera([a.x, a.y, a.z], [b.x, b.y, b.z], 0, 62);
      mal.tex.generateMipmaps = false; mal.tex.minFilter = THREE.LinearFilter; mal.tex.needsUpdate = true;
      S.text('Male mit dem Finger an die Höhlenwand. Wähle unten eine Farbe.'); this.knoepfe(S); },
    knoepfe(S){ const s = this.s; for (const k in FARBEN) S.knopf('f-' + k, FARBEN[k][0], { wahl:s.farbe === k && !s.hand, blass:!(s.farbe === k) }, () => { s.farbe = k; this.knoepfe(S); });
      S.knopf('hand', '✋ Hand', { wahl:s.hand, blass:!s.hand }, () => { s.hand = !s.hand; S.text(s.hand ? 'Tippe an die Wand: Die Farbe wird um deine Hand gesprüht.' : 'Male mit dem Finger an die Höhlenwand.'); this.knoepfe(S); });
      S.knopf('neu', '↺ Abwischen', { blass:true }, () => { mal.cx.drawImage(mal.basis, 0, 0); mal.lx.clearRect(0, 0, mal.lage.width, mal.lage.height); mal.gemalt = false; mal.schmutz = true; });
      S.knopf('ok', '✓ Fertig', {}, () => { merken(); S.fertig({ sterne:3, warte:200, titel:'Dein Höhlenbild', text:'Dein Bild bleibt an der Höhlenwand. Schau es dir gleich aus der Nähe an!',
        merke:'Die Farben machten die Menschen selbst: roter und gelber Ocker aus Erde, Schwarz aus Holzkohle, Weiss aus Kalk. Für Handbilder legten sie die Hand an die Wand und sprühten Farbe darum herum.' }); }); },
    zeig(S, e){ const s = this.s; if (!s || !mal.cv) return; if (e.typ === 'auf'){ s.lu = null; return; } if (e.typ === 'zieh' && !e.unten) return;
      const h = S.treffer(e.nx, e.ny, [mal.wand]); if (!h || !h.uv){ s.lu = null; return; } const x = h.uv.x*mal.cv.width, y = (1 - h.uv.y)*mal.cv.height, col = FARBEN[s.farbe][1];
      if (s.hand){ if (e.typ === 'ab'){ hand(x, y, col); S.ton('wusch', 0.6); } return; }
      if (e.typ === 'ab' || !s.lu){ strich(x, y, x + 0.01, y, 6.5, col); s.lu = [x, y]; return; }
      if (Math.hypot(x - s.lu[0], y - s.lu[1]) < 220) strich(s.lu[0], s.lu[1], x, y, 6.5, col); s.lu = [x, y]; },
    frame(S, dt){ mal.tUp += dt; if (mal.schmutz && mal.tUp > 0.05){ mal.schmutz = false; mal.tUp = 0; mal.tex.needsUpdate = true; } },
    ende(S){ if (!mal.cv) return; merken(); mal.tex.generateMipmaps = true; mal.tex.minFilter = THREE.LinearMipmapLinearFilter; mal.tex.needsUpdate = true; } });
}
