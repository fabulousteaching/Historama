/* Mitmach-Spiele der Eisenzeit (Gerüst: kern.js) */
export default function(W, K){
  const { THREE, SPIEL } = W, sz = SPIEL.szene, V3 = THREE.Vector3;
  const ort = (g, x, y, z) => { const v = g.localToWorld(new V3(x, y, z)); return [v.x, v.y, v.z]; };

  /* ===================== EINE KLINGE SCHMIEDEN ===================== */
  /* In der Schmiede des Dorfes führt man den Schmied selbst: Eisen in der Esse heiss machen (Blasebalg pumpen), auf dem Amboss
     hämmern, solange es glüht, wieder erhitzen, zum Schluss im Wasser abschrecken. Kaltes Eisen lässt sich nicht formen. */
  K.spiel({ id:'schmied', knopf:'⚒️ Selbst schmieden', titel:'Eine Klinge schmieden',
    bau(){ const z = sz.schmied, d = this.d = { fk:[] };
      for (let i=0;i<12;i++){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:W.softTex, color:new THREE.Color(4, 1.6, 0.3), blending:THREE.AdditiveBlending, transparent:true, depthWrite:false })); sp.scale.setScalar(0.045); sp.visible = false; z.g.add(sp); d.fk.push({ sp, v:new V3(), t:9 }); } },
    start(S){ const z = sz.schmied; this.s = { phase:'esse', hitze:0, fort:0, schlag:-1, traf:false, tb:0, tbZiel:0, runden:1, tw:0, tq:0, zisch:false, kalt:0, t:0 };
      S.kamera(ort(z.g, 1.1, 1.85, 3.5), ort(z.g, -0.45, 0.85, -0.7), 0, 50);
      S.text('Das Eisen liegt in der Esse. Pumpe mit dem Blasebalg Luft ins Feuer, bis das Eisen hell glüht!'); this.knoepfe(S); },
    knoepfe(S){ S.knopfWeg(); const s = this.s;
      if (s.phase === 'esse') S.knopf('balg', '💨 Blasebalg', { taste:'Space' }, () => this.tu(S));
      if (s.phase === 'amboss') S.knopf('schlag', '🔨 Hämmern', { taste:'Space' }, () => this.tu(S));
      if (s.phase === 'form') S.knopf('wasser', '💧 Ins Wasser', { taste:'Space' }, () => this.tu(S)); },
    tu(S){ const s = this.s;
      if (s.phase === 'esse'){ s.hitze = Math.min(1, s.hitze + 0.085); s.tbZiel += 0.924; S.ton('wusch', 0.6); }
      else if (s.phase === 'amboss'){ if (s.schlag < 0){ s.schlag = 0; s.traf = false; } }
      else if (s.phase === 'form'){ s.phase = 'wasser'; s.tq = 0; S.knopfWeg(); S.text('Tssss! Das heisse Eisen zischt im Wasser …'); } },
    zeig(S, e){ if (e.typ === 'ab') this.tu(S); },
    frame(S, dt, t){ const z = sz.schmied, s = this.s, d = this.d, sm = z.sm.g, wm = z.wm.g; s.t += dt;
      // Die Frau am Blasebalg pumpt, wenn man pumpt
      s.tb += Math.min(s.tbZiel - s.tb, dt*2.6); wm.position.x = -2.3; wm.position.z = -1.0; wm.rotation.y = Math.PI/2; z.pump(0, s.tb);
      let heiss = 0.15;
      if (s.phase === 'esse'){ sm.position.x = -0.2; sm.position.z = -0.65; sm.rotation.y = -2.0; s.hitze = Math.max(0, s.hitze - dt*0.03); z.atForge(0.7*s.hitze, t); heiss = 0.15 + 0.85*s.hitze;
        if (s.hitze >= 0.99){ s.tw += dt; if (s.tw > 0.6){ s.phase = 'amboss'; s.tw = 0; s.schlag = -1; S.text(s.runden === 1 ? 'Das Eisen glüht! Der Schmied legt es auf den Amboss. Jetzt hämmern, solange es glüht!' : 'Wieder heiss! Weiter hämmern!'); this.knoepfe(S); } }
        else if (s.hitze > 0.5) S.text('Das Eisen wird rot. Weiter pumpen, bis es gelb glüht!'); }
      if (s.phase === 'amboss' || s.phase === 'form'){ sm.position.x = -0.1; sm.position.z = -0.6; sm.rotation.y = 0; if (s.phase === 'amboss') s.hitze = Math.max(0, s.hitze - dt*0.125); heiss = 0.15 + 0.85*s.hitze;
        if (s.schlag >= 0){ const p0 = s.schlag; s.schlag += dt*1.9;
          if (p0 < 0.68 && s.schlag >= 0.68 && !s.traf){ s.traf = true;
            if (s.hitze > 0.35){ s.fort = Math.min(1, s.fort + 0.085); S.ton('kling'); for (const f of d.fk){ f.t = 0; f.sp.position.set(-0.1, 0.72, -0.1); f.v.set((Math.random() - 0.5)*3.2, 0.6 + Math.random()*1.8, (Math.random() - 0.5)*3.2); f.sp.visible = true; }
              if (s.fort >= 1){ s.phase = 'form'; S.ton('pling', 0.5); S.text('Die Klinge hat ihre Form! Tauche sie jetzt ins Wasser, damit sie hart wird.'); this.knoepfe(S); }
              else S.text(s.fort > 0.6 ? 'Die Spitze ist schon fast fertig! Weiter so!' : 'Gut so! Mit jedem Schlag wird das Eisen länger und flacher.'); }
            else { S.ton('dumpf'); s.kalt = 0.001; S.text('Zu kalt! Kaltes Eisen lässt sich nicht formen, es könnte sogar brechen. Zurück ins Feuer!'); } }
          if (s.schlag >= 1) s.schlag = -1; }
        z.hammering(0.74 + 0.25*s.fort, Math.max(0, s.schlag)/1.7, 0);
        if (s.kalt > 0){ s.kalt += dt; if (s.kalt > 1.1 && s.schlag < 0){ s.kalt = 0; s.phase = 'esse'; s.runden++; this.knoepfe(S); S.text('Zurück in der Esse: Pumpe, bis das Eisen wieder gelb glüht!'); } } }
      if (s.phase === 'wasser'){ sm.position.x = 0.55; sm.position.z = -0.55; sm.rotation.y = 2.61; s.tq += dt; const k = Math.min(1, s.tq/3.0); z.quench(k, t); s.hitze = Math.max(0, s.hitze - dt*0.9); heiss = 0.15*s.hitze;
        if (k > 0.22 && !s.zisch){ s.zisch = true; S.ton('zisch'); }
        if (k >= 1) S.fertig({ sterne:s.runden <= 2 ? 3 : s.runden === 3 ? 2 : 1, warte:300, titel:'Eine Klinge aus Eisen!', text:'Du hast das Eisen ' + s.runden + ' Mal erhitzt und die Klinge fertig geschmiedet. Sie ist hart und scharf.',
          merke:'Eisen wird nicht gegossen, sondern geschmiedet: Man macht es in der Esse glühend heiss und hämmert es auf dem Amboss in Form. Wird es kalt, muss es zurück ins Feuer. Zum Schluss taucht man die Klinge ins Wasser, das macht sie hart.' }); }
      z.setze(0.35 + 0.65*s.fort, heiss);
      for (const f of d.fk){ if (f.t > 0.6){ f.sp.visible = false; continue; } f.t += dt; f.sp.position.addScaledVector(f.v, dt); f.v.y -= 6*dt; f.sp.material.opacity = 1 - f.t/0.6; }
      if (s.phase === 'esse' || s.phase === 'amboss') S.balken('h', 'Hitze des Eisens', s.hitze, { zone:[0.35, 1], text:s.hitze < 0.35 ? 'zu kalt' : s.hitze < 0.65 ? 'rot' : s.hitze < 0.9 ? 'orange' : 'gelb glühend' }); else S.balkenWeg('h');
      S.balken('f', 'Klinge', s.fort, { text:Math.round(s.fort*100) + ' %' }); },
    ende(S){ for (const f of this.d.fk) f.sp.visible = false; } });
}
