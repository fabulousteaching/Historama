/* Mitmach-Spiele der Römerzeit (Gerüst: kern.js) */
export default function(W, K){
  const { THREE, SPIEL, softTex } = W, sz = SPIEL.szene;

  /* ===================== DIE THERME HEIZEN ===================== */
  /* Man legt Holz nach. Die heisse Luft zieht sichtbar unter den Boden und die Hohlziegel hinauf; Boden und Wasser werden langsam warm.
     Ziel: warmes Wasser, aber kein zu heisser Boden. Die Badenden sagen, wie es sich anfühlt. */
  K.spiel({ id:'hypokaustum', knopf:'🔥 Selber heizen', titel:'Die Therme heizen', stand:[22.9, -13.3, 0.53],
    bau(){ const z = sz.hypokaustum, g = z.g, d = this.d = {};
      const N = W.HQ ? 150 : 90, pos = new Float32Array(N*3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      d.pm = new THREE.PointsMaterial({ map:softTex, color:new THREE.Color(1.7, 0.8, 0.25), size:0.17, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false });
      d.pts = new THREE.Points(geo, d.pm); d.pts.frustumCulled = false; d.pts.visible = false; g.add(d.pts); d.pos = pos;
      d.bahn = []; for (let i=0;i<N;i++) d.bahn.push({ a:Math.random(), v:0.5 + Math.random()*0.6, lane:i % 3 === 0 ? -1 - (i % 5) : (i*7) % 7, y:0.22 + Math.random()*0.5, ph:Math.random()*6 });
      d.platte = new THREE.Mesh(new THREE.PlaneGeometry(z.CX1 - z.CX0, 0.2), new THREE.MeshBasicMaterial({ color:0x3a6ad8, transparent:true, opacity:0.4, depthWrite:false }));
      d.platte.position.set(z.XM, z.F2 - 0.1, z.ZC + 0.009); d.platte.visible = false; g.add(d.platte);
      d.dampf = []; for (let i=0;i<8;i++){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:W.TEX.smoke.map, color:0xf6f6f2, transparent:true, opacity:0, depthWrite:false })); sp.visible = false; g.add(sp); d.dampf.push(sp); } },
    start(S){ const z = sz.hypokaustum, o = z.g.position, d = this.d;
      this.s = { holz:[], warte:0, c:0.95, F:0, TL:25, TB:18, TW:17, ok:0, heiss:false, t:0 };
      d.pts.visible = d.platte.visible = true; for (const sp of d.dampf) sp.visible = true;
      S.kamera([o.x + 5.95, o.y + 1.3, o.z + 5.75], [o.x + 4.3, o.y + 0.95, o.z + 0.6], 0, 58);
      S.text('Leg Holz nach, bis das Wasser im Becken schön warm ist.');
      S.knopf('holz', '🪵 Holz nachlegen', { taste:'Space' }, () => this.nachlegen(S)); },
    nachlegen(S){ const s = this.s; if (s.warte < 2){ s.warte++; S.ton('plopp'); } },
    zeig(S, e){ if (e.typ === 'ab') this.nachlegen(S); },
    frame(S, dt, t){ const z = sz.hypokaustum, th = sz.thermen, s = this.s, d = this.d, o = z.g.position; s.t += dt;
      // Der Heizer: holt auf Wunsch ein Scheit und schiebt es ins Feuer
      if (s.c >= 0.94 && s.warte > 0 && !S.aus){ s.warte--; s.c = 0.02; }
      if (s.c < 0.94){ const c0 = s.c; s.c = Math.min(0.95, s.c + dt/2.5); if (c0 < 0.86 && s.c >= 0.86){ s.holz.push(9); S.ton('dumpf'); } }
      z.takt(s.c);
      // Feuer: jedes Scheit brennt eine Weile
      let F = 0; for (let i=0;i<s.holz.length;i++){ F += Math.min(1, s.holz[i]/2.5)*0.34; s.holz[i] -= dt; } s.holz = s.holz.filter(h => h > 0);
      s.F += (Math.min(1.5, F) - s.F)*Math.min(1, dt*2.5); z.kraft = 0.22 + s.F*1.15;
      // Wärme wandert: Luft unter dem Boden → Bodenplatte → Wasser
      s.TL += (22 + 195*s.F - s.TL)*dt/2.5; s.TB += (15 + (s.TL - 22)*0.22 - s.TB)*dt/6; s.TW += (s.TB + 4 - s.TW)*dt/8;
      // Die warme Luft sichtbar machen
      const k = Math.max(0, Math.min(1, (s.TL - 35)/90)); d.pm.opacity = 0.85*k;
      for (let i=0;i<d.bahn.length;i++){ const b = d.bahn[i]; b.a += dt*b.v*(0.12 + 0.3*k); if (b.a > 1){ b.a -= 1; b.y = 0.22 + Math.random()*0.5; }
        let x, y, zz;
        if (b.lane >= 0){ const gx = z.XM + (b.lane - 3)*z.DX, u = Math.min(1, b.a*5); x = z.OX + (gx - z.OX)*u + Math.sin(t*2 + b.ph)*0.04; y = z.HY + b.y + Math.sin(t*1.7 + b.ph)*0.05; zz = z.ZC + 0.05 - b.a*(z.ZC - z.CZ0 - 0.2); }
        else { const kk = -b.lane - 1; x = z.CX1 - 0.135; zz = z.ZC - 0.3 - kk*0.2 + Math.sin(t*3 + b.ph)*0.03; y = z.HY + 0.1 + b.a*(z.F2 + 3.1); }
        d.pos[i*3] = x; d.pos[i*3 + 1] = y; d.pos[i*3 + 2] = zz; }
      d.pts.geometry.attributes.position.needsUpdate = true;
      { const w = Math.max(0, Math.min(1, (s.TB - 15)/33)); d.platte.material.color.setRGB(0.15 + 0.85*w, 0.38 - 0.1*w, 1 - 0.9*w); d.platte.material.opacity = 0.45; }
      { const w = Math.max(0, Math.min(1, (s.TW - 22)/16)); d.dampf.forEach((sp, i) => { const q = (t*0.22 + i/8) % 1; sp.position.set(z.XM + ((i*37) % 11/10 - 0.5)*3.4 + Math.sin(q*5 + i)*0.15, z.F2 + 0.6 + q*1.8, th.AZ0 + 0.3 + ((i*53) % 7)/6*0.9); const sc = 0.5 + q*1.1; sp.scale.set(sc, sc, 1); sp.material.opacity = Math.sin(q*Math.PI)*0.4*w; }); }
      // Die Badenden melden sich
      const hx = o.x + th.XM, hy = o.y + th.F2 + 1.32, zuHeiss = s.TB > 45, kalt = s.TW < 25 && s.t > 8, gut = s.TW >= 36 && s.TB <= 42;
      if (zuHeiss) s.heiss = true;
      th.hb.g.position.y = th.F2 + (zuHeiss ? Math.abs(Math.sin(t*9))*0.14 : 0); th.hb2.g.position.y = th.F2 + (zuHeiss ? Math.abs(Math.sin(t*9 + 1.4))*0.14 : 0);
      th.hb.g.position.x = th.XM - 1.0 + (kalt ? Math.sin(t*38)*0.012 : 0); th.hb2.g.position.x = th.XM + 1.15 + (kalt ? Math.sin(t*41)*0.012 : 0);
      S.blase('a', zuHeiss ? 'Aua, heiss!' : kalt ? 'Brrr, kalt!' : gut ? 'Aaah, herrlich!' : '', hx - 1.0, hy, o.z + th.AZ1 - 0.36);
      S.blase('b', zuHeiss ? 'Heiss, heiss!' : kalt && s.t > 12 ? 'Wann wird es warm?' : '', hx + 1.15, hy, o.z + th.AZ0 + 0.36);
      // Anzeige
      S.balken('f', '🔥 Feuer', s.F/1.3, { text:s.F < 0.08 ? 'fast aus' : s.F < 0.45 ? 'klein' : s.F < 0.8 ? 'kräftig' : 'sehr gross' });
      S.balken('b', 'Fussboden', (s.TB - 10)/45, { zone:[20/45, 32/45], text:Math.round(s.TB) + ' °C', farbe:zuHeiss ? '#d8301e' : null });
      S.balken('w', 'Wasser im Becken', (s.TW - 10)/35, { zone:[26/35, 1], text:Math.round(s.TW) + ' °C' });
      if (S.aus) return;
      S.text(zuHeiss ? 'Zu heiss! Der Boden brennt an den Füssen. Lass das Feuer etwas herunterbrennen.' : s.F < 0.08 && s.TW < 34 ? (s.t < 4 ? 'Leg Holz nach, bis das Wasser im Becken schön warm ist.' : 'Das Feuer geht aus. Leg Holz nach!')
        : s.TW < 36 ? 'Die heisse Luft zieht unter den Boden und die Wand hinauf. Das Wasser wird langsam warm …' : 'Genau richtig! Halte die Wärme noch einen Moment.');
      s.ok = gut && s.TB >= 30 ? s.ok + dt : 0;
      if (s.ok > 3) S.fertig({ sterne:s.heiss ? 2 : 3, titel:'Angenehm warm!', text:'Du hast das Bad in ' + Math.round(s.t) + ' Sekunden aufgeheizt' + (s.heiss ? ', zwischendurch war der Boden aber zu heiss.' : ', ohne dass der Boden zu heiss wurde.'),
        merke:'Die heisse Luft vom Ofen zieht zwischen den Ziegelsäulen unter dem Boden durch und steigt in den Hohlziegeln die Wand hinauf. So werden Boden, Wände und Wasser warm. Das dauert seine Zeit: Die Heizer mussten ständig Holz nachlegen.' }); },
    ende(S){ const z = sz.hypokaustum, th = sz.thermen, d = this.d; z.kraft = 1; d.pts.visible = d.platte.visible = false; for (const sp of d.dampf) sp.visible = false;
      th.hb.g.position.set(th.XM - 1.0, th.F2, th.AZ1 - 0.36); th.hb2.g.position.set(th.XM + 1.15, th.F2, th.AZ0 + 0.36); } });

  /* ===================== EIN AQUÄDUKT BAUEN ===================== */
  /* Auf der Wiese vor der Stadt steht eine Baustelle: Quelle links, Brunnen rechts, dazwischen sechs Pfeiler.
     Man zieht die Pfeiler höher oder tiefer. Jeder muss genau eine Stufe tiefer sein als der vorherige: Dann hat die Leitung überall
     ein kleines Gefälle und das Wasser fliesst von selbst. «Wasser marsch!» zeigt, ob es klappt und wo es hängt. */
  const AQ = { N:6, QU:8, ST:1, x0:-132.2, dx:2.3, z:-17, stufe:0.38, sockel:1.35 };
  K.spiel({ id:'aquaedukt', knopf:'🌉 Selbst bauen', titel:'Ein Aquädukt bauen', stand:[-124, -7.5, 0],
    bau(){ const R = W.romMats(), d = this.d = { g:new THREE.Group() }, g = d.g; W.scene.add(g); g.userData.keep = true;
      let g0 = -99; for (let i=0;i<=AQ.N + 1;i++) g0 = Math.max(g0, W.groundH(AQ.x0 + i*AQ.dx, AQ.z)); d.g0 = g0; d.x = i => AQ.x0 + i*AQ.dx; d.y = l => g0 + AQ.sockel + l*AQ.stufe;
      const kasten = (w, h, t, m, x, y, z) => { const b = W.mk(W.boxUV(w, h, t, 1.4), m, g, x, y + h/2, z); return b; };
      // Quelle: gemauerte Fassung am Hang, aus der das Wasser kommt
      { const x = d.x(0), top = d.y(AQ.QU); kasten(1.9, top - g0 + 1.1, 1.9, R.ashlar, x - 0.75, g0 - 0.5, AQ.z); kasten(2.1, 0.2, 2.1, R.marble, x - 0.75, top + 0.6, AQ.z);
        const fels = W.mk(new THREE.SphereGeometry(2.6, 14, 10), W.rockMat ? W.rockMat('#8a8272') : R.stone, g, x - 2.9, g0 + 0.3, AQ.z - 0.4); fels.scale.set(1.2, 1.35, 1.1);
        W.mk(new THREE.BoxGeometry(0.5, 0.34, 0.5), W.M('#1a2a30', { tex:null, roughness:0.4 }), g, x + 0.2, top + 0.02, AQ.z); }
      // Brunnen am Ende: kleiner Wasserturm und ein Becken
      { const x = d.x(AQ.N + 1), top = d.y(AQ.ST); kasten(1.1, top - g0 + 0.3, 1.2, R.ashlar, x + 0.2, g0 - 0.5, AQ.z); kasten(1.3, 0.14, 1.4, R.marble, x + 0.2, top - 0.2, AQ.z);
        for (const [w, t, ox, oz] of [[2.2, 0.22, 1.9, -0.9], [2.2, 0.22, 1.9, 0.9], [0.22, 1.8, 0.9, 0], [0.22, 1.8, 2.9, 0]]) kasten(w, 0.75, t, R.ashlar, x + ox, g0 - 0.15, AQ.z + oz);
        d.becken = W.mk(new THREE.PlaneGeometry(1.8, 1.6).rotateX(-Math.PI/2), W.poolMat(0, 0, '#3f8fa4', 0.85, 0.4), g, x + 1.9, g0 + 0.1, AQ.z); d.becken.renderOrder = 2;
        /* Ausguss: eine kurze Rinne aus dem Turm, aus der das Wasser ins Becken fällt */
        const top2 = top - 0.06; W.mk(new THREE.BoxGeometry(0.62, 0.08, 0.26), R.ashlar, g, x + 0.95, top2 - 0.04, AQ.z); for (const sz2 of [-1, 1]) W.mk(new THREE.BoxGeometry(0.62, 0.1, 0.05), R.ashlar, g, x + 0.95, top2 + 0.05, AQ.z + sz2*0.105);
        d.auslauf = W.mk(new THREE.PlaneGeometry(0.62, 0.17).rotateX(-Math.PI/2), W.flowMat(0.8, 0.4, 1.4, 0.9), g, x + 0.95, top2 + 0.012, AQ.z); d.auslauf.castShadow = false; d.auslauf.visible = false;
        d.strahl = W.mk(new THREE.CylinderGeometry(0.075, 0.1, 1, 12, 1, true).translate(0, -0.5, 0), W.flowMat(1, 1.4, 0, 0.88), g, x + 1.24, top2, AQ.z); d.strahl.castShadow = false; d.strahl.visible = false; d.strahl.renderOrder = 3; d.strahlY = top2; }
      // Pfeiler: volle Länge, sie stecken je nach Höhe tiefer im Boden
      d.hell = R.ashlar.clone(); d.hell.emissive = new THREE.Color(0.5, 0.3, 0.06); d.normal = R.ashlar; d.pf = [];
      for (let i=0;i<AQ.N;i++){ const pg = new THREE.Group(); pg.position.set(d.x(i + 1), 0, AQ.z); g.add(pg);
        const m = W.mk(W.boxUV(0.8, 6.2, 1.0, 1.4), R.ashlar, pg, 0, -3.1 - 0.34, 0), c = W.mk(W.boxUV(1.02, 0.16, 1.2, 1.4), R.marble, pg, 0, -0.26, 0); m.userData.pf = i; c.userData.pf = i; d.pf.push({ g:pg, m, c }); }
      // Rinnen zwischen den Stützen, darin das Wasser
      d.rin = []; for (let i=0;i<=AQ.N;i++){ const rg = new THREE.Group(); g.add(rg); const len = new THREE.Group(); rg.add(len);
        W.mk(new THREE.BoxGeometry(1, 0.18, 0.66).translate(0.5, -0.09, 0), R.ashlar, len); for (const sz2 of [-1, 1]) W.mk(new THREE.BoxGeometry(1, 0.16, 0.1).translate(0.5, 0.08, sz2*0.28), R.ashlar, len);
        const wa = W.mk(new THREE.PlaneGeometry(1, 0.46).rotateX(-Math.PI/2).translate(0.5, 0.11, 0), W.flowMat(1.6, 0.6, 1.3, 0.9), rg); wa.castShadow = false; wa.visible = false; d.rin.push({ g:rg, len, wa }); }
      // Spritzer
      { const N = 60, pos = new Float32Array(N*3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        d.sp = new THREE.Points(geo, new THREE.PointsMaterial({ map:W.softTex, color:0xbfe6f4, size:0.22, transparent:true, opacity:0, depthWrite:false })); d.sp.frustumCulled = false; g.add(d.sp); d.spP = pos; d.spV = []; for (let i=0;i<N;i++) d.spV.push([0, 0, 0, 0]); }
      // Schaum an der Spitze des Wassers: So sieht man, wo das Wasser gerade ist
      { const N = 18, pos = new Float32Array(N*3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        d.schaum = new THREE.Points(geo, new THREE.PointsMaterial({ map:W.softTex, color:0xeaf8ff, size:0.16, transparent:true, opacity:0.95, depthWrite:false })); d.schaum.frustumCulled = false; d.schaum.visible = false; g.add(d.schaum); d.schP = pos;
        d.schR = []; const rr = W.mulberry32(5); for (let i=0;i<N;i++) d.schR.push([rr(), rr(), rr()]); }
      // ein paar Quader und eine Leiter: es ist eine Baustelle
      for (const [x, z, ry] of [[-127, -14.6, 0.3], [-126.1, -14.3, -0.2], [-126.5, -14.5, 0.9], [-120, -14.2, 0.1]]){ const b = W.mk(W.boxUV(0.7, 0.42, 0.45, 1.4), R.ashlar, g, x, W.groundH(x, z) + 0.2 + (ry > 0.8 ? 0.42 : 0), z); b.rotation.y = ry; }
      g.visible = false; },
    /* Bäume, Büsche und Gras auf dem Bauplatz und davor für die Dauer des Spiels wegräumen (sie stehen als Instanzen in der Szene) */
    raeume(weg){ const d = this.d; if (!d.gruen){ d.gruen = []; const m = new THREE.Matrix4(), p = new THREE.Vector3(); W.scene.traverse(o => { if (!o.isInstancedMesh) return; o.updateWorldMatrix(true, false);
        for (let i=0;i<o.count;i++){ o.getMatrixAt(i, m); p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if (p.x > -141 && p.x < -107 && p.z > -21 && p.z < -3) d.gruen.push([o, i, m.clone()]); } }); d.null = new THREE.Matrix4().makeScale(0, 0, 0); }
      for (const [o, i, m] of d.gruen){ o.setMatrixAt(i, weg ? d.null : m); o.instanceMatrix.needsUpdate = true; } },
    start(S){ const d = this.d; d.g.visible = true; this.raeume(true); this.n = (this.n || 0) + 1; const rr = W.mulberry32(17 + this.n*7), h = [];
      for (let i=0;i<AQ.N;i++){ let v; do { v = 1 + Math.floor(rr()*8); } while (v === AQ.QU - 1 - i); h.push(v); }
      this.s = { h, wahl:0, phase:'bau', fluss:0, stopp:-1, grund:'', versuche:0, tf:0, zieh:false, tsp:9, ck:0, tfe:0, fx:d.x(0), fy:d.y(AQ.QU) };
      S.kamera([-124.3, d.g0 + 3.1, -4.2], [-124.3, d.g0 + 2.75, AQ.z], 0, 66);
      S.text('Das Wasser soll von der Quelle bis zum Brunnen fliessen. Zieh die Pfeiler höher oder tiefer: Jeder muss eine Stufe tiefer sein als der vorherige.');
      S.knopf('tief', '▼ Tiefer', { taste:'ArrowDown' }, () => this.setze(S, this.s.wahl, this.s.h[this.s.wahl] - 1));
      S.knopf('hoch', '▲ Höher', { taste:'ArrowUp' }, () => this.setze(S, this.s.wahl, this.s.h[this.s.wahl] + 1));
      S.knopf('los', '💧 Wasser marsch!', { taste:'Enter' }, () => this.los(S)); },
    stufen(){ return [AQ.QU, ...this.s.h, AQ.ST]; },
    setze(S, i, v){ const s = this.s; if (s.phase === 'fertig') return; if (s.phase !== 'bau'){ s.phase = 'bau'; s.fluss = 0; S.text('Zieh die Pfeiler höher oder tiefer. Jeder muss eine Stufe tiefer sein als der vorherige.'); }
      v = Math.max(0, Math.min(9, v)); if (s.h[i] !== v){ s.h[i] = v; S.ton('klack', 0.5); } s.wahl = i; },
    los(S){ const s = this.s; if (s.phase === 'fertig' || s.phase === 'fliesst') return; const L = this.stufen(); s.stopp = -1; s.grund = '';
      for (let i=0;i<L.length - 1;i++){ const dd = L[i] - L[i + 1]; if (dd < 0){ s.stopp = i; s.grund = 'auf'; break; } if (dd === 0){ s.stopp = i; s.grund = 'flach'; break; } if (dd > 1){ s.stopp = i; s.grund = 'steil'; break; } }
      s.phase = 'fliesst'; s.fluss = 0; s.tfe = 0; s.fx = this.d.x(0); s.fy = this.d.y(AQ.QU); s.versuche++; S.text('Das Wasser fliesst los … Die Kamera fliegt mit.'); S.ton('wusch'); },
    zeig(S, e){ const s = this.s, d = this.d; if (s.phase === 'fertig') return;
      if (e.typ === 'ab'){ const h = S.treffer(e.nx, e.ny, d.pf.map(p => p.g)); s.zieh = false; if (h){ let o = h.object; while (o && o.userData.pf === undefined) o = o.parent; if (o){ s.wahl = o.userData.pf; s.zieh = true; if (s.phase !== 'bau') this.setze(S, s.wahl, s.h[s.wahl]); } } }
      if ((e.typ === 'zieh' && e.unten && s.zieh) || (e.typ === 'ab' && s.zieh)){ const r = S.strahl(e.nx, e.ny).ray; if (Math.abs(r.direction.z) > 1e-4){ const k = (AQ.z - r.origin.z)/r.direction.z, y = r.origin.y + r.direction.y*k; if (e.typ === 'zieh') this.setze(S, s.wahl, Math.round((y - d.g0 - AQ.sockel)/AQ.stufe)); } }
      if (e.typ === 'auf') s.zieh = false; },
    taste(S, code, ab){ if (!ab) return; const s = this.s; if (code === 'ArrowLeft') s.wahl = Math.max(0, s.wahl - 1); if (code === 'ArrowRight') s.wahl = Math.min(AQ.N - 1, s.wahl + 1); if (code === 'Space') this.los(S); },
    spritz(x, y, z, kraft){ const d = this.d; for (let i=0;i<d.spV.length;i++){ const a = Math.random()*6.283, v = (0.6 + Math.random()*1.6)*kraft; d.spV[i][0] = Math.cos(a)*v*0.5; d.spV[i][1] = 1 + Math.random()*2.4*kraft; d.spV[i][2] = Math.sin(a)*v; d.spV[i][3] = Math.random()*0.5; d.spP[i*3] = x; d.spP[i*3 + 1] = y; d.spP[i*3 + 2] = z; } this.s.tsp = 0; },
    frame(S, dt, t){ const s = this.s, d = this.d, L = this.stufen(), nS = AQ.N + 1;
      // Pfeiler und Rinnen an die Höhen anpassen (weich)
      for (let i=0;i<AQ.N;i++){ const p = d.pf[i], y = d.y(s.h[i]); p.g.position.y += (y - p.g.position.y)*Math.min(1, dt*14); p.m.material = i === s.wahl && s.phase !== 'fertig' ? d.hell : d.normal; }
      const top = i => i === 0 ? d.y(AQ.QU) : i === nS ? d.y(AQ.ST) : d.pf[i - 1].g.position.y;
      for (let i=0;i<nS;i++){ const r = d.rin[i], ax = d.x(i) + (i === 0 ? 0.2 : 0), ay = top(i), bx = d.x(i + 1), by = top(i + 1), len = Math.hypot(bx - ax, by - ay);
        r.g.position.set(ax, ay, AQ.z); r.g.rotation.z = Math.atan2(by - ay, bx - ax); r.len.scale.x = len;
        const f = Math.max(0, Math.min(1, s.fluss - i)); r.wa.visible = f > 0.01; r.wa.scale.x = len*f; }
      // Das Wasser läuft Rinne um Rinne; an der ersten falschen Stelle bleibt es hängen
      if (s.phase === 'fliesst'){ const lim = s.stopp >= 0 ? s.stopp + (s.grund === 'auf' ? 1 : s.grund === 'flach' ? 0.5 : 1) : nS; s.fluss = Math.min(lim, s.fluss + dt*1.5);
        if (s.fluss >= lim){ if (s.stopp < 0){ s.phase = 'fertig'; s.tf = 0; d.strahl.visible = true; S.ton('pling', 0.6); S.text('Das Wasser kommt im Brunnen an!'); }
          else { s.phase = 'fehler'; const wo = s.stopp === 0 ? 'der Quelle' : 'dem ' + s.stopp + '. Pfeiler', jx = d.x(s.stopp + 1), jy = top(s.stopp + 1);
            if (s.grund !== 'flach'){ this.spritz(jx - (s.grund === 'auf' ? 0.5 : 0), jy + 0.2, AQ.z, s.grund === 'steil' ? 1.3 : 0.9); S.ton('zisch', 0.7); } else S.ton('nein');
            S.text(s.grund === 'auf' ? 'Halt! Nach ' + wo + ' geht die Leitung bergauf. Wasser fliesst nicht nach oben! Mach den nächsten Pfeiler tiefer.'
              : s.grund === 'flach' ? 'Nach ' + wo + ' ist die Leitung ganz flach. Das Wasser bleibt stehen. Jeder Pfeiler muss eine Stufe tiefer sein.'
              : 'Nach ' + wo + ' geht es zu steil hinunter. Das Wasser schiesst über den Rand! Mach den nächsten Pfeiler nur eine Stufe tiefer.'); } } }
      if (s.phase === 'fertig'){ s.tf += dt; const x = d.x(nS) + 1.24, y0 = d.becken.position.y, y1 = d.strahlY; d.auslauf.visible = true; d.strahl.position.set(x, y1, AQ.z); d.strahl.scale.set(1, Math.max(0.05, y1 - y0), 1); d.strahl.material.map.offset.y = t*2.2;
        d.becken.position.y = d.g0 + 0.1 + Math.min(0.45, s.tf*0.14); if (s.tf > 0.4 && s.tf < 0.5) this.spritz(x + 0.4, y0 + 0.3, AQ.z, 0.7);
        if (s.tf > 2.6) S.fertig({ sterne:s.versuche <= 1 ? 3 : s.versuche <= 3 ? 2 : 1, titel:'Wasser für die Stadt!', text:'Die Leitung hat überall ein kleines Gefälle, und das Wasser fliesst bis zum Brunnen' + (s.versuche <= 1 ? ' – gleich beim ersten Versuch!' : ' (' + s.versuche + ' Versuche).'),
          merke:'Ein Aquädukt braucht keine Pumpe. Die Leitung fällt von der Quelle bis in die Stadt ganz gleichmässig ein wenig ab, so fliesst das Wasser von selbst. Die Römer bauten solche Leitungen über viele Kilometer.' }); }
      else { d.strahl.visible = d.auslauf.visible = false; d.becken.position.y = d.g0 + 0.1; }
      // Wo ist die Spitze des Wassers? Dort schäumt es, und die Kamera fliegt ihr nach
      { const f = Math.max(0, Math.min(s.fluss, nS - 0.001)), i = Math.floor(f), u = f - i, ax = d.x(i) + (i === 0 ? 0.2 : 0), ay = top(i), bx = d.x(i + 1), by = top(i + 1);
        const fx = ax + (bx - ax)*u, fy = ay + (by - ay)*u, k = Math.min(1, dt*4); s.fx += (fx - s.fx)*k; s.fy += (fy - s.fy)*k;
        const laeuft = s.phase === 'fliesst' && s.fluss > 0.02; d.schaum.visible = laeuft || (s.phase === 'fehler' && s.grund === 'flach' && s.tfe < 1.2);
        if (d.schaum.visible){ const sl = Math.atan2(by - ay, bx - ax), c = Math.cos(sl), sn = Math.sin(sl);
          for (let j=0;j<d.schR.length;j++){ const r = d.schR[j], w = Math.sin(t*9 + r[0]*20), back = r[1]*0.35;
            d.schP[j*3] = fx - back*c; d.schP[j*3 + 1] = fy - back*sn + 0.13 + 0.05*Math.abs(w)*(1 - r[1]); d.schP[j*3 + 2] = AQ.z + (r[2] - 0.5)*0.42; }
          d.schaum.geometry.attributes.position.needsUpdate = true; }
        if (s.phase === 'fehler') s.tfe += dt;
        const mit = s.phase === 'fliesst' || (s.phase === 'fehler' && s.tfe < 3.2) || s.phase === 'fertig';
        s.ck += ((mit ? 1 : 0) - s.ck)*Math.min(1, dt*(mit ? 2.4 : 1.6)); const e = s.ck*s.ck*(3 - 2*s.ck);
        /* am Ziel schaut die Kamera auf den Brunnen, der sich füllt */
        const fe = s.phase === 'fertig', bx2 = d.x(nS), zx = s.fx, zy = s.fy;
        const O = [-124.3, d.g0 + 3.1, -4.2], OL = [-124.3, d.g0 + 2.75, AQ.z], C = fe ? [bx2 + 0.2, d.g0 + 2.1, AQ.z + 3.6] : [zx - 2.5, zy + 2.0, AQ.z + 3.1], CL = fe ? [bx2 + 1.45, d.g0 + 0.8, AQ.z] : [zx + 1.1, zy - 0.3, AQ.z];
        S.kamera([O[0] + (C[0] - O[0])*e, O[1] + (C[1] - O[1])*e, O[2] + (C[2] - O[2])*e], [OL[0] + (CL[0] - OL[0])*e, OL[1] + (CL[1] - OL[1])*e, OL[2] + (CL[2] - OL[2])*e]); }
      // Spritzer fallen
      s.tsp += dt; if (s.tsp < 1.6){ for (let i=0;i<d.spV.length;i++){ const v = d.spV[i]; v[1] -= 6*dt; d.spP[i*3] += v[0]*dt; d.spP[i*3 + 1] += v[1]*dt; d.spP[i*3 + 2] += v[2]*dt; } d.sp.geometry.attributes.position.needsUpdate = true; d.sp.material.opacity = Math.max(0, 0.9 - s.tsp*0.6); } else d.sp.material.opacity = 0;
      // Schildchen mit den Stufen
      S.blase('q', 'Quelle: Stufe ' + AQ.QU, d.x(0) - 0.6, d.y(AQ.QU) + 1.35, AQ.z); S.blase('b', 'Brunnen: Stufe ' + AQ.ST, d.x(nS) + 1.2, d.y(AQ.ST) + 0.75, AQ.z);
      for (let i=0;i<AQ.N;i++) S.blase('p' + i, (i === s.wahl && s.phase !== 'fertig' ? '▸ ' + s.h[i] + ' ◂' : String(s.h[i])), d.x(i + 1), d.pf[i].g.position.y + 0.55, AQ.z); },
    ende(S){ this.d.g.visible = false; this.raeume(false); } });
}
