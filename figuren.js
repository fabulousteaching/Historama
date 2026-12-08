/* Lebendigkeit der Figuren – gemeinsam für alle Welten.

   Jede Welt bewegt ihre Figuren in den Stationen selbst (Arbeit, Gehen, Reden). Dieses Modul legt darüber, was allen
   gemeinsam ist und was eine Figur erst lebendig macht:
     - Atmen, Gewicht von einem Bein aufs andere verlagern, den Blick wandern lassen, blinzeln
     - das Gesicht ist aufgemalt und lebt: Lider, Blick der Augen, Brauen, Lächeln; der Mund bewegt sich, wenn eine Figur redet (face.talk)
     - wer zuhört, schaut hin und nickt
     - bei Handgriffen (ikWorld) arbeitet der Oberkörper mit: er dreht sich zur Hand, beugt sich vor und schwingt mit
     - wer nichts in den Händen hat, macht ab und zu etwas Kleines: Stirn wischen, Hand in die Hüfte, sich strecken
     - der Besucher wird bemerkt: hinschauen, nicken oder winken, später wieder kurz herüberschauen

   So greift es ein, ohne den Stationen in die Quere zu kommen:
     vor(t, dt)   vor den Bewegungen der Welt: stellt die Haltung der Szene wieder her (ohne die Zusätze von hier)
     ik(P, i, w)  am Anfang von ikWorld: der Oberkörper bekommt seine Zusätze, bevor der Arm das Ziel sucht (die Hand trifft genau)
     nach(t, dt)  nach den Bewegungen der Welt: merkt sich die Haltung der Szene und legt die Zusätze darüber
   Eine Welt meldet jede Figur mit neu(P, { kind, seed, wer, frau }) an (wer: die Angaben zur Figur – daraus entsteht ihr Gesicht). */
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

/* ===================== AUFGEMALTE GESICHTER =====================
   Nichts steht aus dem Kopf heraus: Augen, Brauen, Nase, Mund und Wangen sind auf den glatten Kopf gemalt.
   Eine hauchdünne Fläche liegt auf der Vorderseite des Kopfes; ein kleines Malprogramm zeichnet darauf das Gesicht –
   scharf in jeder Entfernung und beweglich: Lider, Blick, Brauen und Mund folgen den Werten, die nach() in jedem Bild setzt.
   Jede Figur bekommt ihr eigenes Gesicht, passend zu Haut, Haar, Alter und Bart. Frauen, Männer und Kinder sind klar zu unterscheiden:
     Frauen  – grosse, runde Augen mit Wimpern und dunklem Lidstrich, feine geschwungene Brauen, volle farbige Lippen, rote Wangen, kleine Nase
     Männer  – schmalere Augen ohne Wimpern, kräftige tief sitzende Brauen, schmale hautfarbene Lippen, grössere Nase, oft Bartstoppeln, Kinnfalte, Schnauz oder Bart
     Kinder  – sehr grosse Augen, Stupsnase, kleiner Mund, rote Wangen, oft Sommersprossen
   Dazu wechseln von Figur zu Figur: Augenform, -grösse, -abstand, -neigung und -farbe, Form der Brauen, sechs Nasen, Mundbreite und Lippen,
   vier Schnauzformen, Sommersprossen, Muttermal, Narbe, Falten, Lidschatten und die Grundstimmung (freundlich, ernst, müde, besorgt).
   Masse im Gesicht in Zentimetern (x nach links der Figur, y nach oben, Nullpunkt in der Kopfmitte). */
