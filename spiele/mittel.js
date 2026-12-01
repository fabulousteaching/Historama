/* Mitmach-Spiele des Mittelalters (Gerüst: kern.js) */
export default function(W, K){
  const { THREE, SPIEL } = W, sz = SPIEL.szene, V3 = THREE.Vector3;

  /* ===================== RITT GEGEN DIE QUINTANA ===================== */
  /* Man ist der Page auf dem Holzpferd: Der Knecht schiebt, man zielt mit der Lanze auf den Schild. Nach einem Treffer dreht sich
     die Quintana, und der Sandsack kommt von hinten herum: rechtzeitig ducken! Vier Anläufe. */
  const kl = (v, a, b) => Math.max(a, Math.min(b, v));
  const def = { knopf:'🐎 Selbst gegen die Quintana reiten', titel:'Ritt gegen die Quintana', gruppe:'page',
    bau(){ const z = sz.page, d = this.d = {}; d.arm2 = W.mk(new THREE.BoxGeometry(0.8, 0.09, 0.09), W.M('#7a5636', { tex:'wood' }), z.arm, 1.3, 0, 0); d.arm2.visible = false; d.bagX = z.bag.position.x; d.sack = z.bag.children[z.bag.children.length - 1];
      d.a = new V3(); d.b = new V3(); d.kp = new V3(); d.kl = new V3(); },
    start(S){ const z = sz.page, d = this.d; this.s = { pass:0, hits:0, bonk:0, tr0:0, tHit:-9, gebonkt:false, dreh:false, dm0:0, t:0, tEnde:-1, tk:{}, erst:true };
      Object.assign(z, { d:z.LEN - 3.4, ax:-0.55, ay:0.75, duck:0, treffer:0 }); z.richte(); d.arm2.visible = true; z.bag.position.x = 1.62;
      S.text(W.isTouch ? 'Ziele mit der Lanze auf den Schild: Zieh dazu den Finger über das Bild.' : 'Ziele mit der Lanze auf den Schild: Bewege die Maus (oder nimm die Pfeiltasten).');
      S.knopf('duck', '🙇 Ducken (halten)', { halten:true, taste:'Space' }, () => {}); this.s.erst = true; },
    zeig(S, e){ const z = sz.page; if (e.typ === 'zieh'){ z.ax = kl(z.ax - e.dx/e.w*2.6, -1, 1); z.ay = kl(z.ay - e.dy/e.h*2.6, -1, 1); } },
    taste(S, code, ab){ this.s.tk[code] = ab; },
    frame(S, dt, t){ const z = sz.page, s = this.s, d = this.d; s.t += dt; if (s.tEnde < 0 || s.t - s.tEnde < 1.2) z.d += z.SPEED*dt;
      const tk = s.tk; z.ax = kl(z.ax + ((tk.ArrowLeft ? 1 : 0) - (tk.ArrowRight ? 1 : 0))*dt*1.4, -1, 1); z.ay = kl(z.ay + ((tk.ArrowUp ? 1 : 0) - (tk.ArrowDown ? 1 : 0))*dt*1.4, -1, 1);
      z.duck += ((S.gedrueckt.duck ? 1 : 0) - z.duck)*Math.min(1, dt*12);
      // Treffer?
      if (z.treffer > s.tr0 + s.hits){ s.hits = z.treffer - s.tr0; s.tHit = s.t; s.gebonkt = false; S.ton('klack'); S.text('Treffer! Duck dich, der Sandsack kommt herum!'); }
      // Der Sandsack erwischt den Kopf, wenn man sich nicht duckt
      if (s.t - s.tHit < 2.2 && !s.gebonkt){ d.sack.getWorldPosition(d.a); z.page.head.getWorldPosition(d.b); if (d.a.distanceTo(d.b) < 0.46){ s.gebonkt = true; if (z.duck < 0.5){ s.bonk++; S.ton('dumpf'); S.text('Autsch! Der Sandsack hat dich erwischt. Nach einem Treffer sofort ducken!'); } else S.text('Gut geduckt! Der Sandsack ist über dich hinweggeflogen.'); } }
      // An der Quintana vorbei: Anlauf zählen; nach einem Fehlstoss dreht der Knecht sie für den nächsten Anlauf zurecht
      const L = z.LEN, dm = ((z.d % L) + L) % L, p1 = z.Z0, p2 = 3*z.Z0 + Math.PI*z.TX, vorbei = (a) => s.dm0 < a + 0.9 && dm >= a + 0.9 && dm - s.dm0 < 2;
      if (vorbei(p1) || vorbei(p2)){ s.pass++; if (s.t - s.tHit > 2.0){ S.ton('nein'); S.text('Daneben! Halte die Lanzenspitze genau auf den Schild.'); z.dreh(); }
        if (s.pass >= 4 && s.tEnde < 0) s.tEnde = s.t; else if (s.pass < 4) s.next = s.t + 2.0; }
      if (s.next && s.t > s.next && s.tEnde < 0){ s.next = 0; S.text('Anlauf ' + (s.pass + 1) + ' von 4: Ziele auf den Schild!'); }
      s.dm0 = dm;
      if (s.tEnde >= 0 && s.t - s.tEnde > 2.4) S.fertig({ sterne:s.hits >= 3 && s.bonk === 0 ? 3 : s.hits >= 2 ? 2 : 1, warte:200, titel:s.hits >= 3 ? 'Ein guter Page!' : 'Übung macht den Ritter', text:s.hits + ' von 4 Stössen haben den Schild getroffen. ' + (s.bonk ? s.bonk + ' Mal hat dich der Sandsack erwischt.' : 'Der Sandsack hat dich nie erwischt.'),
        merke:'An der Quintana übten die Pagen den Stoss mit der Lanze. Wer den Schild traf, musste schnell sein: Die Holzpuppe drehte sich, und der Sandsack am anderen Arm schlug von hinten zu. So lernten sie, sicher im Sattel zu sitzen und genau zu zielen.' });
      // Kamera reitet hinter dem Pagen her
      z.cart.updateWorldMatrix(true, false); d.a.set(-0.7, 3.5, -2.5); z.cart.localToWorld(d.a); d.b.set(0.7, 1.05, 2.5); z.cart.localToWorld(d.b);   // von schräg oben über den Knecht hinweg: Page, Lanze und Schild im Blick
      if (s.erst){ s.erst = false; S.cam.p.copy(d.a); S.cam.l.copy(d.b); S.cam.k = 1; S.cam.fov = 58; } else { const k = 1 - Math.exp(-dt*5); S.cam.p.lerp(d.a, k); S.cam.l.lerp(d.b, k); }
      S.balken('a', 'Anläufe', Math.min(4, s.pass)/4, { text:Math.min(4, s.pass) + ' / 4' }); S.balken('t', 'Treffer', s.hits/4, { text:String(s.hits) }); },
    ende(S){ const z = sz.page, d = this.d; d.arm2.visible = false; z.bag.position.x = d.bagX; z.duck = 0; } };
  K.spiel(Object.assign({ id:'page' }, def)); K.spiel(Object.assign({ id:'tjost' }, def));
}
