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

  /* ===================== FEINDE ERSPÄHEN (LIMES) ===================== */
  /* Man steht oben auf dem Wachturm am Limes und schaut nach Norden ins Land. Aus dem Wald schleichen sich Krieger heran, von Busch zu Busch.
     Wer einen Krieger antippt, gibt Alarm: Das Horn ertönt, das Signalfeuer flammt auf, und der Krieger flieht zurück in den Wald.
     Aber Vorsicht: Im Feld sind auch Rehe, ein Hirsch, Wildschweine und ein Fuchs unterwegs. Wer ein Tier antippt, löst Fehlalarm aus: Spiel vorbei.
     Kommen drei Krieger unbemerkt bis an den Graben, ist das Spiel ebenfalls verloren. Wer bis zur Ablösung durchhält, hat gewonnen. */
  const LM = { tx:20, tz:-122.4, dauer:60, zDurch:-137.4, x0:-2, x1:44, L1:0.42, L2:0.445 };
  const lmRand = x => -170 - 3*Math.sin(x*0.16) - 2.5*Math.sin(x*0.07 + 1.3);   /* Waldrand */
  K.spiel({ id:'limes', knopf:'👀 Feinde erspähen', titel:'Wache auf dem Limes-Turm', stand:[20.5, -117.5, 0],
    bau(){ const d = this.d = { g:new THREE.Group() }, g = d.g; W.scene.add(g); g.userData.keep = true; g.visible = false;
      const rr = W.mulberry32(77), R = (a, b) => a + (b - a)*rr(), V = W.wald(), gh = W.groundH;
      d.top = gh(LM.tx, LM.tz) + 5.45; d.auge = [LM.tx + 0.6, d.top + 1.85, LM.tz - 0.3];
      /* Der Wald am Hang: Eichen und Buchen dicht an dicht */
      { const kinds = [W.TREE_KINDS.oak, W.TREE_KINDS.beech], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
        kinds.forEach((K2, k) => { const tg = W.broadleafGeo(60 + k, Object.assign({ lod:true }, K2)), N = 58, list = [];
          for (let i=0;i<N;i++){ const x = R(LM.x0 - 30, LM.x1 + 30), z = lmRand(x) - 2.5 - Math.pow(rr(), 1.3)*30; list.push([x, z]); }
          const jung = []; for (let i=0;i<24;i++){ const x = R(LM.x0 - 30, LM.x1 + 30); jung.push([x, lmRand(x) - R(1, 9)]); }   /* junge Bäume füllen den Waldrand unten aus */
          list.push(...jung); const nAlt = N;
          const tr = new THREE.InstancedMesh(tg.trunk, k ? V.beechBark : V.oakBark, list.length), cr = new THREE.InstancedMesh(tg.crown, k ? V.beechLeaf : V.oakLeaf, list.length);
          list.forEach(([x, z], i) => { const s = i < nAlt ? R(0.75, 1.15) : R(0.38, 0.55); q.setFromAxisAngle(up, R(0, 6.283)); sc.set(s, s*R(0.9, 1.1), s); p.set(x, gh(x, z) - 0.25, z); m4.compose(p, q, sc); tr.setMatrixAt(i, m4); cr.setMatrixAt(i, m4); });
          for (const m of [tr, cr]){ m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m); } }); }
      /* Boden: Wiese im Feld, dunkler Waldboden unter den Bäumen (eine Decke über dem Gelände, die an den Rändern ausläuft) */
      { const X0 = LM.x0 - 45, X1 = LM.x1 + 45, Z0 = -214, Z1 = -139, geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 64, 40).rotateX(-Math.PI/2), pa = geo.attributes.position, col = new Float32Array(pa.count*4);
        const cw = new THREE.Color('#2e3a1c'), cm = new THREE.Color('#6a7a36'), c = new THREE.Color(), ss = W.sstep;
        for (let i=0;i<pa.count;i++){ const x = pa.getX(i) + (X0 + X1)/2, z = pa.getZ(i) + (Z0 + Z1)/2; pa.setXYZ(i, x, gh(x, z) + 0.07, z);
          const wald = ss(0, 7, lmRand(x) + 1 - z), n = 0.85 + 0.15*Math.sin(x*0.61 + z*0.23)*Math.sin(z*0.47 - x*0.17); c.copy(cm).lerp(cw, wald).multiplyScalar(n);
          col.set([c.r, c.g, c.b, (0.55 + 0.4*wald)*ss(Z1, Z1 - 7, z)*ss(X0, X0 + 14, x)*ss(X1, X1 - 14, x)], i*4); }
        geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors:true, transparent:true, roughness:0.95, metalness:0, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 }));
        m.receiveShadow = true; m.renderOrder = 1; g.add(m); }
      /* Gebüsch am Waldrand und Büsche im Feld: hinter diesen verstecken sich die Krieger */
      d.busch = []; const busch = (x, z, s, deckung) => { const bg = new THREE.Group(); bg.position.set(x, gh(x, z) - 0.05, z); bg.rotation.y = R(0, 6.283); g.add(bg); bg.add(W.makeBush(300 + d.busch.length, 0, null, s));
        if (deckung) for (let k=0;k<3;k++){ const b2 = W.makeBush(500 + d.busch.length*3 + k, 0, null, s*R(0.8, 0.95)), a = k/3*6.283; b2.position.set(Math.cos(a)*0.45*s, 0, Math.sin(a)*0.45*s); bg.add(b2); } const b = { x, z, s, g:bg, wack:0, deckung }; d.busch.push(b); return b; };
      for (let x = LM.x0 - 16; x < LM.x1 + 16; x += R(2.0, 3.6)){ busch(x, lmRand(x) + R(-0.5, 1.2), R(1.2, 1.8), false); busch(x + R(-1, 1), lmRand(x) - R(1.5, 3.5), R(1.4, 2.0), false); }
      for (const [zr, n] of [[-164, 5], [-158, 5], [-152, 5], [-146, 4], [-141, 3]]){ const w = (LM.x1 - LM.x0)/n;
        for (let i=0;i<n;i++) busch(LM.x0 + (i + 0.5)*w + R(-w*0.3, w*0.3), zr + R(-1.5, 1.5), R(1.35, 1.75), true); }
      d.deck = d.busch.filter(b => b.deckung);
      for (let i=0;i<7;i++){ const x = R(LM.x0, LM.x1), z = R(-140, -165), r = W.rockMesh(i, R(0.5, 0.9), R(0.35, 0.6), R(0.5, 0.8)); r.position.set(x, gh(x, z) - 0.1, z); r.rotation.y = R(0, 6.283); g.add(r); }
      /* Nebelschwaden über dem Feld */
      d.nebel = []; for (let i=0;i<9;i++){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:softTex, color:0xf2eee4, transparent:true, opacity:0, depthWrite:false, fog:true }));
        const x = R(LM.x0 - 10, LM.x1 + 10), z = R(-142, -174); sp.scale.set(R(12, 20), R(2.2, 3.6), 1); sp.position.set(x, gh(x, z) + 1.0, z); sp.userData.v = R(0.25, 0.6); sp.userData.o = R(0.16, 0.3); sp.renderOrder = 4; g.add(sp); d.nebel.push(sp); }
      /* Krieger: lange Haare, Bart, Hosen, Mantel, ein ovaler Holzschild und ein Speer */
      const LOOK = [['#d8b080', '#c8a060', '#5a6a3a', '#5a4a38', '#3a4a2a'], ['#e0b896', '#a0522d', '#6a5a40', '#4a4030', '#5a3a2a'], ['#d0a080', '#6a4a2a', '#4a5a4a', '#6a5a48', '#4a3a2a'],
        ['#e4bc98', '#d0b070', '#7a6a4a', '#4a4a38', '#3a3a2a'], ['#c89470', '#5a3a20', '#5a5a3a', '#5a4838', '#5a4a2a'], ['#dcb08a', '#b07040', '#6a6a4a', '#3e3a30', '#4a3a28']];
      d.feinde = LOOK.map(([skin, hair, cloth, hose, mantel], i) => { const pg = new THREE.Group(); g.add(pg);
        const p = W.makePerson({ skin, hair, cloth, trousers:hose, cloak:mantel, beard:true, longHair:true, shoes:'#4a3626' }); pg.add(p.root); p.g = pg;
        const sh = new THREE.Group(); p.spine.add(sh); sh.position.set(0.19, 0.24, 0.24); sh.rotation.set(0.1, -0.35, 0);
        W.mk(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 22).rotateX(Math.PI/2).scale(0.92, 1.4, 1), W.M(['#8a5a2a', '#6a4a2a', '#9a6a3a'][i % 3], { tex:'wood' }), sh);
        W.mk(new THREE.SphereGeometry(0.07, 12, 8, 0, 6.283, 0, Math.PI/2).rotateX(Math.PI/2), W.METAL.iron(), sh, 0, 0, 0.012);
        W.mk(new THREE.BoxGeometry(0.035, 0.84, 0.01), W.M(['#c8b070', '#a8402a', '#e0d0a0'][i % 3], { tex:null, roughness:0.8 }), sh, 0, 0, 0.018);
        const sp = new THREE.Group(); W.mk(new THREE.CylinderGeometry(0.014, 0.016, 2.0, 6).translate(0, 1.0, 0), W.M('#6a4a2a', { tex:'wood' }), sp); W.mk(new THREE.ConeGeometry(0.03, 0.2, 5).translate(0, 2.1, 0), W.METAL.iron(), sp);
        W.fist(sp, p.arms[0].hand, 0.95); pg.visible = false;
        return { i, p, pg, aktiv:false, x:0, z:0, yaw:0, ph:0, c:0, pfad:[], k:0, zust:'', warte:0, peek:0, tempo:1, blT:0, y0:0 }; });
      /* Tiere: Reh, Hirsch, zwei Wildschweine und ein Fuchs */
      const reh = { horseMane:false, foot:'hoof', wb:0.17, hb:0.23, hl:0.62, tail:{ y:1.02, z:-0.62, len:0.12, kind:'bushy' }, neck:{ y:1.02, z:0.5, len:0.5, r:0.085, a0:0.55 }, head:{ len:0.36, w:0.07, h:0.085, pitch:1.25, taper:0.4, drop:0.1 }, legR:0.045, lowR:0.02 };
      const rehF = { back:'#8a5a34', flank:'#9a6a3e', belly:'#e0d2b4', leg:'#7a5232', face:'#8a5a36', muzzle:'#3a2a22', nose:'#141010' };
      const TIERE = [['reh', 'ein Reh', 'horse', 0.78, reh, rehF, 1.0], ['hirsch', 'ein Hirsch', 'horse', 0.86, reh, Object.assign({}, rehF, { back:'#7a4a2a', flank:'#8a5a32' }), 0.9],
        ['schwein', 'ein Wildschwein', 'pig', 1.05, null, null, 0.75], ['schwein', 'ein Wildschwein', 'pig', 0.9, null, null, 0.8],
        ['fuchs', 'ein Fuchs', 'dog', 0.72, { tail:{ y:0.42, z:-0.36, len:0.42, kind:'bushy' } }, { back:'#b8561e', flank:'#c8682a', belly:'#f0e6d6', leg:'#3a2418', face:'#c0642a', muzzle:'#f0e6d6', nose:'#141010' }, 1.3]];
      d.tiere = TIERE.map(([art, name, kind, s, spec, col, tempo], i) => { const a = W.makeAnimal(kind, 870 + i*11, Object.assign({}, spec ? { spec } : {}, col ? { col } : {})); a.scale.setScalar(s); g.add(a);
        const rig = a.userData.rig; if (art === 'hirsch'){ const bm = W.M('#cbb894', { tex:'bone', roughness:0.6 });
          const ast = (A, B, r) => { const va = new THREE.Vector3(...A), vb = new THREE.Vector3(...B), dv = vb.clone().sub(va), L = dv.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r*0.55, r, L, 5).translate(0, L/2, 0), bm); m.position.copy(va); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.normalize()); m.castShadow = true; rig.hd.add(m); };
          for (const s2 of [-1, 1]){ ast([s2*0.03, 0.07, 0], [s2*0.1, 0.22, -0.07], 0.018); ast([s2*0.1, 0.22, -0.07], [s2*0.17, 0.38, -0.03], 0.015); ast([s2*0.17, 0.38, -0.03], [s2*0.19, 0.52, 0.05], 0.012);
            ast([s2*0.07, 0.16, -0.04], [s2*0.09, 0.22, 0.08], 0.01); ast([s2*0.14, 0.31, -0.05], [s2*0.2, 0.37, 0.06], 0.009); } }
        const H = kind === 'horse' ? 1.55*s : kind === 'pig' ? 0.85*s : 0.6*s, Lg = kind === 'horse' ? 1.5*s : kind === 'pig' ? 1.3*s : 1.0*s;
        return { i, art, name, a, rig, H, Lg, tempo, x:0, z:0, yaw:0, ziel:[0, 0], zust:'steh', warte:0, flieh:false }; });
      /* Vögel, die aufschrecken, wenn jemand durch den Wald schleicht */
      { const bm = W.M('#2a2420', { tex:null, roughness:0.8, side:THREE.DoubleSide }); d.voegel = [];
        for (let i=0;i<12;i++){ const v = new THREE.Group(); W.mk(new THREE.SphereGeometry(0.06, 8, 6).scale(1, 0.8, 2.2), bm, v); const fl = [-1, 1].map(s2 => { const w = new THREE.Group(); v.add(w); W.mk(new THREE.PlaneGeometry(0.3, 0.12).translate(s2*0.15, 0, 0).rotateX(-Math.PI/2), bm, w); return w; });
          v.visible = false; g.add(v); d.voegel.push({ v, fl, t:9, vel:new THREE.Vector3(), ph:0 }); } }
      /* Signalfeuer im Eisenkorb auf dem Turm: Bei Alarm flammt es hell auf */
      { const fb = new THREE.Group(); fb.position.set(LM.tx + 1.5, d.top + 1.1, LM.tz - 1.74); g.add(fb); d.korb = fb;
        W.mk(new THREE.CylinderGeometry(0.11, 0.07, 0.15, 10, 1, true), W.METAL.iron(), fb, 0, 0, 0).material.side = THREE.DoubleSide;
        W.mk(new THREE.BoxGeometry(0.035, 0.12, 0.18), W.METAL.iron(), fb, 0, -0.12, -0.07);
        W.makeFireFx(fb, 0.07, 0, false);
        d.flare = [0xffb040, 0xff7a20, 0xffe090].map((c, k) => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map:softTex, color:c, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending })); s2.position.set(0, 0.35 + k*0.15, 0); s2.renderOrder = 6; fb.add(s2); return s2; }); }
      /* Den Turmwächter zur Seite nehmen: Jetzt hält man selbst Wache */
      { const tw = W.scene.children.find(o => o.isGroup && Math.abs(o.position.x - LM.tx) < 0.01 && Math.abs(o.position.z - LM.tz) < 0.01), up = tw && tw.children.find(c => c.isGroup && Math.abs(c.position.y - 5.45) < 0.01);
        d.waechter = up ? up.children.filter(c => c.isGroup && Math.abs(c.position.x + 0.9) < 0.01 && Math.abs(c.position.z + 0.8) < 0.01) : []; } },

    start(S){ const d = this.d, gh = W.groundH; d.g.visible = true; S.verstecke(...d.waechter); this.n = (this.n || 0) + 1; const rr = W.mulberry32(91 + this.n*13);
      this.rr = (a, b) => a + (b - a)*rr();
      this.s = { t:0, yaw:0, yawZ:0, pitch:-0.24, zoom:0, zk:0, gem:0, durch:0, ende:'', naechst:3.2, links:false, rechts:false, msgT:6, drag:null, flamme:0, erst:true, endeT:0 };
      for (const F of d.feinde){ F.aktiv = false; F.pg.visible = false; }
      for (const b of d.busch) b.wack = 0; for (const v of d.voegel){ v.t = 9; v.v.visible = false; }
      d.tiere.forEach((A, i) => { A.x = LM.x0 + 4 + i*8.5 + this.rr(-2, 2); A.z = this.rr(-145, -162); A.yaw = this.rr(0, 6.283); A.zust = 'steh'; A.warte = this.rr(0.5, 4); A.flieh = false; A.a.visible = true; this.platz(A); });
      if (!d.vign){ d.vign = document.createElement('div'); d.vign.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:19;background:radial-gradient(ellipse 75% 70% at 50% 46%, rgba(0,0,0,0) 58%, rgba(24,14,6,.5) 100%)'; }
      document.body.appendChild(d.vign);
      if (!d.blitz){ d.blitz = document.createElement('div'); d.blitz.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:19;opacity:0;background:radial-gradient(ellipse 80% 75% at 50% 50%, rgba(255,140,40,0) 50%, rgba(255,120,30,.55) 100%)'; }
      document.body.appendChild(d.blitz);
      S.kamera(d.auge, this.blick(0, -0.24), 0, 56);
      S.text('Du hältst Wache auf dem Turm. Tippe auf jeden Krieger, der sich anschleicht. Aber Vorsicht: Tippe nie auf ein Tier!');
      S.knopf('zoom', '🔍 Genauer hinsehen', { taste:'Space' }, () => this.zoom(S)); },
    blick(yaw, pitch){ const a = this.d.auge, D = 30; return [a[0] + Math.sin(yaw)*Math.cos(pitch)*D, a[1] + Math.sin(pitch)*D, a[2] - Math.cos(yaw)*Math.cos(pitch)*D]; },
    zoom(S){ const s = this.s; s.zoom = s.zoom ? 0 : 1; S.knopf('zoom', s.zoom ? '🔍 Wieder weit' : '🔍 Genauer hinsehen', { taste:'Space', wahl:!!s.zoom }, () => this.zoom(S)); S.ton('plopp', 0.4); },
    platz(A){ A.a.position.set(A.x, W.groundH(A.x, A.z), A.z); A.a.rotation.y = A.yaw; },
    /* Das Horn der Wache: ein tiefer, rauer Ton */
    horn(){ const a = W.audio ? W.audio() : null; if (!a) return; const t0 = a.currentTime, out = a.createGain(), lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 950; lp.connect(out); out.connect(a.destination);
      out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(0.13, t0 + 0.09); out.gain.setValueAtTime(0.13, t0 + 0.62); out.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
      for (const f of [146.8, 220, 293.7]){ const o = a.createOscillator(), g2 = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f*0.93, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.14); g2.gain.value = f > 200 ? 0.3 : 0.55; o.connect(g2); g2.connect(lp); o.start(t0); o.stop(t0 + 1.25); } },
    voegel(x, z){ const d = this.d; let n = 0; for (const v of d.voegel){ if (v.t < 5 || n >= 5) continue; n++; v.t = 0; v.ph = this.rr(0, 6.283);
        v.v.position.set(x + this.rr(-3, 3), W.groundH(x, z) + this.rr(7, 10), z + this.rr(-3, 1)); v.vel.set(this.rr(-2.5, 2.5), this.rr(2.2, 3.6), this.rr(-3.5, -1)); v.v.visible = true; } },
    /* Ein Krieger macht sich auf den Weg: vom Waldrand über zwei bis vier Büsche bis an den Graben */
    schick(){ const d = this.d, F = d.feinde.find(f => !f.aktiv); if (!F) return false;
      const x0 = this.rr(LM.x0 + 2, LM.x1 - 2), cov = d.deck, pfad = [[x0, lmRand(x0) - 2.5]]; let zc = lmRand(x0), xc = x0;
      const n = 2 + Math.floor(this.rr(0, 2.99));
      for (let k=0;k<n;k++){ const opt = cov.filter(b => b.z > zc + 2.5 && b.z < zc + 13 && Math.abs(b.x - xc) < 11); if (!opt.length) break; const b = opt[Math.floor(this.rr(0, opt.length - 0.001))];
        const dx = b.x - d.auge[0], dz = b.z - d.auge[2], L = Math.hypot(dx, dz), o = 0.95 + 0.35*b.s; pfad.push([b.x + dx/L*o, b.z + dz/L*o, b]); zc = b.z; xc = b.x; }
      pfad.push([xc + this.rr(-3, 3), LM.zDurch]);
      Object.assign(F, { aktiv:true, x:pfad[0][0], z:pfad[0][1], yaw:0, ph:0, c:0.45, pfad, k:1, zust:'geh', warte:0, peek:0, tempo:1, blT:0, gemeldet:false, sink:0 }); F.pg.visible = true; F.pg.position.y = W.groundH(F.x, F.z);
      this.voegel(x0, lmRand(x0) - 6); return true; },
    /* Körperhaltung: c = 0 aufrecht, c = 1 ganz geduckt; mv = Gangbewegung */
    hock(p, c, mv, ph){ W.standPose(p); const hy = 0.88 - 0.42*c; p.hips.position.y = hy;
      for (let i=0;i<2;i++){ const u = ph + i*Math.PI, f = 0.24*Math.sin(u)*mv + (i ? -0.06 : 0.12)*c, lift = Math.max(0, Math.cos(u))*0.12*mv, dn = hy - 0.03 - lift;
        const D = Math.min(LM.L1 + LM.L2 - 0.003, Math.hypot(f, dn)), kn = Math.acos(Math.max(-1, Math.min(1, (D*D - LM.L1*LM.L1 - LM.L2*LM.L2)/(2*LM.L1*LM.L2))));
        p.legs[i].hip.rotation.x = Math.atan2(-f, dn) - Math.atan2(LM.L2*Math.sin(kn), LM.L1 + LM.L2*Math.cos(kn)); p.legs[i].knee.rotation.x = kn; }
      p.spine.rotation.set(0.12 + 0.5*c, 0, 0); p.head.rotation.x = -0.35*c;
      const a0 = p.arms[0], a1 = p.arms[1]; a0.sh.rotation.set(-0.55 - 0.25*c, 0, -0.15); a0.el.rotation.x = -0.55; a0.hand.rotation.set(-0.35 - (0.12 + 0.5*c) - a0.sh.rotation.x - a0.el.rotation.x, 0, 0);
      a1.sh.rotation.set(-0.5, 0, 0.3); a1.el.rotation.x = -1.2; },
    tipp(S, e){ const d = this.d, s = this.s, cam = W.camera, vh = e.h, k = vh/(2*Math.tan(cam.fov*Math.PI/360)), P = new THREE.Vector3(); let best = null, bw = 1;
      const pruef = (obj, wx, wy, wz, H) => { P.set(wx, wy, wz); const dist = P.distanceTo(cam.position); P.project(cam); if (P.z > 1) return; const sx = (P.x + 1)/2*e.w, sy = (1 - P.y)/2*e.h;
        const r = Math.max(30, 0.6*H/dist*k), q = Math.hypot(sx - e.x, sy - e.y)/r; if (q < bw){ bw = q; best = obj; } };
      for (const F of d.feinde) if (F.aktiv && !F.gemeldet && F.zust !== 'durch' && !(F.zust === 'versteck' && F.peek < 0.5)) pruef(F, F.x, F.pg.position.y + 1.25 - 0.4*F.c, F.z, 1.8);
      for (const A of d.tiere) if (A.a.visible) pruef(A, A.x, A.a.position.y + A.H*0.55, A.z, Math.max(A.H, A.Lg*0.8));
      if (!best) return;
      if (best.p){ const F = best; F.gemeldet = true; F.zust = 'flieh'; F.blT = 1.5; F.tempo = this.rr(3.4, 4.2); s.gem++; s.flamme = 1; this.horn(); S.ton('pling', 0.35);
        const T = ['Gut gesehen! Das Horn gibt Alarm, der Krieger rennt davon.', 'Feind gemeldet! Er flieht zurück in den Wald.', 'Alarm! Das Signalfeuer brennt, der Krieger ist entdeckt.', 'Entdeckt! Jetzt weiss die ganze Grenze Bescheid.'];
        S.text(T[(s.gem - 1) % T.length]); s.msgT = 3; }
      else { const A = best; s.ende = 'tier'; s.tier = A; A.flieh = true; A.zust = 'geh'; A.ziel = [A.x + (A.x - d.auge[0])*0.6, Math.min(-176, A.z - 30)]; A.tempo *= 3.2;
        S.ton('nein'); S.text('Fehlalarm! Das ist ' + A.name + ', kein Feind!'); s.endeT = 0; } },
    zeig(S, e){ const s = this.s; if (s.ende) return;
      if (e.typ === 'ab') s.drag = { m:0 };
      else if (e.typ === 'zieh' && e.unten && s.drag){ const f = 0.0034*(W.camera.fov/56); s.yawZ = Math.max(-0.62, Math.min(0.62, s.yawZ + e.dx*f)); s.pitch = Math.max(-0.45, Math.min(-0.06, s.pitch + e.dy*f*0.7)); s.drag.m += Math.abs(e.dx) + Math.abs(e.dy); }
      else if (e.typ === 'auf'){ if (s.drag && s.drag.m < 14) this.tipp(S, e); s.drag = null; } },
    taste(S, code, ab){ const s = this.s; if (code === 'ArrowLeft' || code === 'KeyA') s.links = ab; if (code === 'ArrowRight' || code === 'KeyD') s.rechts = ab;
      if (ab && code === 'ArrowUp') s.pitch = Math.min(-0.06, s.pitch + 0.05); if (ab && code === 'ArrowDown') s.pitch = Math.max(-0.45, s.pitch - 0.05); },
    frame(S, dt, t){ const d = this.d, s = this.s, gh = W.groundH, R = this.rr; dt = Math.min(dt, 0.1);
      const laeuft = !s.ende && !S.aus; if (laeuft) s.t += dt; const prog = Math.min(1, s.t/LM.dauer);
      /* Blick: wischen, Pfeiltasten, Zoom */
      s.yawZ = Math.max(-0.62, Math.min(0.62, s.yawZ + ((s.rechts ? 1 : 0) - (s.links ? 1 : 0))*dt*0.9)); s.yaw += (s.yawZ - s.yaw)*Math.min(1, dt*10);
      s.zk += (s.zoom - s.zk)*Math.min(1, dt*6); const f0 = W.camera.aspect < 1 ? 40 : 56;   /* hochkant: nicht so weit öffnen, sonst sieht man vor allem Dach und Boden des Turms */
      S.kamera(d.auge, this.blick(s.yaw, s.pitch), 0, f0*(1 - 0.5*s.zk));
      /* Neue Krieger: erst selten, dann immer öfter */
      if (laeuft && s.t > s.naechst && s.t < LM.dauer - 7){ if (this.schick()){ if (s.erst){ s.erst = false; S.text('Schau! Dort fliegen Vögel aus dem Wald auf. Kommt da jemand?'); s.msgT = 3.5; } }
        s.naechst = s.t + (6.2 - 3.6*prog)*R(0.75, 1.2); }
      /* Krieger bewegen */
      for (const F of d.feinde){ if (!F.aktiv) continue; const p = F.p;
        if (F.zust === 'geh'){ const [tx, tz] = F.pfad[F.k], dx = tx - F.x, dz = tz - F.z, L = Math.hypot(dx, dz), letzt = F.k === F.pfad.length - 1, v = (letzt ? 3.0 : 2.1 + 1.1*prog)*(F.k === 1 ? 0.8 : 1);
          if (L < 0.15){ if (letzt){ F.zust = 'durch'; F.sink = 0; if (laeuft){ s.durch++; S.ton('dumpf'); if (s.durch >= 3){ s.ende = 'durch'; s.endeT = 0; S.text('Oh nein! Schon drei Krieger sind unbemerkt bis an den Graben gekommen.'); } else { S.text('Achtung! Ein Krieger ist unbemerkt bis an den Graben gekommen.'); s.msgT = 3; } } }
            else { F.k++; F.zust = 'versteck'; F.warte = R(2.0, 3.8) - prog*0.6; F.peek = 0; F.pT = R(0.5, F.warte - 0.9); } }
          else { const st = Math.min(L, v*dt); F.x += dx/L*st; F.z += dz/L*st; F.yaw = W.angLerp(F.yaw, Math.atan2(dx, dz), Math.min(1, dt*8)); F.ph += st/0.42*Math.PI; }
          F.c += (0.45 - F.c)*Math.min(1, dt*5); this.hock(p, F.c, 1, F.ph); }
        else if (F.zust === 'versteck'){ F.warte -= dt; const pk = F.warte < F.pT && F.warte > F.pT - 0.8; F.peek += ((pk ? 1 : 0) - F.peek)*Math.min(1, dt*6);
          const ziel = 1 - 0.85*F.peek; F.c += (ziel - F.c)*Math.min(1, dt*5); if (F.peek < 0.2){ const b = F.pfad[F.k - 1][2]; if (b) F.yaw = W.angLerp(F.yaw, Math.atan2(b.x - F.x, b.z - F.z), Math.min(1, dt*4)); }
          this.hock(p, F.c, 0, 0); if (F.warte <= 0) F.zust = 'geh'; }
        else if (F.zust === 'flieh'){ const tx = F.x + (F.x - d.auge[0])*0.2, tz = lmRand(F.x) - 12, dx = tx - F.x, dz = tz - F.z, L = Math.hypot(dx, dz) || 1, st = F.tempo*dt;
          F.x += dx/L*st; F.z += dz/L*st; F.yaw = W.angLerp(F.yaw, Math.atan2(dx, dz), Math.min(1, dt*9)); F.ph += st;
          W.standPose(p); F.pg.position.set(F.x, gh(F.x, F.z), F.z); F.pg.rotation.y = F.yaw; W.walkPose(p, F.ph*2.6, 1, 0.62, true); F.c = 0;
          p.arms[0].sh.rotation.set(-0.35, 0, -0.15); p.arms[0].el.rotation.x = -0.9; p.arms[0].hand.rotation.set(0.3, 0, 0);
          if (F.z < lmRand(F.x) - 6){ F.aktiv = false; F.pg.visible = false; } }
        else if (F.zust === 'durch'){ F.sink += dt; this.hock(p, 0.3, 1, F.ph += dt*9); F.z += 2.6*dt; if (F.sink > 0.7){ F.aktiv = false; F.pg.visible = false; } }
        if (F.zust !== 'flieh'){ F.pg.position.set(F.x, gh(F.x, F.z) - (F.zust === 'durch' ? F.sink*F.sink*3 : 0), F.z); F.pg.rotation.y = F.yaw; }
        if (F.blT > 0){ F.blT -= dt; S.blase('f' + F.i, F.blT > 0 ? '⚠️ Feind gemeldet!' : '', F.x, F.pg.position.y + 2.2, F.z); } else S.blase('f' + F.i, ''); }
      /* Tiere ziehen durchs Feld, grasen und schauen auf */
      for (const A of d.tiere){ if (!A.a.visible) continue;
        if (A.zust === 'steh'){ A.warte -= dt; if (A.warte <= 0){ const b = R(0, 1) < 0.35 ? d.deck[Math.floor(R(0, d.deck.length - 0.001))] : null;
            A.ziel = b ? [b.x + R(-1.2, 1.2), b.z + R(-1.2, 1.2)] : [R(LM.x0, LM.x1), R(-142, -165)]; A.zust = 'geh'; }
          W.animalPose(A.rig, t + A.i, { graze:A.art !== 'fuchs' && (A.warte % 5) > 1.5, look:Math.sin(t*0.4 + A.i)*0.5 }); }
        else { const dx = A.ziel[0] - A.x, dz = A.ziel[1] - A.z, L = Math.hypot(dx, dz), v = A.tempo*(A.flieh ? 1 : 0.75);
          if (L < 0.2 && !A.flieh){ A.zust = 'steh'; A.warte = R(2, 6); }
          else { const st = Math.min(L, v*dt); A.x += dx/L*st; A.z += dz/L*st; A.yaw = W.angLerp(A.yaw, Math.atan2(dx, dz), Math.min(1, dt*3)); }
          W.animalPose(A.rig, t + A.i, A.flieh ? { run:1 } : { walk:1 }); }
        this.platz(A); }
      if (s.ende === 'tier'){ const A = s.tier; S.blase('tier', 'Das ist ' + A.name + '!', A.x, A.a.position.y + A.H + 0.4, A.z); }
      /* Büsche wackeln, wenn sich jemand hindurchdrückt */
      for (const b of d.busch){ for (const F of d.feinde) if (F.aktiv && Math.abs(F.x - b.x) < 1.4 && Math.abs(F.z - b.z) < 1.4 && F.zust !== 'versteck') b.wack = 1;
        for (const A of d.tiere) if (Math.abs(A.x - b.x) < 1.2 && Math.abs(A.z - b.z) < 1.2 && A.zust === 'geh') b.wack = 1;
        b.wack = Math.max(0, b.wack - dt*1.2); b.g.rotation.z = Math.sin(t*19 + b.x)*0.07*b.wack; b.g.rotation.x = Math.sin(t*15 + b.z)*0.05*b.wack; }
      /* Vögel fliegen auf, Nebel zieht, das Signalfeuer flackert */
      for (const v of d.voegel){ if (v.t >= 5){ v.v.visible = false; continue; } v.t += dt; v.ph += dt*17; v.v.position.addScaledVector(v.vel, dt); v.vel.y *= 0.995;
        v.v.rotation.y = Math.atan2(v.vel.x, v.vel.z); for (let k=0;k<2;k++) v.fl[k].rotation.z = (k ? 1 : -1)*Math.sin(v.ph)*0.8; }
      for (const n of d.nebel){ n.position.x += n.userData.v*dt; if (n.position.x > LM.x1 + 22) n.position.x = LM.x0 - 22; n.material.opacity = n.userData.o*(0.75 + 0.25*Math.sin(t*0.3 + n.position.z)); }
      s.flamme = Math.max(0, s.flamme - dt*0.45); d.flare.forEach((f, k) => { const fl = 0.85 + 0.15*Math.sin(t*(13 + k*5)), a = 0.25 + 1.1*s.flamme; f.scale.setScalar((0.16 + 0.3*s.flamme)*(1 - k*0.22)*fl); f.material.opacity = Math.min(1, a)*(k === 2 ? 0.6 : 0.45); f.position.y = 0.12 + (0.05 + 0.1*s.flamme)*k; });
      if (d.blitz) d.blitz.style.opacity = (Math.min(1, s.flamme*1.6)*0.85).toFixed(3);
      /* Anzeige */
      S.balken('wache', 'Wache bis zur Ablösung', 1 - prog, { text:Math.max(0, Math.ceil(LM.dauer - s.t)) + ' s' });
      S.balken('gem', 'Feinde gemeldet', Math.min(1, s.gem/14), { text:String(s.gem), farbe:'linear-gradient(90deg,#8fd078,#3f8a3f)' });
      S.balken('durch', 'Unbemerkt durchgekommen', s.durch/3, { text:s.durch + ' von 3', farbe:'linear-gradient(90deg,#e0862a,#c8402a)' });
      if (s.msgT > 0){ s.msgT -= dt; if (s.msgT <= 0 && !s.ende) S.text('Halte Ausschau! Tippe auf jeden Krieger. Wischen dreht den Blick.'); }
      /* Ende: Ablösung, Fehlalarm oder drei durchgekommene Krieger */
      const merke = 'Am Limes standen die Wachtürme so, dass man vom einen Turm den nächsten sehen konnte. Die Soldaten beobachteten das Land vor der Grenze. Sahen sie Feinde, gaben sie Alarm, zum Beispiel mit einem Horn oder mit Feuer und Rauch. So kamen schnell Soldaten aus dem nächsten Lager zu Hilfe.';
      if (laeuft && s.t >= LM.dauer){ s.ende = 'zeit'; S.ton('pling'); S.fertig({ sterne:s.durch === 0 ? 3 : s.durch === 1 ? 2 : 1, titel:'Die Ablösung kommt!', warte:600,
        text:'Du hast ' + s.gem + (s.gem === 1 ? ' Feind' : ' Feinde') + ' rechtzeitig gemeldet' + (s.durch ? ', ' + s.durch + (s.durch === 1 ? ' kam' : ' kamen') + ' unbemerkt durch.' : ' und keiner kam unbemerkt über den Graben.') + ' Kein einziger Fehlalarm!', merke }); }
      if (s.ende === 'tier' || s.ende === 'durch'){ s.endeT += dt; if (s.endeT > 1.3 && !S.aus){ const A = s.tier;
        S.fertig(s.ende === 'tier' ? { sterne:1, titel:'Fehlalarm!', text:'Das war ' + A.name + ', kein Feind! Wegen des Fehlalarms sind alle Soldaten umsonst ausgerückt. Gemeldete Feinde: ' + s.gem + '.', merke, warte:300 }
          : { sterne:1, titel:'Die Krieger sind durch!', text:'Drei Krieger sind unbemerkt bis an den Graben gekommen. Schau beim nächsten Mal genau hin, besonders bei den Büschen!', merke, warte:300 }); } } },
    ende(S){ const d = this.d; d.g.visible = false; for (const o of [d.vign, d.blitz]) if (o && o.parentNode) o.remove(); for (const F of d.feinde){ F.aktiv = false; F.pg.visible = false; } } });
}