const GES_KOPF = `
uniform vec4 gAuge;    /* x Lid zu (0…1), y Blick seitlich, z Blick hoch/runter, w Unterlid hebt sich (Lächeln) */
uniform vec4 gMund;    /* x offen (0…1), y Lächeln (-1…1), z rund (0…1), w Zähne zeigen */
uniform vec4 gBraue;   /* x heben (cm), y Neigung (+ streng: innen tiefer, - besorgt) */
uniform vec4 gForm;    /* x Augengrösse, y Augenabstand, z Augenneigung, w Wimpern */
uniform vec4 gForm2;   /* x Brauendicke, y Brauenbogen, z Lippenfülle, w halbe Mundbreite */
uniform vec4 gForm3;   /* x Falten, y Sommersprossen, z Wangenrot, w Bart (0 keiner, 1 Schnauz, 2 Vollbart) */
uniform vec4 gForm4;   /* x Augenhöhe, y Mundhöhe, z Stein (Statue: nur Linien), w Zufallswert */
uniform vec4 gForm5;   /* x Augenöffnung (schmal … rund), y Nasenform (0…5), z Nasengrösse, w Abstand der Brauen über dem Auge */
uniform vec4 gForm6;   /* x Bartstoppeln, y Lidschatten, z Lücke zwischen den Schneidezähnen, w Schwung der Oberlippe */
uniform vec4 gForm7;   /* x Schnauzform (0…3), y Grösse der Iris, z Narbe (0 keine, ±1 Braue, ±2 Wange), w Kinnfalte */
uniform vec4 gForm8;   /* x höchster Punkt der Braue, y wie stark die Braue aussen dünner wird, z und w Muttermal (Ort, 0 = keins) */
uniform vec4 gForm9;   /* x wo das Oberlid am höchsten ist (innen … aussen), y Länge der Brauen, z schiefer Mund, w Linie unter dem Wangenknochen */
uniform vec3 gIris; uniform vec3 gHaar; uniform vec3 gBart; uniform vec3 gLippe; uniform vec3 gLinie; uniform vec3 gSchatten; uniform vec3 gRot;
varying vec2 vGes;
float gFl(float d, float aa){ return clamp(0.5 - d/(2.0*aa), 0.0, 1.0); }
float gLn(float d, float th, float aa){ return clamp((min(d + aa, th) - max(d - aa, -th))/(2.0*aa), 0.0, 1.0); }
float gSeg(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 pa = p - a; vec2 ba = b - a; float h = clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0); return length(pa - ba*h) - mix(r0, r1, h); }
float gBog(vec2 n, vec2 r){ return abs(length(n/r) - 1.0)*min(r.x, r.y); }
float gZuf(vec2 c){ return fract(sin(dot(c, vec2(127.1, 311.7)))*43758.5453); }
void gAuf(inout vec3 f, inout float dk, vec3 c, float a){ a = clamp(a, 0.0, 1.0); f = f*(1.0 - a) + c*a; dk = dk*(1.0 - a) + a; }
vec4 gesicht(vec2 p){
  float aa = clamp((fwidth(p.x) + fwidth(p.y))*0.6, 0.004, 1.5);
  vec3 f = vec3(0.0); float dk = 0.0;
  float s = p.x < 0.0 ? -1.0 : 1.0; float ax = abs(p.x);
  float G = gForm.x; float ex = gForm.y; float ey = gForm4.x; float my = gForm4.y; float stein = gForm4.z; float bunt = 1.0 - stein;
  float lae = gMund.y; float lp = max(lae, 0.0); float Ro = gForm5.x;
  /* Wangenrot */
  { vec2 c = vec2(ax - 4.3, p.y - my - 2.6 - 0.3*lp)*vec2(1.0, 1.2);
    gAuf(f, dk, gRot, gForm3.z*bunt*(0.34 + 0.16*lp)*(1.0 - smoothstep(0.2, 1.9, length(c)))); }
  /* Bartstoppeln: ein Schatten aus feinen Punkten um Mund und Kinn */
  if (gForm6.x > 0.01 && stein < 0.5){
    float zone = (1.0 - smoothstep(0.6, 1.0, length(vec2(p.x/4.8, (p.y - (my - 0.9))/3.3))))*(1.0 - smoothstep(my + 0.8, my + 2.1, p.y));
    float k = mix(0.5, gZuf(floor(p*13.0)), clamp(0.07/aa, 0.0, 1.0));
    gAuf(f, dk, mix(gSchatten, gBart, 0.4), gForm6.x*zone*(0.14 + 0.36*k)); }
  /* Sommersprossen */
  if (gForm3.y > 0.01){ vec2 z = p*3.4 + gForm4.w; vec2 zi = floor(z); vec2 zf = fract(z) - 0.5; float h1 = gZuf(zi); float h2 = gZuf(zi + 17.0); float h3 = gZuf(zi + 41.0);
    float zone = max(1.0 - smoothstep(0.6, 2.1, length(vec2(ax - 3.2, (p.y - my - 3.4)*1.5))), 1.0 - smoothstep(0.3, 1.2, length(vec2(p.x*0.9, (p.y - my - 4.2)*1.3))));
    gAuf(f, dk, gSchatten, gForm3.y*bunt*zone*step(0.35, h3)*0.5*gFl(length(zf - (vec2(h1, h2) - 0.5)*0.6) - (0.10 + 0.09*h3), aa*3.4 + 0.03)); }
  /* Falten: Krähenfüsse, Falte von der Nase zum Mundwinkel, Stirn, unter den Augen */
  if (gForm3.x > 0.01){ vec2 a = vec2(ax, p.y);
    float d = min(min(gSeg(a, vec2(ex + 1.18*G, ey + 0.12), vec2(ex + 1.85*G, ey + 0.42), 0.0, 0.0), gSeg(a, vec2(ex + 1.22*G, ey - 0.05), vec2(ex + 1.95*G, ey - 0.05), 0.0, 0.0)), gSeg(a, vec2(ex + 1.18*G, ey - 0.22), vec2(ex + 1.8*G, ey - 0.5), 0.0, 0.0));
    d = min(d, gSeg(a, vec2(1.25, my + 2.6), vec2(2.7, my + 0.3), 0.0, 0.0));
    float stirn = max(gLn(abs(p.y - (ey + 3.35 - 0.02*p.x*p.x)), 0.035, aa), gLn(abs(p.y - (ey + 3.95 - 0.025*p.x*p.x)), 0.035, aa)*0.8)*(1.0 - smoothstep(2.2, 3.4, ax));
    float u = (ax - ex)/G; float unter = gLn(abs(p.y - (ey - 0.82*G + 0.22*u*u)), 0.03, aa)*(1.0 - smoothstep(0.75, 1.05, abs(u)));
    gAuf(f, dk, gSchatten, gForm3.x*0.55*max(max(gLn(d, 0.04, aa), stirn), unter*0.8)); }
  /* Linie unter dem Wangenknochen (hagere Gesichter) */
  if (gForm9.w > 0.01) gAuf(f, dk, gSchatten, gForm9.w*0.5*gLn(gSeg(vec2(ax, p.y), vec2(4.9, my + 3.4), vec2(3.7, my + 1.2), 0.0, 0.0), 0.05, aa + 0.03));
  /* Muttermal */
  if (abs(gForm8.z) > 0.01 && stein < 0.5) gAuf(f, dk, mix(gSchatten, gLinie, 0.55), 0.85*gFl(length(p - gForm8.zw) - 0.13, aa));
  /* Narbe: ein heller Strich durch die Braue oder über die Wange */
  if (abs(gForm7.z) > 0.5 && stein < 0.5){ float sn = gForm7.z < 0.0 ? -1.0 : 1.0; vec2 a = vec2(p.x*sn, p.y);
    float d = abs(gForm7.z) < 1.5 ? gSeg(a, vec2(2.5, ey + 3.0), vec2(3.5, ey - 2.4), 0.0, 0.0) : gSeg(a, vec2(2.3, my + 3.6), vec2(4.3, my + 1.5), 0.0, 0.0);
    gAuf(f, dk, mix(gRot, vec3(0.80, 0.66, 0.60), 0.6), 0.7*gLn(d, 0.07, aa)); }
  /* Schnauz (vier Formen) oder der gemalte Teil eines Vollbarts rund um den Mund */
  if (gForm3.w > 0.5){ vec2 a = vec2(ax, p.y); float d; float st = gForm7.x;
    if (gForm3.w > 1.5){ d = gSeg(a, vec2(0.0, my + 1.30), vec2(2.3, my + 0.62), 0.50, 0.36);
      d = min(d, gSeg(a, vec2(2.3, my + 0.62), vec2(2.85, my - 2.5), 0.36, 0.60));
      d = min(d, (length(vec2(p.x/2.9, (p.y - (my - 2.75))/1.35)) - 1.0)*1.35); }
    else if (st < 0.5){ d = gSeg(a, vec2(0.0, my + 1.30), vec2(2.3, my + 0.62), 0.50, 0.36); d = min(d, gSeg(a, vec2(2.3, my + 0.62), vec2(2.95, my - 1.9), 0.34, 0.13)); }   /* hängend */
    else if (st < 1.5){ d = gSeg(a, vec2(0.0, my + 1.12), vec2(2.25, my + 0.42), 0.66, 0.40); }                                                                                    /* buschig */
    else if (st < 2.5){ d = gSeg(a, vec2(0.0, my + 1.28), vec2(2.2, my + 0.80), 0.42, 0.28); d = min(d, gSeg(a, vec2(2.2, my + 0.80), vec2(3.15, my + 1.55), 0.26, 0.04)); }   /* gezwirbelt */
    else { d = gSeg(a, vec2(0.12, my + 1.22), vec2(2.3, my + 0.66), 0.27, 0.09); }                                                                                                 /* schmal */
    d += 0.05*(gZuf(floor(p*vec2(9.0, 3.0))) - 0.5);
    gAuf(f, dk, gBart, gFl(d, aa + 0.02)); }
  /* Nase: sechs Formen, alle nur mit wenigen Strichen gemalt */
  { float ng = gForm5.z; vec2 n = (p - vec2(0.0, my + 2.75))/ng; float na = aa/ng; float nt = gForm5.y; float a = 0.0;
    float unten = 1.0 - smoothstep(-0.14, 0.2, n.y);
    if (nt < 0.5) a = gLn(gBog(n, vec2(0.74, 0.46)), 0.06, na)*unten;                                                    /* kleiner Bogen */
    else if (nt < 1.5) a = max(gLn(gBog(n, vec2(0.84, 0.5)), 0.065, na)*unten, 0.8*gLn(gSeg(n, vec2(0.5, 2.5), vec2(0.86, 0.12), 0.0, 0.0), 0.05, na));   /* Bogen mit Nasenrücken */
    else if (nt < 2.5) a = max(0.9*gFl(length(vec2(abs(n.x) - 0.42, n.y + 0.02)) - 0.14, na), 0.45*gLn(gBog(n - vec2(0.0, 0.16), vec2(0.5, 0.42)), 0.04, na)*(1.0 - smoothstep(-0.2, 0.0, n.y)));   /* zwei Punkte */
    else if (nt < 3.5) a = max(gLn(gBog(n, vec2(0.6, 0.42)), 0.06, na)*unten, gLn(gBog(vec2(abs(n.x) - 0.9, n.y - 0.16), vec2(0.36, 0.44)), 0.055, na)*smoothstep(0.86, 1.0, abs(n.x))*(1.0 - smoothstep(0.3, 0.6, n.y)));   /* breit mit Nasenflügeln */
    else if (nt < 4.5) a = max(gLn(gBog(n, vec2(0.52, 0.4)), 0.055, na)*unten, 0.75*gLn(gSeg(n, vec2(0.42, 1.25), vec2(0.56, 0.1), 0.0, 0.0), 0.045, na));    /* schmal */
    else a = max(gLn(gBog(n, vec2(0.8, 0.5)), 0.065, na)*unten*(1.0 - smoothstep(0.0, 0.5, -n.x - 0.3)), 0.82*gLn(min(gSeg(n, vec2(0.4, 3.1), vec2(0.78, 1.7), 0.0, 0.0), gSeg(n, vec2(0.78, 1.7), vec2(0.84, 0.1), 0.0, 0.0)), 0.05, na));   /* lang mit Höcker */
    gAuf(f, dk, gSchatten, 0.74*a); }
  /* Augen */
  { vec2 q = vec2(ax - ex, p.y - ey); q.y -= q.x*gForm.z;
    float w = 1.05*G; float tt = clamp(q.x/w, -1.0, 1.0); float bg = 1.0 - tt*tt;
    float hO = 0.58*G*Ro; float hU = 0.42*G*(0.5 + 0.5*Ro);
    float yO = hO*bg*(1.0 - gForm9.x*tt); float yU = -hU*bg;
    float zu = clamp(gAuge.x, 0.0, 1.0);
    float yUe = yU + clamp(gAuge.w, 0.0, 1.0)*0.26*G*bg;
    float yL = max(mix(yO, yU, zu), yUe);
    float br = 1.0 - smoothstep(w - aa, w + aa, abs(q.x));
    float offen = gFl(-min(yL - q.y, q.y - yUe), aa)*br;
    float lash = gForm.w;
    vec2 ic = vec2(clamp(gAuge.y, -0.45, 0.45)*s*G, 0.05*G + clamp(gAuge.z, -0.3, 0.3)*G);
    float di = length(q - ic); float rI = 0.50*G*gForm7.y;
    if (stein > 0.5) gAuf(f, dk, gLinie, offen*max(0.8*gLn(abs(di - rI), 0.045*G, aa), gFl(di - 0.3*rI, aa)));   /* Statue: Iris und Pupille nur als eingeritzter Ring und Punkt */
    else {
      if (gForm6.y > 0.01){ float ob = yO + 0.36*G*bg;
        gAuf(f, dk, mix(gSchatten, gRot, 0.3), gForm6.y*0.55*br*smoothstep(yL - 0.03, yL + 0.04, q.y)*(1.0 - smoothstep(ob - 0.14*G, ob + 0.08*G, q.y))); }
      vec3 weiss = mix(vec3(0.80, 0.77, 0.73), vec3(0.42, 0.37, 0.36), 0.75*smoothstep(yL - 0.42*G, yL + 0.02, q.y));
      gAuf(f, dk, weiss, offen);
      vec3 iris = gIris*(0.62 + 0.55*(1.0 - smoothstep(-0.45*G, 0.25*G, q.y - ic.y)))*(1.0 - 0.55*smoothstep(0.72*rI, rI, di));
      iris = mix(iris, vec3(0.012), gFl(di - 0.43*rI, aa));
      iris *= 1.0 - 0.45*smoothstep(yL - 0.30*G, yL, q.y);
      iris = mix(iris, vec3(0.95), 0.95*gFl(length(q - ic - vec2(0.17*G*s, 0.19*G)) - 0.105*G, aa));
      gAuf(f, dk, iris, offen*gFl(di - rI, aa)); }
    float sl = 2.0*tt*mix(hO, -hU, zu)/w; float nO = sqrt(1.0 + sl*sl);
    float thO = (0.062 + 0.065*lash)*G*(0.8 + 0.5*smoothstep(-1.0, 1.0, tt));
    float lid = gFl(length(vec2(max(abs(q.x) - w, 0.0), (q.y - yL)/nO)) - thO, aa);
    if (lash > 0.3){   /* Wimpern: ein Schwung am äusseren Augenwinkel und drei einzelne Wimpern */
      lid = max(lid, lash*gFl(gSeg(q, vec2(w*0.92, 0.0), vec2(w + 0.36*G, 0.27*G*(1.0 - 0.8*zu)), 0.085*G, 0.012), aa));
      for (int i = 0; i < 3; i++){ float lt = 0.38 + 0.2*float(i); float lb = 1.0 - lt*lt;
        vec2 a0 = vec2(lt*w, max(mix(hO*lb*(1.0 - gForm9.x*lt), -hU*lb, zu), -hU*lb + clamp(gAuge.w, 0.0, 1.0)*0.26*G*lb));
        lid = max(lid, lash*gFl(gSeg(q, a0, a0 + vec2(0.13 + 0.08*float(i), mix(0.34 - 0.05*float(i), -0.12, zu))*G, 0.045*G, 0.006), aa)); } }
    gAuf(f, dk, gLinie, lid);
    float unten = gLn(abs(q.y - yUe + 0.03*G), 0.03*G, aa)*br*mix(smoothstep(-0.9, 0.2, tt)*0.55, 1.0, stein);
    float falte = gLn(abs(q.y - (yO + 0.30*G*bg + 0.06*G)), 0.03*G, aa)*br*(1.0 - smoothstep(0.75, 1.0, abs(tt)))*0.5*(1.0 - 0.6*zu);
    gAuf(f, dk, gSchatten, max(unten, falte)); }
  /* Brauen */
  { vec2 b = vec2(ax - (ex + 0.12), p.y - (ey + 0.58*G*Ro + gForm5.w + gBraue.x));
    float bw = (0.95*G + 0.42)*gForm9.y; float bt = clamp(b.x/bw, -1.0, 1.0); float bp = bt - gForm8.x;
    float by = gForm2.y*(0.36 - 0.25*bp*bp) + gBraue.y*0.42*bt - 0.10*bt;
    float th = gForm2.x*(0.26 - 0.10*bt)*(1.0 - gForm8.y*smoothstep(0.35, 1.0, bt));
    gAuf(f, dk, gHaar, gFl(length(vec2(max(abs(b.x) - bw, 0.0), b.y - by)) - th, aa + 0.012)); }
  /* Mund: Lippen, Mundlinie, beim Öffnen Mundhöhle mit Zunge und Zähnen */
  { float off = clamp(gMund.x, 0.0, 1.0); float rund = clamp(gMund.z, 0.0, 1.0); float L = gForm2.z; float bow = gForm6.w;
    float mw = gForm2.w*(1.0 - 0.30*rund*off)*(1.0 + 0.10*lp);
    vec2 m = vec2(p.x, p.y - my);
    float mt = clamp(m.x/mw, -1.0, 1.0); float mb = 1.0 - mt*mt;
    float yM = lae*(0.50*mt*mt - 0.16) + gForm9.z*0.16*mt;
    float yOb = yM + off*(0.16 + 0.22*rund)*mb; float yUn = yM - off*(0.85 + 0.30*rund)*mb;
    float brm = 1.0 - smoothstep(mw - aa, mw + aa, abs(m.x));
    float tO = L*0.30*sqrt(mb)*(1.0 - bow*exp(-mt*mt*26.0))*(1.0 + 0.5*bow*exp(-(abs(mt) - 0.34)*(abs(mt) - 0.34)*22.0)); float tU = L*0.44*sqrt(mb);
    float la = clamp(0.30 + 0.62*L, 0.0, 1.0)*bunt;
    gAuf(f, dk, gLippe*0.86, la*brm*gFl(max(yOb - m.y, m.y - yOb - tO), aa));
    gAuf(f, dk, gLippe*(1.0 + 0.35*(1.0 - smoothstep(0.0, 0.5, length(vec2(m.x*0.8, m.y - yUn + tU*0.55))))), la*brm*gFl(max(yUn - tU - m.y, m.y - yUn), aa));
    if (off > 0.03){ float drin = gFl(-min(yOb - m.y, m.y - yUn), aa)*brm;
      vec3 mi = vec3(0.085, 0.018, 0.018);
      mi = mix(mi, vec3(0.50, 0.11, 0.11), gFl(length(vec2(m.x/(mw*0.62), (m.y - yUn)/(0.55*off + 0.05))) - 1.0, aa*2.0));
      float zahn = gMund.w*smoothstep(0.10, 0.30, off)*gFl(yOb - 0.24*min(1.0, off*2.0) - m.y, aa)*(1.0 - smoothstep(mw*0.72, mw*0.86, abs(m.x)));
      zahn *= 1.0 - gForm6.z*gFl(abs(m.x) - 0.16, aa);
      mi = mix(mi, vec3(0.86, 0.83, 0.76), zahn);
      gAuf(f, dk, mix(mi, gLinie*0.6, stein), drin); }
    float linie = gLn(abs(m.y - yM), 0.062 + 0.025*L, aa)*(1.0 - smoothstep(mw - 0.02, mw + 0.06 + aa, abs(m.x)))*(1.0 - smoothstep(0.06, 0.22, off));
    gAuf(f, dk, mix(gLippe*0.30, gLinie, 0.35 + 0.65*stein), linie*0.92);
    gAuf(f, dk, gSchatten, lp*0.5*gFl(length(vec2(abs(m.x) - mw - 0.10, m.y - lae*0.34 - 0.04)) - 0.075, aa));
    /* Kinnfalte: ein kurzer Bogen unter der Unterlippe */
    if (gForm7.w > 0.01){ vec2 c = vec2(p.x, p.y - (my - 1.55 - 0.5*L));
      gAuf(f, dk, gSchatten, gForm7.w*0.6*gLn(gBog(c, vec2(0.95, 0.4)), 0.045, aa)*(1.0 - smoothstep(-0.22, 0.08, c.y))); } }
  return vec4(f/max(dk, 0.001), dk);
}`;
function gesichtShader(sh){
  Object.assign(sh.uniforms, this.gU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGes;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGes = uv;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GES_KOPF)
    .replace('#include <map_fragment>', 'vec4 gG = gesicht(vGes); if (gG.a < 0.006) discard; diffuseColor = vec4(gG.rgb, gG.a*opacity);');
}
/* Vorderseite des Kopfes (dieselbe Form wie headGeo in den Welten): z zu einem Punkt x, y – oder null neben dem Kopf */
function kopfVorn(x, y){ const Y = y/1.16, yy = Y/0.1, kiefer = yy < 0 ? 1 - Math.pow(-yy, 1.6)*0.3 : 1, X = x/(0.86*kiefer), r2 = 0.01 - X*X - Y*Y; if (r2 <= 1e-5) return null;
  let z = Math.sqrt(r2)*(yy < 0 ? 1 - yy*yy*0.1 : 1)*0.95; if (yy < -0.55) z += 0.014*(-yy - 0.55)/0.45; return z; }
