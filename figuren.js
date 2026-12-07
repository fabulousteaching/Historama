/* Lebendigkeit der Figuren – gemeinsam für alle Welten.

   Jede Welt bewegt ihre Figuren in den Stationen selbst (Arbeit, Gehen, Reden). Dieses Modul legt darüber, was allen
   gemeinsam ist und was eine Figur erst lebendig macht:
     - Atmen, Gewicht von einem Bein aufs andere verlagern, den Blick wandern lassen, blinzeln
     - der Mund bewegt sich, wenn eine Figur redet (face.talk); wer zuhört, schaut hin und nickt
     - bei Handgriffen (ikWorld) arbeitet der Oberkörper mit: er dreht sich zur Hand, beugt sich vor und schwingt mit
     - wer nichts in den Händen hat, macht ab und zu etwas Kleines: Stirn wischen, Hand in die Hüfte, sich strecken
     - der Besucher wird bemerkt: hinschauen, nicken oder winken, später wieder kurz herüberschauen

   So greift es ein, ohne den Stationen in die Quere zu kommen:
     vor(t, dt)   vor den Bewegungen der Welt: stellt die Haltung der Szene wieder her (ohne die Zusätze von hier)
     ik(P, i, w)  am Anfang von ikWorld: der Oberkörper bekommt seine Zusätze, bevor der Arm das Ziel sucht (die Hand trifft genau)
     nach(t, dt)  nach den Bewegungen der Welt: merkt sich die Haltung der Szene und legt die Zusätze darüber
   Eine Welt meldet jede Figur mit neu(P, { haut, kind, seed }) an. */
import * as THREE from 'three';

