/* Mitmach-Spiele der Bronzezeit (Gerüst: kern.js) */
export default function(W, K){
  const { THREE, SPIEL } = W, sz = SPIEL.szene, V3 = THREE.Vector3;
  const ort = (g, x, y, z) => { const v = g.localToWorld(new V3(x, y, z)); return [v.x, v.y, v.z]; };

  /* ===================== BRONZE MISCHEN UND GIESSEN ===================== */
  /* An der Giessstelle des Dorfes: zehn Stücke Metall in den Tiegel legen (neun Kupfer, ein Zinn), mit dem Blasebalg schmelzen,
     dann führt man den Giesser: Tiegel heben und in die Form giessen, bis sie voll ist. Am Schluss kommt das Beil aus der Form. */
  K.spiel({ id:'giessen', knopf:'🪓 Selbst Bronze giessen', titel:'Bronze mischen und giessen',
    bau(){ const z = sz.giessen, g = z.g, d = this.d = { st:[] };
      const cu = new THREE.MeshStandardMaterial({ color:0xb5612c, metalness:0.85, roughness:0.42 }), sn = new THREE.MeshStandardMaterial({ color:0xc8ccd2, metalness:0.9, roughness:0.28 });
      d.matte = W.mk(new THREE.PlaneGeometry(1.75, 0.72).rotateX(-Math.PI/2), W.M('#6a4a30', { tex:'leather' }), g, -0.28, 0.05, 1.2); d.matte.castShadow = false;
      const geo = new THREE.DodecahedronGeometry(0.05, 0);
      for (let i=0;i<12;i++){ const m = W.mk(geo, cu, g, -1.0 + (i % 4)*0.2 + (Math.floor(i/4) % 2)*0.05, 0.085, 1.0 + Math.floor(i/4)*0.17); m.rotation.set(i, i*2, i*3); m.scale.set(1, 0.7, 0.9); d.st.push({ m, art:'cu', heim:m.position.clone(), drin:false, t:-1 }); }
      for (let i=0;i<4;i++){ const m = W.mk(geo, sn, g, 0.12 + (i % 2)*0.2, 0.085, 1.08 + Math.floor(i/2)*0.18); m.rotation.set(i*2, i, i*4); m.scale.set(0.9, 0.7, 1); d.st.push({ m, art:'sn', heim:m.position.clone(), drin:false, t:-1 }); }
      // Blasebalg: zwei Ledersäcke mit einer Düse aus Ton, die in die Glut führt
      d.balg = [-1, 1].map(sd => { const b = W.mk(new THREE.SphereGeometry(0.17, 14, 10), W.M('#5a3e28', { tex:'leather' }), g, -1.2, 0.14, sd*0.2); b.scale.set(1, 0.8, 0.9); return b; });
      W.mk(new THREE.CylinderGeometry(0.03, 0.045, 0.5, 8).rotateZ(Math.PI/2), W.M('#8a6a52', { tex:'skin', roughness:0.9 }), g, -0.92, 0.09, 0);
      d.beil = W.mk(W.axeHeadGeo(0.14, 0.03, 0.068, 0.034), W.METAL.bronze(), g, 0.55, 0.2, 0.1); d.beil.visible = false;
      d.schein = new THREE.Sprite(new THREE.SpriteMaterial({ map:W.softTex, color:new THREE.Color(1.6, 0.6, 0.12), blending:THREE.AdditiveBlending, transparent:true, depthWrite:false, opacity:0 })); g.add(d.schein);
      d.teile = [d.matte, ...d.balg, ...d.st.map(o => o.m)]; for (const o of d.teile) o.visible = false; },
    start(S){ const z = sz.giessen, d = this.d; this.s = { phase:'mischen', cu:0, sn:0, hitze:0, voll:0, gehalten:false, fehler:0, ueber:false, t:0, tp:0, pump:0, tf:0 };
      Object.assign(z, { mv:0, tilt:0, schmelze:false }); for (const o of d.teile) o.visible = true; d.beil.visible = false; for (const o of d.st){ o.drin = false; o.t = -1; o.m.position.copy(o.heim); o.m.visible = true; }
      S.kamera(ort(z.g, 0.35, 1.75, 3.5), ort(z.g, -0.1, 0.5, 0.1), 0, 48);
      S.text('Lege 10 Metallstücke in den Tiegel. Welche Mischung ergibt gute Bronze?'); this.knoepfe(S); },
    knoepfe(S){ S.knopfWeg(); const s = this.s;
      if (s.phase === 'mischen'){ S.knopf('cu', '🟠 Kupfer dazu', {}, () => this.lege(S, 'cu')); S.knopf('sn', '⚪ Zinn dazu', {}, () => this.lege(S, 'sn')); S.knopf('leer', '↩ Tiegel leeren', { blass:true }, () => this.leere(S)); }
      if (s.phase === 'heizen') S.knopf('balg', '💨 Blasebalg', { taste:'Space' }, () => this.pumpe(S));
      if (s.phase === 'fluessig') S.knopf('guss', '🫗 Giessen (halten)', { halten:true, taste:'Space' }, () => {}); },
    lege(S, art){ const s = this.s, d = this.d; if (s.phase !== 'mischen' || s.cu + s.sn >= 10) return; const o = d.st.find(o => o.art === art && !o.drin && o.t < 0); if (!o){ S.text(art === 'sn' ? 'Mehr Zinn liegt nicht bereit. Zinn ist selten und kostbar!' : 'Das Kupfer ist aufgebraucht.'); return; }
      o.t = 0; s[art]++; S.ton('plopp'); const n = s.cu + s.sn;
      if (n < 10) S.text('Im Tiegel: ' + s.cu + ' Kupfer und ' + s.sn + ' Zinn. Noch ' + (10 - n) + (10 - n === 1 ? ' Stück.' : ' Stücke.'));
      else if (s.cu === 9 && s.sn === 1){ s.phase = 'heizen'; S.text('Perfekt: neun Teile Kupfer und ein Teil Zinn! Jetzt muss das Metall schmelzen. Pumpe mit dem Blasebalg Luft ins Feuer!'); this.knoepfe(S); }
      else { s.phase = 'falsch'; s.tf = 0; s.fehler++; S.ton('nein'); S.knopfWeg();
        S.text(s.sn === 0 ? 'Nur Kupfer! Reines Kupfer ist zu weich für gute Werkzeuge. Es braucht ein wenig Zinn.' : s.sn > 1 ? 'Zu viel Zinn! So wird die Bronze spröde und zerbricht leicht. Es braucht viel mehr Kupfer.' : 'Das stimmt noch nicht ganz.'); } },
    leere(S){ const s = this.s, d = this.d; s.cu = s.sn = 0; for (const o of d.st){ o.drin = false; o.t = -1; o.m.visible = true; o.m.position.copy(o.heim); } if (s.phase === 'mischen') S.text('Der Tiegel ist leer. Lege 10 Stücke hinein: Wie viel Kupfer, wie viel Zinn?'); },
    pumpe(S){ const s = this.s; if (s.phase !== 'heizen') return; s.hitze = Math.min(1, s.hitze + 0.075); s.pump = 1; S.ton('wusch', 0.6); },
    zeig(S, e){ if (e.typ !== 'ab') return; const s = this.s; if (s.phase === 'heizen') this.pumpe(S); },
    frame(S, dt, t){ const z = sz.giessen, s = this.s, d = this.d; s.t += dt;
      // Stücke fliegen in den Tiegel
      for (const o of d.st) if (o.t >= 0 && !o.drin){ o.t += dt/0.5; const k = Math.min(1, o.t); o.m.position.lerpVectors(o.heim, z.home, k); o.m.position.y += Math.sin(k*Math.PI)*0.45 + 0.06*k; if (k >= 1){ o.drin = true; o.m.visible = false; } }
      if (s.phase === 'falsch'){ s.tf += dt; if (s.tf > 3.0){ s.phase = 'mischen'; this.leere(S); this.knoepfe(S); } }
      // Blasebalg
      s.pump = Math.max(0, s.pump - dt*3.5); d.balg.forEach((b, i) => { const q = i ? s.pump : 1 - s.pump; b.scale.y = 0.45 + 0.4*(s.phase === 'heizen' ? q : 0.8); });
      if (s.phase === 'heizen'){ s.hitze = Math.max(0, s.hitze - dt*0.035);
        if (s.hitze >= 0.99){ s.phase = 'fluessig'; z.schmelze = true; S.ton('pling', 0.5); S.text('Die Bronze ist flüssig und glüht! Halte «Giessen» gedrückt, bis die Gussform voll ist.'); this.knoepfe(S); }
        else if (s.hitze > 0.7) S.text('Es schmilzt! Noch ein bisschen weiter pumpen!'); else if (s.hitze > 0.35) S.text('Das Metall glüht schon rot. Weiter pumpen!'); }
      { const gl = s.phase === 'heizen' ? s.hitze : s.phase === 'fluessig' || s.phase === 'guss' ? 1 : 0; d.schein.position.set(z.cru.position.x, z.cru.position.y + 0.12, z.cru.position.z); const sc = 0.25 + gl*0.45; d.schein.scale.set(sc, sc, 1); d.schein.material.opacity = gl*0.6; }
      // Giessen: Tiegel heben, kippen, Form füllen
      if (s.phase === 'fluessig'){ const halt = !!S.gedrueckt.guss;
        if (halt){ z.mv = Math.min(1, z.mv + dt/0.8); if (z.mv >= 1) z.tilt = Math.min(1, z.tilt + dt/0.35); } else { z.tilt = Math.max(0, z.tilt - dt/0.25); if (s.voll >= 0.85 && z.tilt <= 0){ s.phase = 'guss'; s.tf = 0; S.knopfWeg(); S.text('Die Bronze kühlt ab und wird fest …'); } }
        if (z.tilt > 0.6){ s.voll = Math.min(1.25, s.voll + dt/3.0); if (s.voll > 1.06 && !s.ueber){ s.ueber = true; S.ton('zisch', 0.6); S.text('Halt, die Form läuft über! Lass los.'); } } }
      if (s.phase === 'guss'){ s.tf += dt; z.mv = Math.max(0, z.mv - dt/0.9); z.schmelze = false;
        if (s.tf > 1.6){ d.beil.visible = true; const k = Math.min(1, (s.tf - 1.6)/1.2), e = k*k*(3 - 2*k); d.beil.position.set(0.55, 0.2 + e*0.55, 0.1 + e*0.5); d.beil.rotation.set(Math.PI/2 - e*1.1, t*1.2, 0); d.beil.scale.setScalar(1 + e*1.6); }
        if (s.tf > 3.0) S.fertig({ sterne:Math.max(1, 3 - s.fehler - (s.ueber ? 1 : 0)), titel:'Ein Beil aus Bronze!', text:(s.fehler ? 'Beim ' + (s.fehler + 1) + '. Versuch hat die Mischung gestimmt. ' : 'Die Mischung hat gleich gestimmt. ') + (s.ueber ? 'Beim Giessen ist etwas übergelaufen.' : 'Die Form ist sauber gefüllt.'),
          merke:'Bronze ist eine Mischung: neun Teile Kupfer und ein Teil Zinn. Reines Kupfer ist zu weich, mit zu viel Zinn wird das Metall spröde. Die flüssige Bronze giesst man in eine Form aus Stein. Danach wird das Beil geschliffen und poliert, bis es glänzt.' }); }
      if (s.phase === 'mischen' || s.phase === 'falsch') S.balken('a', 'Im Tiegel', (s.cu + s.sn)/10, { text:s.cu + ' Kupfer, ' + s.sn + ' Zinn' });
      else if (s.phase === 'heizen') S.balken('a', 'Hitze', s.hitze, { text:s.hitze < 0.35 ? 'kalt' : s.hitze < 0.7 ? 'rot glühend' : 'fast flüssig' });
      else S.balken('a', 'Gussform', s.voll/1.25, { zone:[0.85/1.25, 1.02/1.25], text:s.voll < 0.85 ? 'noch nicht voll' : s.voll <= 1.06 ? 'voll!' : 'läuft über' }); },
    ende(S){ const z = sz.giessen, d = this.d; for (const o of d.teile) o.visible = false; d.beil.visible = false; d.schein.material.opacity = 0; Object.assign(z, { mv:0, tilt:0, schmelze:false }); } });
}