let gesGeo = null;
function gesichtGeo(){ if (gesGeo) return gesGeo;
  const NX = 16, NY = 18, X0 = -0.068, X1 = 0.068, Y0 = -0.096, Y1 = 0.064, pos = [], nor = [], uv = [], idx = [], nr = [], e = 0.0015;
  for (let j=0;j<=NY;j++) for (let i=0;i<=NX;i++){ const x = X0 + (X1 - X0)*i/NX, y = Y0 + (Y1 - Y0)*j/NY, z = kopfVorn(x, y), a = kopfVorn(x - e, y), b = kopfVorn(x + e, y), c = kopfVorn(x, y - e), d = kopfVorn(x, y + e);
      if (z === null || a === null || b === null || c === null || d === null){ nr.push(-1); continue; }
      let nx = -(b - a)/(2*e), ny = -(d - c)/(2*e), nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; if (nz < 0.3){ nr.push(-1); continue; }
      nr.push(pos.length/3); pos.push(x + nx*0.0007, y + ny*0.0007, z + nz*0.0007); nor.push(nx, ny, nz); uv.push(x*100, y*100); }
  for (let j=0;j<NY;j++) for (let i=0;i<NX;i++){ const a = nr[j*(NX + 1) + i], b = nr[j*(NX + 1) + i + 1], c = nr[(j + 1)*(NX + 1) + i], d = nr[(j + 1)*(NX + 1) + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeBoundingSphere(); gesGeo = g; return g; }
const IRIS = { dbraun:'#3a2414', braun:'#5c3a1c', hasel:'#6e5a2c', bernstein:'#8a5a1e', gruen:'#4c6a3a', blau:'#46709c', hellblau:'#6a9cc0', graublau:'#6a8090', grau:'#767a78' };
const NASEN = { mann:[1, 1, 3, 3, 5, 5, 0, 4], frau:[0, 0, 0, 2, 2, 4], kind:[0, 0, 2] };
/* Notlösung, falls das Malprogramm auf einem Gerät nicht läuft: dasselbe Gesicht als festes Bild (ohne Mimik) */
let gesFest = false;
function gesichtFest(ge, zu){
  const u = ge.u, c = document.createElement('canvas'), K = 20, x = c.getContext('2d'), fa = n => '#' + u[n].value.getHexString(), bunt = !ge.stein;
  const G = u.gForm.value.x, ex = u.gForm.value.y, ey = u.gForm4.value.x, my = u.gForm4.value.y, Ro = u.gForm5.value.x, lash = u.gForm.value.w, L = u.gForm2.value.z, mw = u.gForm2.value.w, la = ge.laune || 0, bart = u.gForm3.value.w;
  c.width = Math.round(13.6*K); c.height = 16*K; x.translate(6.8*K, 6.4*K); x.scale(K, -K); x.lineCap = 'round'; x.lineJoin = 'round';   /* ab hier in Zentimetern, y nach oben */
  const strich = (farbe, breite, zeichne) => { x.strokeStyle = farbe; x.lineWidth = breite; x.beginPath(); zeichne(); x.stroke(); };
  if (bunt && u.gForm3.value.z > 0.01) for (const sd of [-1, 1]){ const g = x.createRadialGradient(sd*4.3, my + 2.6, 0.2, sd*4.3, my + 2.6, 1.9); g.addColorStop(0, fa('gRot') + '70'); g.addColorStop(1, fa('gRot') + '00'); x.fillStyle = g; x.fillRect(sd*4.3 - 2, my + 0.6, 4, 4); }
  if (bart > 0.5) strich(fa('gBart'), 0.85, () => { x.moveTo(-2.4, my + 0.5); x.quadraticCurveTo(0, my + 1.9, 2.4, my + 0.5); if (bart > 1.5){ x.moveTo(-2.5, my + 0.4); x.quadraticCurveTo(-3.2, my - 3.6, 0, my - 3.3); x.quadraticCurveTo(3.2, my - 3.6, 2.5, my + 0.4); } });
  strich(fa('gSchatten'), 0.13, () => x.ellipse(0, my + 2.75, 0.74*u.gForm5.value.z, 0.46*u.gForm5.value.z, 0, Math.PI*1.1, Math.PI*1.9));
  for (const sd of [-1, 1]){ const w = 1.05*G, hO = 0.58*G*Ro, hU = 0.42*G*(0.5 + 0.5*Ro), cx = sd*ex;
    if (zu < 0.5){ x.save(); x.beginPath(); x.moveTo(cx - w, ey); x.quadraticCurveTo(cx, ey + 2*hO, cx + w, ey); x.quadraticCurveTo(cx, ey - 2*hU, cx - w, ey); x.closePath();
      if (bunt){ x.fillStyle = '#d9d2c8'; x.fill(); x.clip(); x.fillStyle = fa('gIris'); x.beginPath(); x.arc(cx, ey + 0.05*G, 0.5*G, 0, 7); x.fill(); x.fillStyle = '#0a0806'; x.beginPath(); x.arc(cx, ey + 0.05*G, 0.21*G, 0, 7); x.fill();
        x.fillStyle = '#f4f4f4'; x.beginPath(); x.arc(cx + 0.17*G, ey + 0.24*G, 0.1*G, 0, 7); x.fill(); }
      x.restore(); }
    strich(fa('gLinie'), (0.13 + 0.13*lash)*G, () => { x.moveTo(cx - w, ey); x.quadraticCurveTo(cx, ey + (zu < 0.5 ? 2*hO : -2*hU), cx + w, ey); if (lash > 0.3 && zu < 0.5){ x.moveTo(cx + sd*w*0.92, ey); x.lineTo(cx + sd*(w + 0.36*G), ey + 0.27*G); } });
    const bw = 0.95*G + 0.42, bx = sd*(ex + 0.12), by = ey + hO + u.gForm5.value.w, bg = u.gForm2.value.y;
    strich(fa('gHaar'), 0.42*u.gForm2.value.x, () => { x.moveTo(bx - sd*bw, by + 0.1 + 0.11*bg); x.quadraticCurveTo(bx, by + 0.55*bg, bx + sd*bw, by - 0.1 + 0.11*bg); }); }
  const yE = my + la*0.34, yC = my - la*0.16;
  if (bunt && L > 0.3){ x.fillStyle = fa('gLippe'); x.globalAlpha = Math.min(1, 0.3 + 0.62*L); x.beginPath(); x.moveTo(-mw, yE); x.quadraticCurveTo(0, 2*yC - yE + 0.5*L, mw, yE); x.quadraticCurveTo(0, 2*yC - yE - 0.9*L, -mw, yE); x.fill(); x.globalAlpha = 1; }
  strich(bunt ? '#' + u.gLippe.value.clone().multiplyScalar(0.3).getHexString() : fa('gLinie'), 0.15, () => { x.moveTo(-mw, yE); x.quadraticCurveTo(0, 2*yC - yE, mw, yE); });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.repeat.set(1/13.6, 1/16); tex.offset.set(0.5, 0.6);
  ge.fest = true; ge.mesh.material = new THREE.MeshStandardMaterial({ map:tex, roughness:ge.mat.roughness, metalness:ge.mat.metalness, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4 });
}
/* Ein gemaltes Gesicht für diesen Kopf. wer: die Angaben zur Figur (skin, hair, female, beard, mustache …), opt: { kind, frau, seed } */
export function gesichtNeu(kopf, wer, opt){
  wer = wer || {}; opt = opt || {};
  const seed = (+opt.seed || 0)*1.713 + 0.37, z = k => hash(seed + k*3.19), aus = (l, k) => l[Math.floor(z(k)*l.length) % l.length];
  const kind = !!opt.kind, frau = opt.frau !== undefined ? !!opt.frau : !!wer.female, mann = !kind && !frau, F = (m, f, k) => kind ? k : frau ? f : m;
  const SR = THREE.SRGBColorSpace, haut = new THREE.Color(wer.skin || '#b07a5a'), haar = new THREE.Color(wer.hair || '#2b1d12'), hH = {}, hS = {};
  haar.getHSL(hH, SR); haut.getHSL(hS, SR);
  const grau = hH.s < 0.16 && hH.l > 0.42, rot = hH.s > 0.42 && hH.h > 0.02 && hH.h < 0.09 && hH.l > 0.3, hell = hH.l > 0.5 && !grau, dunkel = hH.l < 0.22;
  const alt = kind ? 0 : grau ? 0.75 + 0.25*z(1) : z(2) < 0.18 ? 0.25 + 0.2*z(3) : 0;
  const pal = hS.l < 0.42 ? ['dbraun', 'dbraun', 'braun', 'bernstein'] : rot ? ['gruen', 'gruen', 'blau', 'hellblau', 'hasel', 'bernstein', 'grau'] : hell ? ['blau', 'blau', 'hellblau', 'hellblau', 'graublau', 'gruen', 'hasel', 'grau']
    : dunkel ? ['dbraun', 'dbraun', 'dbraun', 'braun', 'braun', 'hasel', 'bernstein'] : ['braun', 'braun', 'dbraun', 'hasel', 'hasel', 'bernstein', 'gruen', 'blau', 'graublau', 'grau'];
  const ernst = !!(wer.galea || wer.helmet || wer.armor);   /* Soldaten und Wachen schauen ernster */
  /* Grundstimmung: wie die Figur schaut, wenn gerade nichts geschieht */
  const laune = ernst ? 0.02 + 0.1*z(4) : F(z(40) < 0.3 ? 0 : 0.08 + 0.3*z(4), 0.2 + 0.32*z(4), 0.35 + 0.3*z(4));
  const neigB = kind ? 0 : ernst ? 0.2 + 0.25*z(36) : z(36) < 0.16 ? (mann ? 0.3 : 0.14) : z(36) > 0.88 ? -0.22 : 0;   /* strenger oder besorgter Zug um die Brauen */
  const lidB = !kind && z(37) < 0.16 ? 0.1 + 0.16*z(38) : 0;                                                         /* schwere, müde Lider */
  const G = F(1.16 + 0.26*z(5), 1.38 + 0.24*z(5), 1.48 + 0.18*z(5)) - 0.06*alt, Ro = F(0.72 + 0.28*z(20), 0.95 + 0.25*z(20), 1.05 + 0.15*z(20)), ey = F(0.55, 0.55, 0.3) + 0.3*z(34), my = ey + F(-5.95, -5.85, -5.45) - 0.3*z(35), L = F(0.25 + 0.25*z(11), 0.9 + 0.4*z(11), 0.55 + 0.2*z(11) + (frau ? 0.15 : 0)) - 0.12*alt;
  const stoppel = mann && !wer.beard && z(26) < (wer.mustache ? 0.25 : 0.45) ? 0.45 + 0.5*z(27) : 0, narbe = mann && z(30) < (ernst ? 0.3 : 0.05) ? (z(41) < 0.5 ? -1 : 1)*(z(42) < 0.55 ? 1 : 2) : 0;
  const mal = !kind && z(31) < (frau ? 0.16 : 0.07), malX = (z(43) < 0.5 ? -1 : 1)*(2.5 + 1.3*z(44)), malY = my + (z(45) < 0.5 ? 0.4 : 3.0) + z(46);
  const lippe = new THREE.Color();
  if (mann) lippe.setHSL(0.03, klemm(hS.s*0.85 + 0.05, 0, 0.6), hS.l*0.66, SR);   /* Männer: Lippen fast in der Farbe der Haut */
  else lippe.setHSL(aus([0.99, 0.99, 0.965, 0.02, 0.94], 47), klemm(hS.s + (kind ? 0.14 : 0.2 + 0.14*z(48)), 0, 0.8), hS.l*(kind ? 0.72 : 0.6 + 0.1*z(49)), SR);
  const U = {
    gAuge:{ value:new THREE.Vector4(lidB, 0, 0, laune*0.5) }, gMund:{ value:new THREE.Vector4(0, laune, 0, 1) }, gBraue:{ value:new THREE.Vector4(0, neigB, 0, 0) },
    gForm:{ value:new THREE.Vector4(G, 3.15 + 0.45*z(6), F((z(7) - 0.5)*0.2, 0.02 + 0.16*z(7), (z(7) - 0.4)*0.12), F(0.08*z(8), 0.75 + 0.25*z(8), frau ? 0.55 : 0.05)) },
    gForm2:{ value:new THREE.Vector4(F(1.15 + 0.55*z(9), 0.5 + 0.22*z(9), 0.55 + 0.2*z(9) + (frau ? 0 : 0.15)) + 0.2*alt, F(0.15 + 0.6*z(10), 1.0 + 0.8*z(10), 0.7 + 0.5*z(10)), L, F(2.0 + 0.45*z(12), 1.75 + 0.3*z(12), 1.45 + 0.25*z(12))) },
    gForm3:{ value:new THREE.Vector4(alt, (kind && z(13) < 0.4) || (rot && z(13) < 0.7) || z(13) < 0.07 ? 0.6 + 0.4*z(14) : 0, F(z(15) < 0.6 ? 0 : 0.22*z(15), 0.6 + 0.35*z(15), 0.85) + 0.1*alt, wer.beard ? 2 : wer.mustache ? 1 : 0) },
    gForm4:{ value:new THREE.Vector4(ey, my, 0, z(16)*50) },
    gForm5:{ value:new THREE.Vector4(Ro, aus(NASEN[F('mann', 'frau', 'kind')], 25), F(1.05 + 0.3*z(50), 0.78 + 0.2*z(50), 0.7 + 0.15*z(50)), F(0.7 + 0.35*z(21), 0.95 + 0.35*z(21), 1.0 + 0.3*z(21))) },
    gForm6:{ value:new THREE.Vector4(stoppel, frau && z(32) < 0.5 ? 0.4 + 0.5*z(33) : 0, kind && z(51) < 0.3 ? 1 : 0, F(0.1, 0.3 + 0.3*z(24), 0.2)) },
    gForm7:{ value:new THREE.Vector4(Math.floor(z(52)*4) % 4, 0.92 + 0.16*z(53), narbe, mann && z(28) < 0.5 ? 0.5 + 0.4*z(29) : alt*0.5) },
    gForm9:{ value:new THREE.Vector4(-0.2 + 0.5*z(54), 0.86 + 0.28*z(55), z(56) < 0.3 ? (z(57) - 0.5)*2 : 0, mann && z(58) < 0.3 ? 0.5 + 0.5*z(59) : alt*0.4) },
    gForm8:{ value:new THREE.Vector4(F(0.05 + 0.25*z(22), 0.25 + 0.25*z(22), 0.2), F(0.3 + 0.3*z(23), 0.7 + 0.2*z(23), 0.6), mal ? malX : 0, malY) },
    gIris:{ value:new THREE.Color(IRIS[aus(pal, 17)]) },
    gHaar:{ value:hell ? new THREE.Color().setHSL(hH.h*0.86, hH.s*0.7, hH.l*0.46, SR) : haar.clone().multiplyScalar(grau ? 0.7 : 0.8) },   /* Brauen: bei hellem Haar dunkler als das Haar */
    gBart:{ value:hell && !wer.beard ? new THREE.Color().setHSL(hH.h*0.9, hH.s*0.75, hH.l*0.6, SR) : haar.clone().multiplyScalar(0.86) },   /* ein heller Schnauz wäre auf der Haut kaum zu sehen: etwas dunkler als das Haar */
    gLippe:{ value:lippe },
    gLinie:{ value:haar.clone().multiplyScalar(0.35).lerp(new THREE.Color(0.02, 0.012, 0.01), frau ? 0.8 : 0.5) },
    gSchatten:{ value:haut.clone().multiply(new THREE.Color(0.5, 0.36, 0.32)) },
    gRot:{ value:new THREE.Color().setHSL(0.99, 0.62, klemm(hS.l*0.92, 0.3, 0.62), SR) } };
  const mat = new THREE.MeshStandardMaterial({ roughness:0.6, metalness:0, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4 });
  mat.gU = U; mat.onBeforeCompile = gesichtShader; mat.customProgramCacheKey = () => 'gesicht4';
  kopf.scale.set(F(0.99 + 0.08*z(60), 0.93 + 0.07*z(60), 0.97 + 0.06*z(60)), 0.97 + 0.07*z(61), 1);   /* auch die Kopfform wechselt: Männer eher breit, Frauen eher schmal */
  const mesh = new THREE.Mesh(gesichtGeo(), mat); mesh.name = 'gesicht'; mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.gesicht = true; kopf.add(mesh);
  const ge = { mesh, mat, u:U, laune, ernst, kind, frau, neigB, lidB, stein:false, fest:false, lid:lidB, bx:0, by:0, lach:laune, heb:0, neig:neigB, auf:0, rund:0, eng:0, nah:false };
  if (gesFest) gesichtFest(ge, 0);
  return ge;
}

export function lebendig(W){
  W = W || {};
  const liste = [], cam = new THREE.Vector3();
  let bild = 0, ruht = false;
  const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _e = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Vector3();
  const _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _ab = new THREE.Vector3(0, -1, 0), _x = new THREE.Vector3(1, 0, 0);
  const G = { x:0, y:0, z:0, kx:0, ky:0, kz:0, rx:0 };   // Ergebnis einer Geste: Handziel, Kopf, Rücken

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
      schauZ:null, schauT:0, sagT:0, ruheW:0, ruheB:-9, auf2:0, hoch:0, aufB:-9, ges:null, augW:0, d:99, px:0, pz:0, geht:0, ersteBild:true };
    if (o.wer && P.head) s.ges = gesichtNeu(P.head, o.wer, { kind:o.kind, frau:o.frau, seed:o.seed !== undefined ? (+o.seed || 0) : n });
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
  function abschalten(s){ s.an = false; s.geste = null; s.halt = false; gesichtRuhe(s); }
  /* Weit weg vom Besucher bewegt sich das Gesicht nicht – aber wer schläft, hat auch dort die Augen zu */
  function gesichtFern(s){ const ge = s.ges; if (ge.stein || ge.fest) return; const z = Math.max(klemm(+(s.P.face && s.P.face.closed) || 0, 0, 1), ge.lidB); if (z !== ge.lid){ ge.lid = z; ge.u.gAuge.value.x = z; } }
  /* Gesicht ohne Mimik (weit weg vom Besucher): Augen offen – oder geschlossen, wenn die Szene es so will –, Mund zu, die Grundstimmung der Figur */
  function gesichtRuhe(s){ const ge = s.ges; if (!ge || ge.stein || ge.fest) return; const f = s.P.face || {}; ge.nah = false; ge.lid = Math.max(klemm(+f.closed || 0, 0, 1), ge.lidB); ge.bx = ge.by = ge.heb = ge.auf = ge.rund = 0; ge.neig = ge.neigB; ge.lach = ge.laune;
    ge.u.gAuge.value.set(ge.lid, 0, 0, ge.laune*0.5); ge.u.gMund.value.set(0, ge.laune, 0, 1); ge.u.gBraue.value.set(0, ge.neigB, 0, 0); }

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
      if (ruht || d > (s.an ? 26 : 24) || Math.abs(cam.y - py) > 16 || !sichtbar(P)){ if (s.an) abschalten(s); else if (s.ges) gesichtFern(s); continue; }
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
      const hb = 1 - 0.85*s.hoch; let hy = s.hy*hb + s.wy*(1 - s.g) + gKy*gW, hx = s.hx*hb + s.wp*(1 - s.g) + kopfX + gKx*gW, zy = 0, zp = 0, zDa = false;
      if (zielDa && s.g > 0.002){ if (!lokal){ P.spine.updateWorldMatrix(true, false); P.spine.worldToLocal(_z); } _z.y -= KOPF_Y;
        const yaw = klemm(Math.atan2(_z.x, _z.z), -1.15, 1.15), pit = klemm(Math.atan2(-_z.y, Math.hypot(_z.x, _z.z)), -0.6, 0.8);
        s.gvy += ((yaw - s.gy)*70 - s.gvy*15)*dt; s.gvp += ((pit - s.gp)*70 - s.gvp*15)*dt; s.gy += s.gvy*dt; s.gp += s.gvp*dt; zy = yaw; zp = pit; zDa = true;
        hy += (s.gy - hy)*s.g; hx += (s.gp - hx)*s.g; }
      else if (s.g > 0.002){ hy += (s.gy - hy)*s.g; hx += (s.gp - hx)*s.g; }
      else { s.gy = hy; s.gp = hx; s.gvy = s.gvp = 0; }
      hr.set(hx + nick, hy, s.hz + kopfZ + gKz*gW);
      /* --- Gesicht: Lider, Blick der Augen, Brauen, Lächeln, Mund --- */
      s.hallo -= dt;
      const ge = s.ges;
      if (ge && !ge.stein && !ge.fest){
        if (d > 12){ if (ge.nah) gesichtRuhe(s); }
        else { ge.nah = true; const U = ge.u, k = x => Math.min(1, dt*x), fleiss = s.ikW*(1 - ruheS)*sstep(0.12, 0.6, Math.max(s.arm[0].akt, s.arm[1].akt));   /* fleiss: bei der Arbeit ist das Gesicht gesammelt */
          /* Die Augen gehen dem Kopf voraus: was der Kopf (noch) nicht gedreht hat, schauen die Augen */
          s.augW += ((zDa && gZiel > 0.01 ? 1 : 0) - s.augW)*k(10);
          const aY = (zDa ? zy - hy : 0)*s.augW + (s.wzy - s.wy)*0.9*(1 - s.augW), aP = (zDa ? zp - hx : 0)*s.augW + (s.wzp - s.wp)*0.9*(1 - s.augW);
          const bx = schlaeft ? 0 : klemm(aY*1.15, -0.42, 0.42) + rausch(t*0.9 + ph)*0.025, by = schlaeft ? 0 : klemm(-aP*0.9, -0.26, 0.2);
          ge.bx += (bx - ge.bx)*k(20); ge.by += (by - ge.by)*k(20);
          /* Lider: geschlossen oder halb geschlossen (face.closed), blinzeln, beim Blick nach unten gesenkt */
          let zu = klemm(+face.closed || 0, 0, 1);
          if (zu < 0.9){ s.tBlinz -= dt; if (s.tBlinz <= 0){ s.blinz = 0.17; s.tBlinz = zuf(s) < 0.18 ? 0.34 : 2.2 + zuf(s)*4.2; }
            if (s.blinz > 0){ s.blinz -= dt; const x = 1 - Math.max(0, s.blinz)/0.17; zu = Math.max(zu, x < 0.38 ? x/0.38 : 1 - (x - 0.38)/0.62); } }
          ge.lid = Math.max(zu, klemm(-ge.by*1.1, 0, 0.3) + 0.12*fleiss + ge.lidB*(1 - 0.6*klemm(ge.lach, 0, 1)));
          /* Lächeln: Grundstimmung, strahlen bei der Begrüssung, gesammelt bei der Arbeit */
          let lach = ge.laune;
          if (s.st === 2) lach = Math.max(lach, ge.ernst ? 0.45 : s.kind ? 1 : 0.85); else if (s.st === 4 || s.halt) lach = Math.max(lach, ge.ernst ? 0.3 : 0.55);
          if (ruheS > 0.3) lach = Math.max(lach, ge.laune + 0.15);
          lach = lach*(1 - 0.8*fleiss) - 0.1*fleiss; if (schlaeft) lach = 0.12;
          ge.lach += (lach - ge.lach)*k(lach > ge.lach ? 5 : 2);
          /* Brauen: kurz hochziehen beim Grüssen, beim Reden mitgehen, bei der Arbeit leicht zusammenziehen */
          const gr = s.hallo > 0 ? Math.sin(Math.PI*klemm(s.hallo/0.55, 0, 1)) : 0;
          const heb = schlaeft ? 0 : 0.42*gr + (s.st === 2 ? 0.1 : 0) + s.red*(0.06 + 0.14*Math.max(0, rausch(t*1.7 + ph*2.3))) + klemm(ge.by, 0, 0.2)*1.2 - 0.12*fleiss + klemm(+face.brow || 0, -1, 1)*0.38;
          ge.heb += (heb - ge.heb)*k(9); ge.neig += ((schlaeft ? 0 : ge.neigB*(1 - 0.7*klemm(ge.lach, 0, 1)) + 0.2*fleiss) - ge.neig)*k(6);   /* der strenge oder besorgte Zug löst sich beim Lächeln */
          /* Mund: reden (Silben, mal breit, mal rund), kurzes «Hallo», beim Strahlen zeigen sich die Zähne */
          let auf = Math.max(klemm(+face.open || 0, 0, 1), gr*0.5, ge.lach > 0.62 ? (ge.lach - 0.62)*0.75 : 0), rund = 0;
          if (talk > 0.02){ const silbe = Math.abs(Math.sin(t*(8.5 + (s.n % 4)*0.7) + ph))*(0.55 + 0.45*Math.sin(t*2.7 + ph*2)); auf = Math.max(auf, klemm(talk, 0, 1)*(0.16 + 0.6*silbe)); rund = 0.5 + 0.5*rausch(t*3.3 + ph*5); }
          if (schlaeft && face.closed > 0.5) auf = Math.max(auf, 0.07 + 0.05*atem);
          ge.auf += (auf - ge.auf)*k(24); ge.rund += (rund - ge.rund)*k(10);
          U.gAuge.value.set(ge.lid, ge.bx, ge.by, klemm(ge.lach*0.75 + 0.25*fleiss, 0, 1)); U.gMund.value.set(ge.auf, ge.lach, ge.rund, 1); U.gBraue.value.set(ge.heb, ge.neig, 0, 0); } }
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
    starr(P, ja){ const s = P.leb; if (!s) return; s.aus = ja !== false; if (s.aus){ if (s.an){ vorEine(s); abschalten(s); } else gesichtRuhe(s); } },
    /* stein(P, mat): die Figur ist eine Statue aus diesem Material – ihr Gesicht ist nicht bunt gemalt, sondern mit dunkleren Linien eingeritzt */
    stein(P, mat){ const s = P.leb, ge = s && s.ges; if (!ge) return; ge.stein = true; const u = ge.u, c = (mat && mat.color ? mat.color.clone() : new THREE.Color(0.5, 0.5, 0.5)).multiplyScalar(0.36);
      ge.mesh.material = ge.mat; ge.mat.roughness = mat && mat.roughness !== undefined ? mat.roughness : 0.6; ge.mat.metalness = mat && mat.metalness ? mat.metalness : 0;
      for (const n of ['gHaar', 'gBart', 'gLinie', 'gSchatten', 'gLippe']) u[n].value.copy(c); u.gForm4.value.z = 1; u.gForm3.value.x = 0; u.gForm3.value.y = 0;
      u.gAuge.value.set(0, 0, 0, 0); u.gMund.value.set(0, 0.08, 0, 0); u.gBraue.value.set(0, 0, 0, 0); if (ge.fest) gesichtFest(ge, 0); },
    /* einfach(): das Malprogramm läuft auf diesem Gerät nicht – alle Gesichter werden zu festen Bildern (ohne Mimik) */
    einfach(){ if (gesFest) return; gesFest = true; for (const s of liste) if (s.ges) gesichtFest(s.ges, +(s.P.face && s.P.face.closed) || 0); },
    haelt(P){ const s = P.leb; return !!(s && s.an && s.halt); },
    rausch, hash, sstep };
  function vorEine(s){ const P = s.P; P.spine.rotation.set(s.sx, s.sy, s.sz); P.head.rotation.set(s.hx, s.hy, s.hz); P.hips.rotation.z = s.kz; P.hips.position.x = s.kx; P.legs[0].hip.rotation.z = s.l0; P.legs[1].hip.rotation.z = s.l1;
    for (let i=0;i<2;i++){ const a = s.arm[i]; if (a.an){ P.arms[i].sh.quaternion.copy(a.q); P.arms[i].el.rotation.x = a.e; a.an = false; } } }
  return L;
}
