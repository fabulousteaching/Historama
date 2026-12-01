/* Mitmach-Spiele in der 3D-Welt: das gemeinsame Gerüst.
   Jede Welt übergibt ihre Bausteine (W). Ein Spiel läuft direkt in der Szene der Welt: gleiche Grafik, gleiche Figuren, gleiches Licht.
   Ein Spiel beschreibt sich so:
     { id (Station), knopf (Text auf der Infokarte), titel, stand:[x, z] (dort steht man nachher),
       bau(S)   einmal: eigene Dinge in die Szene stellen
       start(S) jede Runde: alles auf Anfang
       frame(S, dt, t), zeig(S, e), taste(S, code, ab), ende(S) }
   S ist die laufende Runde (Kamera, Text, Balken, Knöpfe, Strahl in die Szene, Schlusskarte). */
const CSS = `
body.spielt #hud > .hud-top, body.spielt #hud > .hud-bottom, body.spielt #joy, body.spielt #tooltip { display:none !important; }
#spiel{position:fixed;inset:0;z-index:20;font-family:inherit;color:var(--ink,#2a2018);user-select:none;-webkit-user-select:none}
#spiel.hidden{display:none}
#spFlaeche{position:absolute;inset:0;touch-action:none;cursor:pointer}
.sp-top{position:absolute;left:0;right:0;top:0;display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 0;pointer-events:none}
.sp-kopf{background:var(--paper,#f6ecd8);border:2px solid var(--line,#cdb890);border-radius:16px;padding:8px 16px 10px;max-width:min(640px,74vw);box-shadow:0 6px 18px rgba(30,20,10,.28)}
.sp-kopf b{display:block;font-family:var(--font-head,inherit);font-size:1.02rem;opacity:.75}
.sp-kopf span{display:block;font-size:1.16rem;line-height:1.35;font-weight:600;min-height:1.35em}
.sp-x{pointer-events:auto;white-space:nowrap;padding:.5em .9em!important;font-size:.98rem!important}
.sp-balken{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 96px);display:flex;flex-direction:column;gap:6px;width:min(300px,56vw);pointer-events:none}
.sp-b{background:var(--paper,#f6ecd8);border:2px solid var(--line,#cdb890);border-radius:12px;padding:5px 10px 7px;box-shadow:0 4px 12px rgba(30,20,10,.22)}
.sp-b .l{display:flex;justify-content:space-between;font-size:.92rem;font-weight:600;margin-bottom:3px}
.sp-b .r{position:relative;height:14px;border-radius:7px;background:#e6d8bc;overflow:hidden}
.sp-b .r i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:7px;background:linear-gradient(90deg,#e4a428,#e0562a)}
.sp-b .r u{position:absolute;top:0;bottom:0;background:rgba(70,150,70,.42);border-left:2px solid #3f8a3f;border-right:2px solid #3f8a3f}
.sp-knoepfe{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 12px;pointer-events:none}
.sp-knoepfe .btn{pointer-events:auto;font-size:1.15rem;padding:.7em 1.3em;touch-action:none}
.sp-knoepfe .btn.an{transform:translateY(3px);filter:brightness(.92)}
.sp-knoepfe .btn.wahl{outline:4px solid #e0862a;outline-offset:2px}
.sp-blase{position:absolute;left:0;top:0;transform:translate(-50%,-100%);background:#fffdf6;border:2px solid var(--charcoal,#3a2c20);border-radius:14px;padding:4px 12px;font-weight:700;font-size:1.05rem;white-space:nowrap;pointer-events:none;box-shadow:0 4px 10px rgba(30,20,10,.25)}
.sp-blase.hidden{display:none}
.sp-fertig{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,14,8,.34);padding:16px}
.sp-fertig.hidden{display:none}
.sp-fertig .card{text-align:center;width:min(500px,100%)}
.sp-sterne{font-size:2.3rem;letter-spacing:.12em;margin-bottom:2px}
.sp-merke{background:var(--paper-2,#efe2c6);border-radius:12px;padding:10px 14px;font-size:1.02rem;line-height:1.45;text-align:left}
.sp-fertig .actions{justify-content:center}
@media (max-width:640px){ .sp-kopf span{font-size:1.02rem} .sp-kopf b{font-size:.9rem} .sp-knoepfe .btn{font-size:1.02rem;padding:.6em 1em} }
`;
export function start(W){
  const { THREE, camera, SPIEL } = W, V3 = THREE.Vector3;
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  const root = el(`<div id="spiel" class="hidden">
    <div id="spFlaeche"></div>
    <div class="sp-top"><div class="sp-kopf"><b id="spTitel"></b><span id="spText" role="status" aria-live="polite"></span></div><button class="btn ghost sp-x" id="spEnde">✕ Beenden</button></div>
    <div id="spBlasen"></div>
    <div class="sp-balken" id="spBalken"></div>
    <div class="sp-knoepfe" id="spKnoepfe"></div>
    <div class="sp-fertig hidden" id="spFertig"><div class="card"><div class="sp-sterne" id="spSterne"></div><h2 id="spFTitel"></h2><p id="spFText"></p><p class="sp-merke" id="spMerke"></p>
      <div class="actions"><button class="btn" id="spNochmal">↻ Nochmals</button><button class="btn ghost" id="spWeiter">Weiter erkunden</button></div></div></div></div>`);
  document.body.appendChild(root);
  const q = s => root.querySelector(s), flaeche = q('#spFlaeche'), fade = document.getElementById('fade');
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new V3();
  let S = null;

  /* ---- Töne (leise, ohne Dateien) ---- */
  let rausch = null;
  function ton(typ, laut){ const a = W.audio ? W.audio() : null; if (!a) return; const t0 = a.currentTime, g = a.createGain(); g.connect(a.destination); const L = (laut === undefined ? 1 : laut)*0.22;
    const noise = (dur, f0, f1, Q) => { if (!rausch){ rausch = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = rausch.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1; }
      const s = a.createBufferSource(); s.buffer = rausch; s.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = Q || 1; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur); s.connect(f); f.connect(g); s.start(t0); s.stop(t0 + dur + 0.05); };
    const sine = (f, at, dur, type) => { const o = a.createOscillator(), og = a.createGain(); o.type = type || 'sine'; o.frequency.value = f; og.gain.setValueAtTime(0.0001, t0 + at); og.gain.exponentialRampToValueAtTime(1, t0 + at + 0.02); og.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur); o.connect(og); og.connect(g); o.start(t0 + at); o.stop(t0 + at + dur + 0.05); };
    g.gain.setValueAtTime(L, t0);
    if (typ === 'pling'){ sine(660, 0, 0.35); sine(990, 0.12, 0.5); }
    else if (typ === 'klack'){ noise(0.07, 1800, 500, 1.2); sine(140, 0, 0.12, 'triangle'); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16); }
    else if (typ === 'kling'){ sine(1250, 0, 0.5, 'triangle'); sine(1890, 0, 0.3); noise(0.04, 3000, 1500, 1); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55); }
    else if (typ === 'zisch'){ noise(0.9, 6000, 1800, 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95); }
    else if (typ === 'wusch'){ g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(L*0.7, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4); noise(0.4, 500, 1400, 0.8); }
    else if (typ === 'plopp'){ sine(420, 0, 0.09); sine(260, 0.03, 0.1); }
    else if (typ === 'dumpf'){ sine(90, 0, 0.2, 'triangle'); noise(0.06, 500, 200, 1); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24); }
    else if (typ === 'nein'){ sine(220, 0, 0.16, 'triangle'); sine(180, 0.14, 0.22, 'triangle'); } }

  /* ---- Eingaben: Zeiger (Finger oder Maus) auf der ganzen Fläche, Tasten ---- */
  let zeiger = null, lx = 0, ly = 0;
  function ev(typ, e){ const r = flaeche.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const o = { typ, x, y, nx:x/r.width*2 - 1, ny:-(y/r.height)*2 + 1, dx:x - lx, dy:y - ly, unten:zeiger !== null, w:r.width, h:r.height }; lx = x; ly = y; return o; }
  function gib(o){ if (S && !S.aus && S.def.zeig) try { S.def.zeig(S, o); } catch(err){ console.error(err); } }
  flaeche.addEventListener('pointerdown', e => { if (zeiger !== null) return; zeiger = e.pointerId; try { flaeche.setPointerCapture(e.pointerId); } catch(x){} const r = flaeche.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top; gib(ev('ab', e)); e.preventDefault(); });
  flaeche.addEventListener('pointermove', e => { if (zeiger !== null && e.pointerId !== zeiger) return; gib(ev('zieh', e)); });
  const los = e => { if (e.pointerId !== zeiger) return; const o = ev('auf', e); zeiger = null; o.unten = false; gib(o); };
  flaeche.addEventListener('pointerup', los); flaeche.addEventListener('pointercancel', los);
  flaeche.addEventListener('contextmenu', e => e.preventDefault());
  const tasten = {};
  function taste(e, ab){ if (!S) return; if (e.code === 'Escape'){ if (ab) ende(); e.stopPropagation(); return; }
    if (['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','KeyA','KeyD','KeyW','KeyS','KeyE','KeyM'].includes(e.code)){ e.preventDefault(); e.stopPropagation(); }
    if (ab && tasten[e.code]) return; tasten[e.code] = ab; if (S.aus) return;
    for (const id in S.kn){ const k = S.kn[id]; if (k.taste === e.code){ if (k.halten) druck(k, ab); else if (ab) k.b.click(); return; } }
    if (S.def.taste) try { S.def.taste(S, e.code, ab); } catch(err){ console.error(err); } }
  addEventListener('keydown', e => taste(e, true), true); addEventListener('keyup', e => taste(e, false), true);
  function druck(k, ab){ if (k.an === ab) return; k.an = ab; k.b.classList.toggle('an', ab); S.gedrueckt[k.id] = ab; if (k.fn) try { k.fn(ab); } catch(err){ console.error(err); } }

  /* ---- Eine Runde ---- */
  function neu(def){
    const cam = { p:new V3(), l:new V3(), p0:new V3(), l0:new V3(), p1:new V3(), l1:new V3(), k:1, dur:0, fov:camera.fov, fov0:camera.fov, fovAlt:camera.fov };
    const s = { W, def, zeit:0, aus:false, kn:{}, bk:{}, bl:{}, gedrueckt:{}, versteckt:[], cam, ton,
      /* Kamera: Ort und Blickpunkt; mit dauer gleitet sie hin */
      kamera(p, l, dauer, fov){ cam.p0.copy(cam.p); cam.l0.copy(cam.l); cam.p1.set(p[0], p[1], p[2]); cam.l1.set(l[0], l[1], l[2]); cam.k = dauer ? 0 : 1; cam.dur = dauer || 0; if (fov) cam.fov = fov; if (!dauer){ cam.p.copy(cam.p1); cam.l.copy(cam.l1); } },
      text(m){ const t = q('#spText'); if (t.textContent !== m) t.textContent = m; },
      /* Balken: wert 0 bis 1; opt.zone = [von, bis] (grüner Bereich), opt.text = Anzeige rechts, opt.farbe */
      balken(id, label, wert, opt){ let b = s.bk[id]; opt = opt || {};
        if (!b){ const d = el('<div class="sp-b"><div class="l"><span></span><span></span></div><div class="r"><u style="display:none"></u><i></i></div></div>'); q('#spBalken').appendChild(d); b = s.bk[id] = { d, a:d.querySelector('.l span'), z:d.querySelectorAll('.l span')[1], i:d.querySelector('i'), u:d.querySelector('u'), w:-1, t:null }; }
        if (b.a.textContent !== label) b.a.textContent = label; const w = Math.round(Math.max(0, Math.min(1, wert))*200)/2; if (w !== b.w){ b.w = w; b.i.style.width = w + '%'; }
        if (opt.text !== undefined && opt.text !== b.t){ b.t = opt.text; b.z.textContent = opt.text; } if ('farbe' in opt && opt.farbe !== b.f){ b.f = opt.farbe; b.i.style.background = opt.farbe || ''; }
        if (opt.zone && !b.zo){ b.zo = 1; b.u.style.display = ''; b.u.style.left = opt.zone[0]*100 + '%'; b.u.style.width = (opt.zone[1] - opt.zone[0])*100 + '%'; } },
      balkenWeg(id){ const b = s.bk[id]; if (b){ b.d.remove(); delete s.bk[id]; } },
      /* Knopf unten: opt.halten (gedrückt halten), opt.taste (Tastatur), opt.wahl (hervorgehoben) */
      knopf(id, label, opt, fn){ opt = opt || {}; let k = s.kn[id];
        if (!k){ const b = el('<button class="btn"></button>'); q('#spKnoepfe').appendChild(b); k = s.kn[id] = { id, b, an:false };
          b.addEventListener('pointerdown', e => { if (s.aus) return; if (k.halten){ try { b.setPointerCapture(e.pointerId); } catch(x){} druck(k, true); e.preventDefault(); } });
          const up = () => { if (k.halten) druck(k, false); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
          b.addEventListener('click', () => { if (!s.aus && !k.halten && k.fn) try { k.fn(); } catch(err){ console.error(err); } }); }
        k.halten = !!opt.halten; k.taste = opt.taste || null; k.fn = fn; if (k.b.textContent !== label) k.b.textContent = label; k.b.classList.toggle('wahl', !!opt.wahl); k.b.classList.toggle('ghost', !!opt.blass); k.b.disabled = !!opt.aus; return k; },
      knopfWeg(id){ if (!id){ for (const i in s.kn) s.kn[i].b.remove(); s.kn = {}; s.gedrueckt = {}; return; } const k = s.kn[id]; if (k){ k.b.remove(); delete s.kn[id]; delete s.gedrueckt[id]; } },
      /* Sprechblase oder Schildchen an einem Ort der Szene (text leer = weg) */
      blase(id, text, x, y, z){ let b = s.bl[id]; if (!text){ if (b) b.d.classList.add('hidden'); return; }
        if (!b){ const d = el('<div class="sp-blase"></div>'); q('#spBlasen').appendChild(d); b = s.bl[id] = { d, t:'' }; } if (b.t !== text){ b.t = text; b.d.textContent = text; }
        tmp.set(x, y, z).project(camera); const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05; b.d.classList.toggle('hidden', !vis);
        if (vis){ const r = flaeche.getBoundingClientRect(); b.d.style.transform = 'translate(' + ((tmp.x + 1)/2*r.width).toFixed(1) + 'px,' + ((1 - tmp.y)/2*r.height).toFixed(1) + 'px) translate(-50%,-100%)'; } },
      /* Schnitt: kurz abblenden, dann fn (zum Beispiel ein neuer Ort) */
      schnitt(fn){ if (!fade){ fn(); return; } fade.classList.add('on'); setTimeout(() => { if (S !== s) return; try { fn(); } finally { setTimeout(() => fade.classList.remove('on'), 120); } }, 330); },
      /* Dinge der Welt für die Dauer des Spiels ausblenden */
      verstecke(...os){ for (const o of os) if (o && o.visible){ o.visible = false; s.versteckt.push(o); } },
      /* Strahl vom Bildpunkt (nx, ny von −1 bis 1) in die Szene */
      strahl(nx, ny){ ndc.set(nx, ny); rc.setFromCamera(ndc, camera); rc.far = 200; return rc; },
      treffer(nx, ny, liste){ const h = s.strahl(nx, ny).intersectObjects(liste, true); return h.length ? h[0] : null; },
      ebene(nx, ny, y, ziel){ const r = s.strahl(nx, ny).ray; if (Math.abs(r.direction.y) < 1e-5) return null; const k = (y - r.origin.y)/r.direction.y; if (k < 0) return null; return (ziel || new V3()).copy(r.direction).multiplyScalar(k).add(r.origin); },
      flaeche(nx, ny, plane, ziel){ return s.strahl(nx, ny).ray.intersectPlane(plane, ziel || new V3()); },
      /* Schlusskarte: sterne 1 bis 3, titel, text, merke (was man gelernt hat) */
      fertig(r){ if (s.aus) return; s.aus = true; for (const id in s.kn) if (s.kn[id].an) druck(s.kn[id], false); q('#spSterne').textContent = '⭐'.repeat(Math.max(1, Math.min(3, r.sterne || 3))) + '☆'.repeat(3 - Math.max(1, Math.min(3, r.sterne || 3)));
        q('#spFTitel').textContent = r.titel || 'Geschafft!'; q('#spFText').textContent = r.text || ''; q('#spMerke').textContent = r.merke || ''; q('#spMerke').classList.toggle('hidden', !r.merke);
        setTimeout(() => { if (S === s){ q('#spFertig').classList.remove('hidden'); ton('pling'); q('#spNochmal').focus({ preventScroll:true }); } }, r.warte === undefined ? 900 : r.warte); } };
    return s; }
  function leeren(){ S.knopfWeg(); for (const id in S.bk) S.bk[id].d.remove(); S.bk = {}; for (const id in S.bl) S.bl[id].d.remove(); S.bl = {}; q('#spFertig').classList.add('hidden'); S.aus = false; S.zeit = 0; }
  function blende(fn){ if (!fade){ fn(); return; } fade.classList.add('on'); setTimeout(() => { try { fn(); } finally { setTimeout(() => fade.classList.remove('on'), 320); } }, 400); }
  function beginne(def){
    if (!def._bau){ def._bau = true; if (def.bau) def.bau(W); }
    S = neu(def); S.cam.fovAlt = camera.fov; S.cam.fov = camera.fov;
    if (def.stand){ W.player.x = def.stand[0]; W.player.z = def.stand[1]; if (def.stand[2] !== undefined) W.player.yaw = def.stand[2]; W.player.pitch = -0.05; W.player.vx = W.player.vz = 0; W.player.camY = 0; }
    S.cam.p.copy(camera.position); camera.getWorldDirection(tmp); S.cam.l.copy(camera.position).addScaledVector(tmp, 5);
    for (const h of W.markers){ h.marker.visible = false; if (h.ring) h.ring.visible = false; }
    if (W.sprung) W.sprung();   // die Umgebung am neuen Ort sofort zeigen
    document.body.classList.add('spielt'); root.classList.remove('hidden'); q('#spTitel').textContent = def.titel; S.text('');
    if (W.tell) W.tell({ type:'modal', modal:'spiel' });
    def.start(S);
    SPIEL.on = { id:def.gruppe || def.id, S, frame(dt, t){ const c = S.cam; S.zeit += dt;
        if (c.k < 1){ c.k = Math.min(1, c.k + dt/c.dur); const e = c.k < 0.5 ? 2*c.k*c.k : 1 - Math.pow(-2*c.k + 2, 2)/2; c.p.lerpVectors(c.p0, c.p1, e); c.l.lerpVectors(c.l0, c.l1, e); }
        for (const o of S.versteckt) if (o.visible) o.visible = false;   // bleibt ausgeblendet, auch wenn die Welt den Bereich neu einblendet
        try { def.frame(S, dt, t); } catch(err){ console.error(err); }
        /* Hochformat: weiter öffnen, damit seitlich nichts fehlt */
        const asp = camera.aspect, f = asp >= 1.45 ? c.fov : Math.min(96, 2*Math.atan(Math.tan(c.fov*Math.PI/360)*1.45/asp)*180/Math.PI);
        if (Math.abs(camera.fov - f) > 0.05){ camera.fov = f; camera.updateProjectionMatrix(); }
        camera.position.copy(c.p); camera.up.set(0, 1, 0); camera.lookAt(c.l); } };
  }
  function ende(){ if (!S) return; const s = S;
    blende(() => { try { if (s.def.ende) s.def.ende(s); } catch(err){ console.error(err); }
      for (const o of s.versteckt) o.visible = true; for (const h of W.markers){ h.marker.visible = true; if (h.ring) h.ring.visible = true; }
      s.knopfWeg(); for (const id in s.bk) s.bk[id].d.remove(); for (const id in s.bl) s.bl[id].d.remove(); q('#spFertig').classList.add('hidden'); root.classList.add('hidden'); document.body.classList.remove('spielt');
      camera.fov = s.cam.fovAlt; camera.updateProjectionMatrix(); camera.rotation.order = 'YXZ'; W.player.camY = 0; W.player.vx = W.player.vz = 0;
      SPIEL.on = null; S = null; zeiger = null; if (W.tell) W.tell({ type:'modal', modal:null }); }); }
  q('#spEnde').addEventListener('click', ende); q('#spWeiter').addEventListener('click', ende);
  q('#spNochmal').addEventListener('click', () => { if (!S) return; leeren(); S.def.start(S); });

  SPIEL.start = id => { const def = SPIEL.liste[id]; if (!def || SPIEL.on || S) return false; blende(() => { try { beginne(def); } catch(err){ console.error(err); if (S){ S = null; SPIEL.on = null; root.classList.add('hidden'); document.body.classList.remove('spielt'); } if (W.toast) W.toast('Das Spiel konnte nicht starten.'); } }); return true; };
  SPIEL.ende = ende;
  /* Für Prüfungen: Eingaben künstlich auslösen */
  SPIEL.test = { zeig(typ, nx, ny){ const r = flaeche.getBoundingClientRect(), x = (nx + 1)/2*r.width, y = (1 - ny)/2*r.height; if (typ === 'ab') zeiger = -9;
      const o = { typ, x, y, nx, ny, dx:x - lx, dy:y - ly, unten:zeiger !== null, w:r.width, h:r.height }; lx = x; ly = y; if (typ === 'auf'){ zeiger = null; o.unten = false; } gib(o); },
    knopf(id, ab){ const k = S && S.kn[id]; if (!k) return false; if (k.halten) druck(k, ab !== false); else k.b.click(); return true; },
    sofort(def){ beginne(typeof def === 'string' ? SPIEL.liste[def] : def); }, get S(){ return S; } };
  const K = { spiel(def){ SPIEL.liste[def.id] = def; return def; }, ton };
  return import('./' + W.welt + '.js?v=' + (W.v || 1)).then(m => { m.default(W, K); SPIEL.bereit = true; });
}