const TAU = Math.PI*2, ARM = 0.29, SCHULTER_Y = 0.53, KOPF_Y = 0.8;
const klemm = (x, a, b) => x < a ? a : x > b ? b : x;
const sstep = (a, b, x) => { let t = (x - a)/(b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t*t*(3 - 2*t); };
const hash = n => { const s = Math.sin(n*127.1 + 311.7)*43758.5453; return s - Math.floor(s); };
/* Weiches Rauschen zwischen -1 und 1 (immer gleich bei gleicher Zeit: so sind Prüfbilder wiederholbar) */
const rausch = x => { const i = Math.floor(x), f = x - i, u = f*f*(3 - 2*f); return (hash(i)*(1 - u) + hash(i + 1)*u)*2 - 1; };

/* Kleine Gesten: wohin die Hand geht (im Raum des Oberkörpers; sd = -1 rechte, +1 linke Hand), dazu Kopf und Rücken.
   arme: 1 = eine Hand, 2 = beide. sitz: geht auch im Sitzen. */
const GESTEN = {
  winken:   { arme:1, d:2.3, sitz:true },
  heben:    { arme:1, d:1.5, sitz:true },
  kratzen:  { arme:1, d:3.0, sitz:true },
  stirn:    { arme:1, d:2.6, sitz:true },
  kinn:     { arme:1, d:4.2, sitz:true },
  nacken:   { arme:1, d:3.2, sitz:true },
  schauen:  { arme:1, d:3.8, sitz:false },
  huefte:   { arme:1, d:7.0, sitz:false },
  hueften:  { arme:2, d:8.0, sitz:false },
  strecken: { arme:2, d:3.6, sitz:false },
  ruecken:  { arme:2, d:3.6, sitz:false },
  reiben:   { arme:2, d:3.0, sitz:true },
  reden:    { arme:1, d:1e9, sitz:true },
  reden2:   { arme:2, d:1e9, sitz:true }
};
const RUHE_STEHEN = ['kratzen', 'stirn', 'kinn', 'nacken', 'schauen', 'huefte', 'huefte', 'hueften', 'strecken', 'ruecken', 'reiben'];
const RUHE_SITZEN = ['kratzen', 'stirn', 'kinn', 'nacken', 'reiben'];

export function lebendig(W){
  W = W || {};
  const liste = [], cam = new THREE.Vector3();
  let bild = 0, ruht = false;
  const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _e = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Vector3();
  const _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _ab = new THREE.Vector3(0, -1, 0), _x = new THREE.Vector3(1, 0, 0);
  const G = { x:0, y:0, z:0, kx:0, ky:0, kz:0, rx:0 };   // Ergebnis einer Geste: Handziel, Kopf, Rücken

  /* Lider (beide Augen) und Mundöffnung: zwei kleine Netze je Figur, die meiste Zeit unsichtbar */
  const lidGeo = (() => { const a = new THREE.SphereGeometry(0.0134, 10, 8).toNonIndexed(), n = a.attributes.position.count, pos = new Float32Array(n*6), nor = new Float32Array(n*6);
    for (let k=0;k<2;k++){ const sd = k ? 1 : -1; for (let i=0;i<n;i++){ const o = (k*n + i)*3; pos[o] = a.attributes.position.getX(i) + sd*0.031; pos[o + 1] = a.attributes.position.getY(i) + 0.0125; pos[o + 2] = a.attributes.position.getZ(i)*1.02 + 0.0785;
        nor[o] = a.attributes.normal.getX(i); nor[o + 1] = a.attributes.normal.getY(i); nor[o + 2] = a.attributes.normal.getZ(i); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g; })();
  const mundGeo = new THREE.SphereGeometry(1, 10, 6), mundM = new THREE.MeshBasicMaterial({ color:0x240d0a });

  function neu(P, o){
    o = o || {};
    const n = liste.length, seed = (o.seed !== undefined ? (+o.seed || 0) : n)*1.37 + n*0.618 + 0.11;
    const arm = () => ({ q:new THREE.Quaternion(), e:0, frei:0, w:0, an:false, gq:new THREE.Quaternion(), ge:0, hp:new THREE.Vector3(), hm:new THREE.Vector3(), akt:0, neu:true });
    const s = { P, n, seed, kind:!!o.kind, aus:!!o.starr, an:false, zn:0,
      sx:0, sy:0, sz:0, hx:0, hy:0, hz:0, kz:0, kx:0, l0:0, l1:0,          // Haltung der Szene
      ox:0, oy:0, oz:0, vx:0, vy:0, vz:0, wx:NaN, wy_:NaN, wz:NaN, ikF:-1,  // Zusatz am Oberkörper (und was bei ikWorld schon aufgetragen wurde)
      ax:0, ay:0, az:0, ikW:0, im:new THREE.Matrix4(),                                             // Mitarbeit des Oberkörpers bei Handgriffen
      zi:[new THREE.Vector3(), new THREE.Vector3()], zw:[new THREE.Vector3(), new THREE.Vector3()], zm:[new THREE.Vector3(), new THREE.Vector3()], zf:[-9, -9], zo:[false, false],
      arm:[arm(), arm()],
      seite:hash(seed) < 0.5 ? -1 : 1, sv:0, tSeite:2 + hash(seed + 1)*9,
      kopfT:9, wy:0, wp:0, wzy:0, wzp:0, tWander:hash(seed + 2)*3,
      gy:0, gp:0, gvy:0, gvp:0, g:0, dreh:0, tAuf:4 + hash(seed + 3)*6, auf:0,
      st:0, tSt:0, cool:0, fern:0, tBlick:0, nick:-1, nickN:0, hallo:0, halt:false,
      geste:null, gArm:0, gT:0, gD:0, gRicht:0, tGeste:5 + hash(seed + 4)*22,
      blinz:-1, tBlinz:0.5 + hash(seed + 5)*4, red:0, sprecher:null, hoerer:null, tNah:hash(seed + 6), tNick:3 + hash(seed + 7)*4,
      schauZ:null, schauT:0, sagT:0, ruheW:0, ruheB:-9, auf2:0, hoch:0, aufB:-9, lid:null, mund:null, d:99, px:0, pz:0, geht:0, ersteBild:true };
    if (o.haut && P.head){
      s.lid = new THREE.Mesh(lidGeo, o.haut); s.lid.visible = false; s.lid.castShadow = false; s.lid.frustumCulled = false; P.head.add(s.lid);
      s.mund = new THREE.Mesh(mundGeo, mundM); s.mund.visible = false; s.mund.castShadow = false; s.mund.position.set(0, -0.0545, 0.0868); s.mund.scale.set(0.012, 0.002, 0.005); P.head.add(s.mund);
    }
    P.leb = s; liste.push(s); return s;
  }
  const zuf = s => hash(s.seed*3.1 + (s.zn++)*1.618);
  function sichtbar(P){ let o = P.root, k = 0; while (o && k++ < 6){ if (!o.visible) return false; o = o.parent; } return true; }

  /* Arm mit zwei Gliedern zu einem Ziel im Raum des Oberkörpers (wie armIK der Welten); schreibt die Schulter nach q, gibt den Ellbogen zurück */
  function armLoes(P, i, tx, ty, tz, q){
    const sd = i === 0 ? -1 : 1, S = P.arms[i].sh.position;
    _a.set(tx - S.x, ty - S.y, tz - S.z); let d = _a.length(); if (d < 1e-4){ q.identity(); return 0; }
    _a.multiplyScalar(1/d); d = klemm(d, 0.1, 2*ARM - 0.004);
    const beta = Math.PI - Math.acos(klemm(1 - d*d/(2*ARM*ARM), -1, 1));
    _b.set(0, -ARM - ARM*Math.cos(beta), ARM*Math.sin(beta)).normalize(); q.setFromUnitVectors(_b, _a);
    _e.set(0, -1, 0).applyQuaternion(q); _p.set(sd*0.6, -1, -0.2);
    _e.addScaledVector(_a, -_e.dot(_a)); _p.addScaledVector(_a, -_p.dot(_a));
    if (_e.lengthSq() > 1e-6 && _p.lengthSq() > 1e-6){ _e.normalize(); _p.normalize(); let ang = Math.acos(klemm(_e.dot(_p), -1, 1));
      _c.crossVectors(_e, _p); if (_c.dot(_a) < 0) ang = -ang; _q2.setFromAxisAngle(_a, ang); q.premultiply(_q2); }
    return -beta;
  }

  /* Hängt der Arm locker herunter und ist die Hand leer? Nur dann darf er eine Geste machen. */
  function locker(s, i){ const A = s.P.arms[i], a = s.arm[i];
    if (a.frei < 0.7) return false;
    if (A.hand.children.length > a.nH || A.el.children.length > a.nE || A.sh.children.length > a.nS) return false;
    _v.set(0, -1, 0).applyQuaternion(a.q); return _v.y < -0.86 && Math.abs(a.e) < 0.65; }

  function gesteStart(s, typ, armNr, dauer){ const def = GESTEN[typ]; if (!def) return false;
    if (def.arme === 2){ if (!locker(s, 0) || !locker(s, 1)) return false; }
    else { if (armNr === undefined || !locker(s, armNr)){ const a = hash(s.seed + s.zn) < 0.5 ? 0 : 1; armNr = locker(s, a) ? a : locker(s, 1 - a) ? 1 - a : -1; } if (armNr < 0) return false; }
    s.geste = typ; s.gArm = def.arme === 2 ? 2 : armNr; s.gT = 0; s.gD = dauer || def.d*(0.85 + zuf(s)*0.3); s.gRicht = (zuf(s) - 0.5)*1.4; return true; }

  /* Wohin die Hand bei einer Geste geht (u = Fortschritt 0..1, tt = Sekunden seit Beginn) */
  function gestePos(s, typ, i, tt, u){ const sd = i === 0 ? -1 : 1, kind = s.kind; G.kx = G.ky = G.kz = G.rx = 0;
    switch (typ){
      case 'winken': { const f = kind ? 10.5 : 8, a = kind ? 0.12 : 0.08; G.x = sd*(0.33 + Math.sin(tt*f)*a); G.y = (kind ? 0.93 : 0.84) + Math.cos(tt*f*2)*0.012; G.z = 0.17; break; }
      case 'heben': G.x = sd*0.3; G.y = 0.76; G.z = 0.2; break;
      case 'kratzen': G.x = sd*0.112; G.y = 0.895 + Math.sin(tt*10)*0.011; G.z = -0.012 + Math.cos(tt*10)*0.011; G.kz = -sd*0.1; G.kx = 0.1; break;
      case 'stirn': { const k = sstep(0.25, 0.75, u); G.x = sd*(0.12 - 0.13*k); G.y = 0.822; G.z = 0.14; G.kx = 0.12; G.kz = sd*0.06*(k - 0.5); break; }
      case 'kinn': G.x = sd*0.02; G.y = 0.705; G.z = 0.128; G.kx = 0.1; G.kz = sd*0.05; break;
      case 'nacken': G.x = sd*0.065; G.y = 0.715 + Math.sin(tt*5)*0.012; G.z = -0.11; G.kx = -0.12; G.ky = Math.sin(tt*1.3)*0.25; break;
      case 'schauen': G.x = sd*0.125; G.y = 0.825; G.z = 0.128; G.kx = -0.05; G.ky = s.gRicht*sstep(0.1, 0.4, u)*(1 - sstep(0.8, 1, u)); break;
      case 'huefte': case 'hueften': G.x = sd*0.2; G.y = 0.17; G.z = 0.015; break;
      case 'strecken': { const k = Math.sin(Math.PI*sstep(0.12, 0.88, u)); G.x = sd*(0.25 + 0.05*k); G.y = 0.98 + 0.05*k; G.z = -0.02 - 0.05*k; G.rx = -0.13*k; G.kx = -0.22*k; break; }
      case 'ruecken': { const k = Math.sin(Math.PI*sstep(0.15, 0.85, u)); G.x = sd*0.075; G.y = 0.13; G.z = -0.13; G.rx = -0.15*k; G.kx = -0.2*k; break; }
      case 'reiben': G.x = sd*0.022 + Math.sin(tt*7)*0.014; G.y = 0.2 + Math.sin(tt*7 + sd)*0.014; G.z = 0.235; G.kx = 0.12; break;
      case 'reden': case 'reden2': { const q = s.seed + sd*3; G.x = sd*(0.2 + rausch(tt*1.25 + q)*0.08); G.y = 0.2 + rausch(tt*1.6 + q*2)*0.1; G.z = 0.29 + rausch(tt*1.05 + q*3)*0.06; break; }
      default: G.x = sd*0.2; G.y = 0; G.z = 0.05;
    }
  }

  function anschalten(s){ const P = s.P, sr = P.spine.rotation, hr = P.head.rotation; s.an = true; s.ersteBild = true; if (s.fernKopf){ s.fernKopf = false; hr.x = 0; hr.y = 0; }
    s.sx = sr.x; s.sy = sr.y; s.sz = sr.z; s.hx = hr.x; s.hy = hr.y; s.hz = hr.z; s.kz = P.hips.rotation.z; s.kx = P.hips.position.x; s.l0 = P.legs[0].hip.rotation.z; s.l1 = P.legs[1].hip.rotation.z;
    s.ox = s.oy = s.oz = s.ax = s.ay = s.az = 0; s.g = 0; s.gy = hr.y; s.gp = hr.x; s.gvy = s.gvp = 0; s.wy = s.wp = 0; s.dreh = 0; s.kopfT = 9; s.ikF = -1;
    for (let i=0;i<2;i++){ const a = s.arm[i], A = P.arms[i]; a.q.copy(A.sh.quaternion); a.e = A.el.rotation.x; a.frei = 0; a.w = 0; a.an = false; a.akt = 0; a.neu = true;
      if (a.nH === undefined){ a.nH = A.hand.children.length; a.nE = A.el.children.length; a.nS = A.sh.children.length; } } }
  function abschalten(s){ s.an = false; s.geste = null; s.halt = false; if (s.lid) s.lid.visible = s.P.face && s.P.face.closed > 0.5; if (s.mund) s.mund.visible = false; }

  /* Vor den Bewegungen der Welt: Haltung der Szene wiederherstellen */
  function vor(t, dt){
    bild++; ruht = W.ruhe ? !!W.ruhe() : false;
    for (const s of liste){ if (!s.an) continue; const P = s.P;
      P.spine.rotation.set(s.sx, s.sy, s.sz); P.head.rotation.set(s.hx, s.hy, s.hz);
      P.hips.rotation.z = s.kz; P.hips.position.x = s.kx; P.legs[0].hip.rotation.z = s.l0; P.legs[1].hip.rotation.z = s.l1;
      for (let i=0;i<2;i++){ const a = s.arm[i]; if (a.an){ P.arms[i].sh.quaternion.copy(a.q); P.arms[i].el.rotation.x = a.e; } } }
  }

  /* Am Anfang von ikWorld: Zusätze am Oberkörper auftragen, bevor der Arm sein Ziel sucht */
  function ik(P, i, w){ const s = P.leb; if (!s || !s.an) return;
    if (s.ikF !== bild){ s.ikF = bild; const r = P.spine.rotation; s.vx = r.x; s.vy = r.y; s.vz = r.z;
      P.spine.updateWorldMatrix(true, false); s.im.copy(P.spine.matrixWorld).invert();   /* Ziele im Raum des Oberkörpers, so wie ihn die Szene hält */
      r.set(r.x + s.ox, r.y + s.oy, r.z + s.oz); s.wx = r.x; s.wy_ = r.y; s.wz = r.z; }
    s.zw[i].copy(w); s.zi[i].copy(w).applyMatrix4(s.im); s.zf[i] = bild; }

  /* Nach den Bewegungen der Welt */
  function nach(t, dt){
    if (W.kamera){ const k = W.kamera(); if (k) cam.copy(k.position); }
    dt = Math.min(dt || 0.016, 0.1);
    for (const s of liste){ if (s.aus) continue; const P = s.P;
      if (!s.an && ((bild + s.n) % 12)) continue;
      const m = P.root.matrixWorld.elements, px = m[12], py = m[13], pz = m[14];
      const dx = cam.x - px, dz = cam.z - pz, d = Math.hypot(dx, dz);
      if (ruht || d > (s.an ? 26 : 24) || Math.abs(cam.y - py) > 16 || !sichtbar(P)){ if (s.an) abschalten(s); continue; }
      if (!s.an) anschalten(s);
      s.d = d;
      const sr = P.spine.rotation, hr = P.head.rotation, face = P.face || {};
      /* --- Haltung der Szene merken --- */
      const ikJetzt = s.zf[0] === bild || s.zf[1] === bild;
      /* Je Achse einzeln: Hat die Szene den Wert nach ikWorld nicht mehr angefasst, steckt unser Zusatz noch darin – dann gilt der Wert von vorher.
         (Setzt eine Szene nach dem Handgriff nur eine Achse neu, dürfen sich die Zusätze der anderen Achsen nie in ihre Haltung aufaddieren.) */
      const ikBild = s.ikF === bild, fX = ikBild && sr.x === s.wx, fY = ikBild && sr.y === s.wy_, fZ = ikBild && sr.z === s.wz;
      const ikFest = fX && fY && fZ;   // die Zusätze stecken schon im Oberkörper, die Hände sitzen genau
      s.sx = fX ? s.vx : sr.x; s.sy = fY ? s.vy : sr.y; s.sz = fZ ? s.vz : sr.z;
      s.kopfT = (hr.x !== s.hx || hr.y !== s.hy) && !s.ersteBild ? 0 : s.kopfT + dt; s.hx = hr.x; s.hy = hr.y; s.hz = hr.z;
      s.kz = P.hips.rotation.z; s.kx = P.hips.position.x; s.l0 = P.legs[0].hip.rotation.z; s.l1 = P.legs[1].hip.rotation.z;
      for (let i=0;i<2;i++){ const a = s.arm[i], A = P.arms[i];
        if (!a.q.equals(A.sh.quaternion) || a.e !== A.el.rotation.x){ a.frei = 0; a.q.copy(A.sh.quaternion); a.e = A.el.rotation.x; } else a.frei += dt;
        /* Wo ist die Hand (im Raum des Oberkörpers), und wie sehr ist sie in Bewegung? */
        _v.set(0, -ARM - ARM*Math.cos(a.e), -ARM*Math.sin(a.e)).applyQuaternion(a.q).add(A.sh.position);
        if (a.neu){ a.neu = false; a.hp.copy(_v); a.hm.copy(_v); }
        const tempo = _v.distanceTo(a.hp)/dt; a.hp.copy(_v); a.hm.lerp(_v, 1 - Math.exp(-dt/1.2));
        a.akt += (Math.min(1, tempo/0.3) - a.akt)*Math.min(1, dt*(tempo > 0.3*a.akt ? 5 : 0.7)); }
      s.ikW += ((ikJetzt ? 1 : 0) - s.ikW)*Math.min(1, dt*(ikJetzt ? 12 : 1.5));
      /* --- Wie steht die Figur da? --- */
      const sc = P.root.scale.x || 1, schritt = s.ersteBild ? 0 : Math.hypot(px - s.px, pz - s.pz)/dt; s.px = px; s.pz = pz;
      s.geht += ((schritt > 0.12 ? 1 : 0) - s.geht)*Math.min(1, dt*6);
      const liegt = Math.abs(m[5]) < 0.6*Math.hypot(m[4], m[5], m[6]), sitzt = P.hips.position.y < 0.74, schlaeft = liegt || face.closed > 0.5;
      const ruhig = (1 - s.geht)*(1 - s.ikW), ph = s.seed*7.3, nahK = 1 - sstep(14, 22, d);
      /* --- Atmen, Gewicht verlagern, kleine Unruhe --- */
      const atem = Math.sin(t*(s.kind ? 2.3 : 1.75) + ph);
      let ox = atem*0.007, oy = 0, oz = 0, kz = 0, kx = 0, kopfX = -atem*0.004, kopfZ = 0;
      if (!schlaeft){
        if (!sitzt){ s.tSeite -= dt; if (s.tSeite <= 0){ s.seite = -s.seite; s.tSeite = 5 + zuf(s)*11; }
          s.sv += (s.seite - s.sv)*Math.min(1, dt*1.3);
          const a = (s.sv*0.032 + rausch(t*0.21 + ph)*0.008)*ruhig*nahK; kz = a; kx = s.sv*0.017*ruhig*nahK; oz -= a*0.85; kopfZ -= a*0.15;
          oy += rausch(t*0.17 + ph*1.3)*0.03*(1 - s.geht)*nahK; ox += rausch(t*0.13 + ph*2.1)*0.012*(1 - s.geht)*nahK; }
        else { oz += rausch(t*0.19 + ph)*0.014*nahK; oy += rausch(t*0.15 + ph*1.7)*0.025*nahK; ox += rausch(t*0.12 + ph*2.3)*0.012*nahK; }
      }
      /* --- Oberkörper arbeitet bei Handgriffen mit --- */
      { let pit = 0, yaw = 0, rol = 0, n = 0;
        for (let i=0;i<2;i++){ if (s.zf[i] !== bild){ s.zo[i] = false; continue; } const T = s.zi[i], M = s.zm[i], sd = i ? 1 : -1, S = P.arms[i].sh.position;
          if (!s.zo[i]){ M.copy(T); s.zo[i] = true; } else M.lerp(T, 1 - Math.exp(-dt/1.3));
          const ex = T.x - S.x, ey = T.y - S.y, ez = T.z, dd = Math.hypot(ex, ey, ez) || 1, need = klemm(dd - 0.5, 0, 0.16)*(1 - sstep(0.75, 1.0, dd));   // fast ausgestreckt: Schulter kommt dem Ziel entgegen (nicht beim Zeigen in die Ferne)
          pit += need*(ez/dd)/SCHULTER_Y + need*Math.max(0, -ey/dd)*0.7; rol -= need*(ex/dd)/SCHULTER_Y*0.7;
          yaw += Math.atan2(ex, Math.max(0.14, ez))*0.2*(1 - sstep(0.8, 1.05, dd));
          pit += klemm((T.z - M.z)*0.55 - (T.y - M.y)*0.32, -0.11, 0.14); yaw += klemm((T.x - M.x)*0.7, -0.13, 0.13); n++; }
        if (n > 1) yaw *= 0.5;
        if (!n && s.geht < 0.3) for (let i=0;i<2;i++){ const a = s.arm[i]; if (a.akt < 0.15 || a.w > 0.01) continue;   /* Arme, die die Szene direkt bewegt: der Oberkörper geht sachte mit */
          pit += klemm((a.hp.z - a.hm.z)*0.4 - (a.hp.y - a.hm.y)*0.28, -0.05, 0.06)*a.akt; yaw += klemm((a.hp.x - a.hm.x)*0.5, -0.06, 0.06)*a.akt; }
        pit = klemm(pit, -0.12, 0.3); yaw = klemm(yaw, -0.32, 0.32); rol = klemm(rol, -0.16, 0.16);
        const k = 1 - Math.exp(-dt*8); s.ax += (pit - s.ax)*k; s.ay += (yaw - s.ay)*k; s.az += (rol - s.az)*k; }
      /* --- Den Besucher bemerken --- */
      const fx = m[8], fz = m[10], vorn = (dx*fx + dz*fz)/((Math.hypot(fx, fz) || 1)*(d || 1)), Rn = s.kind ? 6.5 : 5.5;
      s.cool -= dt;
      if (schlaeft) s.st = 0;
      else if (s.st === 0){ if (d < Rn && (vorn > -0.3 || d < 2.4) && s.cool <= 0){ s.st = 1; s.tSt = 0.2 + zuf(s)*0.55; } }
      else if (s.st === 1){ s.tSt -= dt; if (s.tSt <= 0){ s.st = 2; s.tSt = 2.3 + zuf(s)*1.3; s.hallo = 0.55;
          const seiteArm = (dx*fz - dz*fx) > 0 ? 1 : 0, wink = zuf(s) < (s.kind ? 0.85 : 0.42);   // der Arm auf der Seite des Besuchers
          if (!(s.geht < 0.3 && s.ikW < 0.3 && wink && gesteStart(s, 'winken', locker(s, seiteArm) ? seiteArm : undefined)) && !(s.geht < 0.3 && s.ikW < 0.3 && zuf(s) < 0.25 && gesteStart(s, 'heben', locker(s, seiteArm) ? seiteArm : undefined))){ s.nick = 0; s.nickN = s.kind || zuf(s) < 0.35 ? 2 : 1; } } }
      else if (s.st === 2){ s.tSt -= dt; if (s.tSt <= 0){ s.st = 3; s.tBlick = 5 + zuf(s)*6; s.fern = 0; } }
      else if (s.st === 3){ if (d > Rn + 2.5){ s.fern += dt; if (s.fern > 4){ s.st = 0; s.cool = 18; } } else { s.fern = 0; s.tBlick -= dt; if (s.tBlick <= 0){ s.st = 4; s.tSt = 0.9 + zuf(s)*1.1; } } }
      else if (s.st === 4){ s.tSt -= dt; if (s.tSt <= 0){ s.st = 3; s.tBlick = 6 + zuf(s)*9; } }
      const zumBesucher = s.st === 2 || s.st === 4;
      s.halt = (s.st === 2 && d < 3.4 && vorn > 0.1) || (d < 1.25 && vorn > 0.2);
      /* --- Wer redet in der Nähe? --- */
      const talk = Math.max(+face.talk || 0, s.sagT > 0 ? 1 : 0); s.sagT -= dt; s.red += ((talk > 0.2 ? 1 : 0) - s.red)*Math.min(1, dt*(talk > 0.2 ? 8 : 1.2));
      s.tNah -= dt; if (s.tNah <= 0){ s.tNah = 0.6 + hash(s.seed + bild)*0.4; s.sprecher = null; s.hoerer = null; let bs = 3.3, bh = 3.3;
        for (const o of liste){ if (o === s || !o.an) continue; const e = Math.hypot(o.px - px, o.pz - pz); if (e < bs && o.red > 0.5){ bs = e; s.sprecher = o; } if (e < bh){ bh = e; s.hoerer = o; } } }
      s.schauT -= dt;
      /* --- Wohin geht der Blick? --- */
      const kopfFrei = s.kopfT > 0.5; let gZiel = 0, zielDa = false, lokal = false;
      const ruheS = s.ruheB >= bild - 1 ? s.ruheW : 0;   /* die Szene meldet über den Arbeitstakt, dass die Figur gerade pausiert */
      if (zumBesucher){ _z.set(cam.x, cam.y - 0.06, cam.z); gZiel = s.st === 2 ? 0.92 : 0.8; zielDa = true; }
      else if (ruheS > 0.25 && d < 7.5 && vorn > -0.25 && !schlaeft && rausch(t*0.13 + ph*3.1) > -0.25){ _z.set(cam.x, cam.y - 0.06, cam.z); gZiel = 0.8*ruheS; zielDa = true; }   /* in der Pause: zum Besucher hinüberschauen */
      else if (s.schauT > 0 && s.schauZ){ s.tAuf -= dt; if (s.tAuf <= 0){ s.auf = 1.0 + zuf(s)*1.2; s.tAuf = s.auf + 6 + zuf(s)*9; } s.auf -= dt;
        s.aufB = bild; _z.copy(s.schauZ); gZiel = s.auf > 0 ? 0 : 0.9*(1 - ruheS); zielDa = true; }
      else if (s.sprecher && s.red < 0.5 && !schlaeft && rausch(t*0.31 + ph) > -0.45){ const o = s.sprecher, om = o.P.root.matrixWorld.elements; _z.set(om[12], om[13] + (o.P.hips.position.y + KOPF_Y)*(o.P.root.scale.x || 1), om[14]); gZiel = kopfFrei ? 0.75 : 0.4; zielDa = true;
        s.tNick -= dt; if (s.tNick <= 0){ s.tNick = 3.5 + zuf(s)*5; if (s.nick < 0){ s.nick = 0; s.nickN = 1; } } }
      else if (s.red > 0.5 && s.hoerer && kopfFrei && rausch(t*0.37 + ph*1.9) > -0.05){ const o = s.hoerer, om = o.P.root.matrixWorld.elements; _z.set(om[12], om[13] + (o.P.hips.position.y + KOPF_Y)*(o.P.root.scale.x || 1), om[14]); gZiel = 0.6; zielDa = true; }
      else if (ikJetzt && kopfFrei && !schlaeft){ s.tAuf -= dt; if (s.tAuf <= 0){ s.auf = 1.1 + zuf(s)*1.3; s.tAuf = s.auf + 5 + zuf(s)*8; } s.auf -= dt;
        s.aufB = bild; _z.copy(s.zw[s.zf[0] === bild ? 0 : 1]); if (s.zf[0] === bild && s.zf[1] === bild) _z.lerp(s.zw[1], 0.5); gZiel = s.auf > 0 ? 0 : (0.25 + 0.6*sstep(0.1, 0.4, Math.max(s.arm[0].akt, s.arm[1].akt)))*(1 - ruheS); zielDa = true; }
      else if (kopfFrei && !schlaeft && s.geht < 0.3 && talk < 0.3 && Math.max(s.arm[0].akt, s.arm[1].akt) > 0.4){ const a = s.arm[0].akt >= s.arm[1].akt ? s.arm[0] : s.arm[1];   /* die Hände arbeiten: hinschauen */
        s.tAuf -= dt; if (s.tAuf <= 0){ s.auf = 1.1 + zuf(s)*1.3; s.tAuf = s.auf + 5 + zuf(s)*8; } s.auf -= dt;
        s.aufB = bild; _z.copy(a.hm); _z.y -= 0.04; gZiel = s.auf > 0 ? 0 : 0.7*(1 - ruheS); zielDa = true; lokal = true; }
      s.g += (gZiel - s.g)*Math.min(1, dt*(gZiel > s.g ? 6 : 3.5));
      /* Blick wandert (stärker, wenn die Szene den Kopf nicht selbst führt) */
      if (!schlaeft && nahK > 0){ s.tWander -= dt; if (s.tWander <= 0){ s.tWander = 1.6 + zuf(s)*3.6; const A = (kopfFrei ? 1 : 0.22)*(ikJetzt ? 0.35 : 1); s.wzy = (zuf(s) - 0.5)*(sitzt ? 0.7 : 0.95)*A; s.wzp = (zuf(s) - 0.5)*0.2*A; }
        const k = Math.min(1, dt*4.5); s.wy += (s.wzy - s.wy)*k; s.wp += (s.wzp - s.wp)*k; } else { s.wy *= 0.9; s.wp *= 0.9; }
      /* Körper dreht sich dem Besucher etwas zu */
      { let dz_ = 0; if (zumBesucher && s.geht < 0.3 && !schlaeft){ const a = Math.atan2(dx*fz - dz*fx, dx*fx + dz*fz); dz_ = klemm(a*0.4, -0.36, 0.36)*(1 - s.ikW*0.7); } s.dreh += (dz_ - s.dreh)*Math.min(1, dt*2.6); }
      /* --- Kleine Gesten --- */
      if (s.geste){ s.gT += dt; const def = GESTEN[s.geste], redet = s.geste === 'reden' || s.geste === 'reden2';
        if (redet){ if (s.red < 0.5 && s.gD > 1e8) s.gD = s.gT + 0.5; }
        if (s.gT >= s.gD || s.geht > 0.5 || (s.ikW > 0.5 && !redet)) s.geste = null;
        else for (let i=0;i<2;i++){ if (s.gArm !== 2 && s.gArm !== i) continue; if (s.arm[i].frei < 0.05 && s.gT > 0.2){ s.geste = null; break; } }
        void def; }
      else if (!schlaeft && s.geht < 0.1 && s.ikW < 0.05){
        if (s.red > 0.6 && d < 16){ if (zuf(s) < 0.02) gesteStart(s, zuf(s) < 0.3 ? 'reden2' : 'reden'); }
        else { s.tGeste -= dt*nahK; if (s.tGeste <= 0){ s.tGeste = (s.kind ? 9 : 14) + zuf(s)*24; if (d < 16 && !zumBesucher){ const L = sitzt ? RUHE_SITZEN : RUHE_STEHEN; gesteStart(s, L[Math.floor(zuf(s)*L.length) % L.length]); } } } }
      let gKx = 0, gKy = 0, gKz = 0, gRx = 0;
      for (let i=0;i<2;i++){ const a = s.arm[i], A = P.arms[i], dran = s.geste && (s.gArm === 2 || s.gArm === i);
        let wZiel = 0;
        if (dran){ const u = s.gD > 1e8 ? 0.5 : s.gT/s.gD; wZiel = s.gD > 1e8 ? sstep(0, 0.5, s.gT) : Math.min(sstep(0, 0.45, s.gT), sstep(0, 0.5, s.gD - s.gT));
          gestePos(s, s.geste, i, s.gT, u); a.ge = armLoes(P, i, G.x, G.y, G.z, a.gq); gKx = G.kx; gKy = G.ky; gKz = G.kz; gRx = G.rx; a.w = wZiel; }
        else a.w = Math.max(0, a.w - dt*2.4);
        const pend = ruhig > 0.5 && !sitzt && !schlaeft && a.frei > 0.7 && d < 12;
        if (a.w > 0.001 || pend){ a.an = true; _q.copy(a.q);
          if (a.w > 0.001){ _q.slerp(a.gq, a.w); A.el.rotation.x = a.e + (a.ge - a.e)*a.w; }
          if (pend && a.w < 0.5){ _q2.setFromAxisAngle(_x, (rausch(t*0.4 + ph + i*5)*0.035 + atem*0.006 - s.sv*(i ? 1 : -1)*0.02)*(1 - a.w*2)); _q.multiply(_q2); }
          A.sh.quaternion.copy(_q); }
        else a.an = false; }
      const gW = Math.max(s.arm[0].w, s.arm[1].w);
      /* --- Auftragen: Oberkörper, Becken, Beine --- */
      s.auf2 += ((ruheS > 0.02 ? ruheS : 0) - s.auf2)*Math.min(1, dt*3);   /* in der Pause richtet sich die Figur etwas auf */
      s.ox = ox + s.ax + gRx*gW - klemm(s.sx, 0, 1.2)*0.3*s.auf2; s.oy = oy + s.ay + s.dreh; s.oz = oz + s.az;
      if (!ikFest) sr.set(s.sx + s.ox, s.sy + s.oy, s.sz + s.oz);
      P.hips.rotation.z = s.kz + kz; P.hips.position.x = s.kx + kx;
      if (kz || kx){ const b = -kz - kx/0.865; P.legs[0].hip.rotation.z = s.l0 + b; P.legs[1].hip.rotation.z = s.l1 + b; }
      /* --- Kopf --- */
      let nick = 0; if (s.nick >= 0){ s.nick += dt; const D = 0.46, u = s.nick/D; if (u >= s.nickN){ s.nick = -1; } else nick = Math.sin(Math.PI*(u % 1))**2*0.2; }
      /* Schaut die Figur auf (kurzer Blick von der Arbeit weg, Pause), hebt sich der Kopf aus der Haltung, die ihm die Szene gibt */
      s.hoch += (((s.aufB === bild && s.auf > 0) || ruheS > 0.4 ? 1 : 0) - s.hoch)*Math.min(1, dt*4.5);
      const hb = 1 - 0.85*s.hoch; let hy = s.hy*hb + s.wy*(1 - s.g) + gKy*gW, hx = s.hx*hb + s.wp*(1 - s.g) + kopfX + gKx*gW;
      if (zielDa && s.g > 0.002){ if (!lokal){ P.spine.updateWorldMatrix(true, false); P.spine.worldToLocal(_z); } _z.y -= KOPF_Y;
        const yaw = klemm(Math.atan2(_z.x, _z.z), -1.15, 1.15), pit = klemm(Math.atan2(-_z.y, Math.hypot(_z.x, _z.z)), -0.6, 0.8);
        s.gvy += ((yaw - s.gy)*70 - s.gvy*15)*dt; s.gvp += ((pit - s.gp)*70 - s.gvp*15)*dt; s.gy += s.gvy*dt; s.gp += s.gvp*dt;
        hy += (s.gy - hy)*s.g; hx += (s.gp - hx)*s.g; }
      else if (s.g > 0.002){ hy += (s.gy - hy)*s.g; hx += (s.gp - hx)*s.g; }
      else { s.gy = hy; s.gp = hx; s.gvy = s.gvp = 0; }
      hr.set(hx + nick, hy, s.hz + kopfZ + gKz*gW);
      /* --- Gesicht: blinzeln, Mund --- */
      if (s.lid){ let zu = face.closed > 0.5;
        if (!zu && d < 10){ s.tBlinz -= dt; if (s.tBlinz <= 0){ s.blinz = 0.13; s.tBlinz = zuf(s) < 0.18 ? 0.3 : 2.2 + zuf(s)*4.2; } if (s.blinz > 0){ s.blinz -= dt; zu = true; } }
        s.lid.visible = zu; }
      if (s.mund){ s.hallo -= dt; let auf = Math.max(+face.open || 0, s.hallo > 0 ? Math.sin(Math.PI*klemm(s.hallo/0.55, 0, 1))*0.8 : 0);
        if (talk > 0.02){ const silbe = Math.abs(Math.sin(t*(8.5 + (s.n % 4)*0.7) + ph))*(0.55 + 0.45*Math.sin(t*2.7 + ph*2)); auf = Math.max(auf, klemm(talk, 0, 1)*(0.2 + 0.8*silbe)); }
        const zeig = auf > 0.04 && d < 11 && !schlaeft; s.mund.visible = zeig; if (zeig) s.mund.scale.set(0.0115 + auf*0.002, 0.0016 + auf*0.0078, 0.005); }
      s.ersteBild = false;
    }
  }

  /* Arbeitstakt statt gleichförmiger Sinusschleifen: ein paar Züge oder Schläge, jeder etwas anders lang und kräftig, dann eine kurze Pause.
     Kommt der Besucher, wird der Zug zu Ende geführt und die Arbeit ruht, solange die Figur grüsst.
       const tk = LEB.takt({ d:1.1, form:'zug' | 'schlag' | 'kreis', zahl:[4, 7], pause:[1.2, 2.6], hin:0.45, seed:3 });
       tk.bei(t, P)  ->  tk.k      zug: 0 → 1 (Arbeitszug) → 0 (zurück)   schlag: 0 unten, 1 ausgeholt   kreis: Umdrehungen (läuft weiter, steht in der Pause)
                         tk.ruhe   0 … 1: wie sehr die Figur gerade pausiert (aufrichten, Hände ruhen lassen)
                         tk.treff  einmal wahr, wenn der Schlag sitzt bzw. der Zug am Ende ist      tk.nr  Zahl der bisherigen Züge      tk.kraft  Stärke dieses Zugs */
  function takt(o){ o = o || {};
    const d = o.d || 1, zahl = o.zahl || [4, 7], pause = o.pause || [1.2, 2.6], seed = (o.seed || 0)*7.31 + 0.37, form = o.form || 'zug', hin = o.hin || 0.45, streu = o.streu === undefined ? 0.14 : o.streu;
    const T = { k:0, ruhe:0, nr:0, kraft:1, treff:false, u:0, phase:0, arbeitet:true, hin };
    let t0 = 0, dj = d, rest = 0, inPause = false, pD = 0, last = -1e9, zn = 0, u0 = 0, k0 = 0, erster = true;
    const zf = () => hash(seed + (zn++)*1.618);
    const zugNeu = t => { t0 = t; dj = d*(1 - streu + 2*streu*zf()); T.kraft = 0.86 + 0.24*zf(); };
    const phraseNeu = t => { rest = Math.round(zahl[0] + (zahl[1] - zahl[0])*zf()); inPause = false; erster = true; zugNeu(t); };
    T.bei = (t, P) => {
      if (t < last || t - last > 4){ zn = Math.floor(Math.abs(t)*3) % 97; phraseNeu(t); t0 = t - dj*zf(); rest = Math.max(1, Math.round(rest*zf())); T.nr = 0; u0 = 0; }
      const L = P && P.leb, gruss = !!(L && L.an && L.st === 2 && !o.stur); T.treff = false;
      let n = 0;
      while (n++ < 8){
        if (inPause){ if (t < t0 + pD) break; if (gruss){ pD = t - t0 + 0.4; break; } phraseNeu(t0 + pD); continue; }
        if (t < t0 + dj) break;
        T.nr++; u0++; rest--; if (form !== 'schlag') T.treff = false;
        if (rest <= 0 || gruss){ inPause = true; t0 += dj; pD = gruss ? 2.2 : pause[0] + (pause[1] - pause[0])*zf(); }
        else { erster = false; zugNeu(t0 + dj); } }
      last = t;
      if (inPause){ const s = t - t0; T.ruhe = sstep(0, 0.45, s)*sstep(0, 0.5, pD - s); T.phase = 0; T.arbeitet = false; if (L){ L.ruheW = T.ruhe; L.ruheB = bild; }
        T.k = form === 'kreis' ? u0 : form === 'schlag' ? k0*(1 - sstep(0, 0.5, s)) : 0; T.u = u0; return T; }
      const p = (t - t0)/dj; T.phase = p; T.ruhe = 0; T.arbeitet = true;
      if (form === 'schlag'){ /* ausholen (langsam), kurz halten, zuschlagen (schnell), liegen lassen */
        const A = 0.5, H = 0.58, Z = 0.72; let k;
        if (p < A) k = sstep(0, 1, p/A); else if (p < H) k = 1; else if (p < Z){ const q = (p - H)/(Z - H); k = 1 - q*q; } else { const q = (p - Z)/(1 - Z); k = 0.07*Math.sin(Math.PI*Math.min(1, q*2.2))*(1 - q); }
        if (p >= Z && T.pz < Z) T.treff = true; T.pz = p; T.k = k*T.kraft; k0 = T.k; T.u = u0 + p; }
      else if (form === 'kreis'){ /* gleichmässig drehen, am Anfang und Ende der Folge weich anlaufen und auslaufen */
        const q = 1 - p, f = erster && rest <= 1 ? sstep(0, 1, p) : erster ? 2*p*p - p*p*p : rest <= 1 ? 1 - (2*q*q - q*q*q) : p; T.k = u0 + f; T.u = u0 + f; }
      else { const k = p < hin ? sstep(0, 1, p/hin) : 1 - sstep(0, 1, (p - hin)/(1 - hin)); if (p >= hin && T.pz < hin) T.treff = true; T.pz = p; T.k = k*T.kraft; T.u = u0 + p; }
      return T; };
    /* auch(P): eine weitere Figur am selben Takt (zu zweit sägen, tragen …) – auch sie richtet sich in der Pause auf */
    T.auch = P => { const L = P && P.leb; if (L && inPause){ L.ruheW = T.ruhe; L.ruheB = bild; } return T; };
    T.pz = 1; return T; }

  /* Für die Stationen: eine Figur gezielt etwas tun lassen */
  const L = { neu, vor, ik, nach, liste, takt,
    gruesst(P){ const s = P.leb; return !!(s && s.an && s.st === 2); },
    geste(P, typ, armNr, dauer){ const s = P.leb; return !!(s && s.an && gesteStart(s, typ, armNr, dauer)); },
    /* schau(P, ziel): die Figur schaut auf diesen Punkt (Welt). In jedem Bild aufrufen, solange es gilt – Aufschauen, Pausen und der Blick zum Besucher kommen von selbst dazu. */
    schau(P, ziel, sek){ const s = P.leb; if (!s || s.aus) return false; if (!ziel){ s.schauT = 0; return true; } (s.schauZ || (s.schauZ = new THREE.Vector3())).copy(ziel); s.schauT = sek || 0.35;
      if (!s.an && !s.aus){ /* weit weg vom Besucher: der Kopf folgt dem Ziel auf einfache Art */
        P.spine.updateWorldMatrix(true, false); _z.copy(ziel); P.spine.worldToLocal(_z); _z.y -= KOPF_Y; const hr = P.head.rotation;
        hr.y += (klemm(Math.atan2(_z.x, _z.z), -1.1, 1.1) - hr.y)*0.1; hr.x += (klemm(Math.atan2(-_z.y, Math.hypot(_z.x, _z.z)), -0.6, 0.85) - hr.x)*0.1; s.fernKopf = true; } return true; },
    sag(P, sek){ const s = P.leb; if (s) s.sagT = sek || 1.5; },
    nick(P, n){ const s = P.leb; if (s && s.nick < 0){ s.nick = 0; s.nickN = n || 1; } },
    starr(P, ja){ const s = P.leb; if (!s) return; s.aus = ja !== false; if (s.aus && s.an){ vorEine(s); abschalten(s); } },
    haelt(P){ const s = P.leb; return !!(s && s.an && s.halt); },
    rausch, hash, sstep };
  function vorEine(s){ const P = s.P; P.spine.rotation.set(s.sx, s.sy, s.sz); P.head.rotation.set(s.hx, s.hy, s.hz); P.hips.rotation.z = s.kz; P.hips.position.x = s.kx; P.legs[0].hip.rotation.z = s.l0; P.legs[1].hip.rotation.z = s.l1;
    for (let i=0;i<2;i++){ const a = s.arm[i]; if (a.an){ P.arms[i].sh.quaternion.copy(a.q); P.arms[i].el.rotation.x = a.e; a.an = false; } } }
  return L;
}
