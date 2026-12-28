import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* Clear to Carry · 3D pistol sequence.
   A generic, unbranded handgun built from code (no purchased model), lit like a
   studio product shot. Scroll drives: assembled → exploded with labels →
   license card rises from the core → reassembled → holstered. */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;

// Drawing coordinates (px, from the 2D sample) → world units
const X = (x) => (x - 510) / 100;
const Y = (y) => -(y - 330) / 100;

function shapeFrom(cmds) {
  const s = new THREE.Shape();
  for (const c of cmds) {
    const [op, ...a] = c;
    if (op === "M") s.moveTo(X(a[0]), Y(a[1]));
    else if (op === "L") s.lineTo(X(a[0]), Y(a[1]));
    else if (op === "Q") s.quadraticCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]));
    else if (op === "C") s.bezierCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5]));
  }
  return s;
}
function pathFrom(cmds) {
  const s = new THREE.Path();
  for (const c of cmds) {
    const [op, ...a] = c;
    if (op === "M") s.moveTo(X(a[0]), Y(a[1]));
    else if (op === "L") s.lineTo(X(a[0]), Y(a[1]));
    else if (op === "Q") s.quadraticCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]));
    else if (op === "C") s.bezierCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5]));
  }
  return s;
}
function extrude(shape, depth, bevel = 0.035) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9,
    bevelSegments: 4, curveSegments: 28,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  g.computeVertexNormals();
  return g;
}
// A fine noise texture for surface grain (polymer stipple, steel brushing)
function noiseTex(size, amp, stretch = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  const img = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (Math.random() - 0.5) * amp;
    img.data.set([v, v, v, 255], i * 4);
  }
  x.putImageData(img, 0, 0);
  if (stretch > 1) { x.globalAlpha = 0.5; for (let k = 0; k < 6; k++) x.drawImage(c, k * stretch, 0); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function mountPistol(root) {
  const $ = (id) => root.querySelector(`[data-p="${id}"]`);
  // ---------- renderer / scene ----------
  const canvas = $("gl");
  const lite = matchMedia("(max-width: 760px)").matches || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.95;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  // Studio lighting: warm key, cool fill, gold rim
  const key = new THREE.DirectionalLight(0xfff1dc, 3.4);
  key.position.set(-4, 6, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
  key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbcd0ff, 0.5); fill.position.set(6, 1, 4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xe3b46a, 3.2); rim.position.set(3, 3, -6); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xe3b46a, 1.4); rim2.position.set(-6, -1, -4); scene.add(rim2);

  // Shadow catcher
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.6; floor.receiveShadow = true;
  scene.add(floor);

  // ---------- materials ----------
  const grain = noiseTex(256, 60);
  grain.repeat.set(3, 3);
  const brushed = noiseTex(256, 40, 30);
  brushed.repeat.set(1, 6);
  const M = {
    slide: new THREE.MeshPhysicalMaterial({ color: 0x3a3a40, metalness: 0.9, roughness: 0.32, roughnessMap: brushed, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
    frame: new THREE.MeshPhysicalMaterial({ color: 0x232326, metalness: 0.0, roughness: 0.62, roughnessMap: grain, bumpMap: grain, bumpScale: 0.6, sheen: 0.3, sheenColor: 0x333333 }),
    barrel: new THREE.MeshPhysicalMaterial({ color: 0xc9a25e, metalness: 1, roughness: 0.22, clearcoat: 0.6 }),
    steel: new THREE.MeshPhysicalMaterial({ color: 0x9a9aa0, metalness: 1, roughness: 0.28 }),
    dark: new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, metalness: 0.3, roughness: 0.6 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xd4b06e, metalness: 1, roughness: 0.25 }),
    leather: new THREE.MeshPhysicalMaterial({ color: 0x22160f, metalness: 0, roughness: 0.55, bumpMap: grain, bumpScale: 1.2, sheen: 0.6, sheenColor: 0x6b4a2e, clearcoat: 0.15 }),
  };

  function mesh(geo, mat) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  // ---------- parts ----------
  const gun = new THREE.Group();
  scene.add(gun);
  const parts = {};
  function part(name, ...meshes) {
    const g = new THREE.Group();
    meshes.forEach((m) => g.add(m));
    gun.add(g);
    parts[name] = g;
    return g;
  }

  // Slide: body, sights, serrations, ejection port
  {
    const body = mesh(extrude(shapeFrom([["M", 262, 204], ["Q", 262, 196, 272, 196], ["L", 756, 196], ["Q", 766, 196, 766, 206], ["L", 766, 262], ["Q", 766, 270, 756, 270], ["L", 270, 270], ["Q", 262, 270, 262, 262], ["L", 262, 204]]), 0.72, 0.05), M.slide);
    const rear = mesh(new RoundedBoxGeometry(0.18, 0.1, 0.5, 2, 0.02), M.slide); rear.position.set(X(294), Y(191), 0);
    const front = mesh(new RoundedBoxGeometry(0.1, 0.1, 0.12, 2, 0.02), M.slide); front.position.set(X(733), Y(191), 0);
    const dot = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), M.gold); dot.rotation.x = Math.PI / 2; dot.position.set(X(733), Y(191), 0.065);
    const port = mesh(new RoundedBoxGeometry(0.86, 0.2, 0.06, 2, 0.02), M.dark); port.position.set(X(518), Y(214), 0.35);
    const g = [body, rear, front, dot, port];
    for (let i = 0; i < 8; i++) {
      for (const z of [0.365, -0.365]) {
        const s = mesh(new THREE.BoxGeometry(0.025, 0.58, 0.012), M.dark); s.position.set(X(282 + i * 10), Y(234), z); g.push(s);
      }
    }
    // engraved wordmark line
    const line = mesh(new THREE.BoxGeometry(3.6, 0.008, 0.006), M.gold); line.position.set(X(560), Y(254), 0.362); g.push(line);
    part("slide", ...g);
  }
  // Barrel: chamber block + tube, bronze finish
  {
    const tube = mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 40), M.barrel); tube.rotation.z = Math.PI / 2; tube.position.set(X(638), Y(233), 0);
    const hood = mesh(new RoundedBoxGeometry(0.72, 0.38, 0.4, 3, 0.04), M.barrel); hood.position.set(X(468), Y(232), 0);
    const bore = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), M.dark); bore.rotation.z = Math.PI / 2; bore.position.set(X(778), Y(233), 0);
    part("barrel", tube, hood, bore);
  }
  // Recoil spring on a guide rod
  {
    const pts = [];
    const turns = 22, len = 2.0, r = 0.075;
    for (let i = 0; i <= turns * 24; i++) {
      const t = i / (turns * 24), a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(X(558) + t * len, Y(256) + Math.cos(a) * r, Math.sin(a) * r));
    }
    const spring = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.016, 8), M.steel);
    const rod = mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.06, 20), M.steel); rod.rotation.z = Math.PI / 2; rod.position.set(X(660), Y(256), 0);
    part("spring", spring, rod);
  }
  // Frame: rail, trigger guard (with opening), grip
  {
    const outer = shapeFrom([["M", 292, 270], ["L", 758, 270], ["L", 758, 302], ["L", 600, 302], ["C", 600, 340, 585, 374, 535, 374], ["L", 478, 374], ["C", 455, 374, 445, 360, 440, 345], ["L", 404, 490], ["Q", 401, 506, 384, 506], ["L", 276, 506], ["Q", 254, 506, 258, 486], ["L", 292, 270]]);
    outer.holes.push(pathFrom([["M", 462, 308], ["L", 586, 308], ["C", 584, 336, 570, 356, 532, 358], ["L", 480, 358], ["C", 468, 358, 462, 350, 460, 340], ["L", 462, 308]]));
    const body = mesh(extrude(outer, 0.68, 0.06), M.frame);
    const rail = mesh(new THREE.BoxGeometry(1.2, 0.05, 0.7), M.dark); rail.position.set(X(690), Y(296), 0);
    part("frame", body, rail);
  }
  // Trigger
  {
    const t = mesh(extrude(shapeFrom([["M", 496, 306], ["Q", 516, 320, 508, 350], ["L", 498, 350], ["Q", 504, 324, 488, 308], ["L", 496, 306]]), 0.12, 0.02), M.dark);
    const safety = mesh(new RoundedBoxGeometry(0.03, 0.22, 0.05, 2, 0.01), M.steel); safety.position.set(X(500), Y(326), 0);
    part("trig", t, safety);
  }
  // Magazine + baseplate (with a visible top round)
  {
    const body = mesh(extrude(shapeFrom([["M", 302, 322], ["L", 388, 322], ["L", 362, 498], ["L", 276, 498], ["L", 302, 322]]), 0.5, 0.03), M.slide);
    const base = mesh(new RoundedBoxGeometry(1.1, 0.16, 0.62, 3, 0.05), M.frame); base.position.set(X(321), Y(505), 0); base.rotation.z = 0.15;
    const round = mesh(new THREE.CapsuleGeometry(0.08, 0.5, 8, 16), M.barrel); round.rotation.z = Math.PI / 2 + 0.15; round.position.set(X(345), Y(318), 0);
    part("mag", body, base, round);
  }
  // Slide stop lever
  part("stop", (() => { const m = mesh(new RoundedBoxGeometry(0.55, 0.09, 0.08, 2, 0.02), M.steel); m.position.set(X(476), Y(277), 0.36); return m; })());

  // Center the whole gun around its mass
  gun.position.set(0.15, 0.25, 0);

  // ---------- holster ----------
  const holster = new THREE.Group();
  {
    const sh = shapeFrom([["M", 455, 186], ["L", 812, 186], ["Q", 840, 186, 840, 214], ["L", 840, 290], ["Q", 840, 318, 812, 318], ["L", 560, 318], ["Q", 520, 318, 505, 352], ["L", 492, 382], ["Q", 486, 394, 474, 394], ["L", 462, 394], ["Q", 448, 394, 448, 380], ["L", 448, 200], ["Q", 448, 186, 455, 186]]);
    const body = mesh(extrude(sh, 0.98, 0.12), M.leather);
    holster.add(body);
    // stitching
    const pts = sh.getSpacedPoints(160);
    for (let i = 0; i < pts.length; i += 2) {
      for (const z of [0.5, -0.5]) {
        const c = pts[i], n = pts[(i + 1) % pts.length];
        const d = new THREE.Vector2().subVectors(n, c);
        const st = mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), M.gold);
        const inset = new THREE.Vector2(-d.y, d.x).normalize().multiplyScalar(-0.07);
        st.position.set(c.x + inset.x, c.y + inset.y, z);
        st.rotation.z = Math.atan2(d.y, d.x);
        holster.add(st);
      }
    }
    const clip = mesh(new RoundedBoxGeometry(1.3, 0.5, 0.06, 3, 0.02), M.slide); clip.position.set(X(660), Y(170), -0.52);
    holster.add(clip);
  }
  holster.position.copy(gun.position);
  scene.add(holster);

  // ---------- license card ----------
  let card;
  function buildCard() {
    const W = 1024, H = 646;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    const r = 40;
    x.beginPath(); x.roundRect(0, 0, W, H, r); x.clip();
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1d1a14"); g.addColorStop(.55, "#111013"); g.addColorStop(1, "#262014");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(201,169,106,.14)"; x.fillRect(0, 0, W, 112);
    // guilloche
    x.strokeStyle = "rgba(201,169,106,.09)"; x.lineWidth = 1.2;
    for (let k = 0; k < 26; k++) { x.beginPath(); for (let i = 0; i <= W; i += 8) x.lineTo(i, 380 + Math.sin(i / 60 + k * .5) * 60 + k * 9 - 120); x.stroke(); }
    x.fillStyle = "#e3c88f"; x.font = "500 26px Inter, sans-serif"; x.letterSpacing = "6px";
    x.fillText("CLEAR TO CARRY · ILLUSTRATION", 60, 70);
    x.fillStyle = "#ece8e1"; x.font = "400 74px 'Cormorant Garamond', serif"; x.letterSpacing = "2px";
    x.fillText("Carry License", 60, 200);
    x.strokeStyle = "#c9a96a"; x.lineWidth = 3; x.beginPath(); x.roundRect(60, 240, 210, 270, 16); x.stroke();
    x.beginPath(); x.arc(165, 340, 48, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.ellipse(165, 470, 78, 60, 0, Math.PI, 0); x.stroke();
    x.fillStyle = "#8f8a82"; x.font = "500 22px Inter, sans-serif"; x.letterSpacing = "5px";
    x.fillText("NAME", 320, 270); x.fillText("CLASS", 320, 360); x.fillText("VALID · FIVE BOROUGHS", 320, 470);
    x.fillStyle = "rgba(236,232,225,.6)"; x.beginPath(); x.roundRect(320, 290, 340, 20, 10); x.fill();
    x.fillStyle = "#ece8e1"; x.font = "500 34px Inter, sans-serif"; x.letterSpacing = "3px"; x.fillText("CONCEALED CARRY", 320, 405);
    x.strokeStyle = "#c9a96a"; x.lineWidth = 3; x.beginPath(); x.arc(870, 500, 80, 0, Math.PI * 2); x.stroke();
    x.setLineDash([6, 6]); x.beginPath(); x.arc(870, 500, 62, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
    x.fillStyle = "#e3c88f"; x.font = "500 40px 'Cormorant Garamond', serif"; x.textAlign = "center"; x.letterSpacing = "4px"; x.fillText("C2C", 870, 514);
    // hologram strip
    const hg = x.createLinearGradient(700, 0, 1000, 0);
    ["#c9a96a", "#8fd3c7", "#b69be3", "#e3c88f"].forEach((col, i) => hg.addColorStop(i / 3, col));
    x.globalAlpha = .22; x.fillStyle = hg; x.fillRect(700, 130, 280, 220); x.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const geo = new RoundedBoxGeometry(3.4, 2.15, 0.03, 4, 0.12);
    // map the canvas onto the front face only
    const faceMat = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.2, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.35, iridescenceIOR: 1.4 });
    const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0xc9a96a, metalness: 1, roughness: 0.3 });
    card = new THREE.Mesh(geo, [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, edgeMat]);
    card.castShadow = true;
    scene.add(card);
  }

  // ---------- motion ----------
  const EXPLODE = {
    slide: [-0.3, 0.95, 0.35, 0, 0.12, 0],
    barrel: [0.85, 0.6, 0.9, 0, -0.25, 0.05],
    spring: [1.25, -0.25, 1.2, 0, -0.35, 0],
    mag: [-0.55, -0.85, 0.5, 0, 0.2, -0.08],
    trig: [1.1, -0.85, 1.0, 0, -0.4, 0.15],
    stop: [0.35, -0.55, 1.4, 0, 0.3, 0],
    frame: [-0.95, -0.05, -0.4, 0, 0.18, 0],
  };
  const LABELS = {
    slide: ["Slide", "Background check", [X(300), Y(190), 0]],
    barrel: ["Barrel", "18 hours of training", [X(776), Y(233), 0]],
    spring: ["Recoil spring", "Character references", [X(740), Y(256), 0]],
    mag: ["Magazine", "Records & dispositions", [X(282), Y(470), 0]],
    trig: ["Trigger", "The NYPD interview", [X(508), Y(345), 0]],
    frame: ["Frame", "Residence & household", [X(262), Y(380), 0]],
  };
  const labelEls = {};
  for (const [k, [a, b]] of Object.entries(LABELS)) {
    const el = document.createElement("div");
    el.className = "v-pistoltag";
    el.innerHTML = `<b>${a}</b><span>${b}</span>`;
    $("labels").appendChild(el);
    labelEls[k] = el;
  }

  const captions = [
    [0.0, "Clear to Carry", "A handgun is a machine of parts.", "In New York City, so is the right to carry one."],
    [0.16, "The application", "Every part has to fit.", "Background, training, references, records, the interview. One inconsistency and the file comes back."],
    [0.42, "The core", "And at the center, the part that makes it lawful.", "Your license. Without it, nothing else works."],
    [0.62, "Assembled by counsel", "We put it back together, complete.", "Filed right the first time, the six-month clock enforced."],
    [0.8, "Holstered", "Licensed. Holstered. Clear to carry.", "Concealed carry, premises, business and long gun licenses across the five boroughs."],
  ];

  let progress = 0, shown = -1, running = false, raf = 0;
  const v = new THREE.Vector3();
  function frame(time) {
    const t = time / 1000;
    const p = progress;
    const apart = seg(p, 0.12, 0.38) * (1 - seg(p, 0.6, 0.78));
    const holsterIn = seg(p, 0.8, 0.95);

    // camera: slow three-quarter orbit with an idle drift
    const ang = lerp(-0.55, 0.42, seg(p, 0, 0.6)) + lerp(0, -0.5, seg(p, 0.7, 1)) + Math.sin(t * 0.35) * 0.03;
    const portrait = camera.aspect < 0.8;
    const dist = (17 + apart * (portrait ? 5 : 2.2)) * (portrait ? 1.35 : 1);
    camera.position.set(Math.sin(ang) * dist, 1.1 + Math.sin(t * 0.25) * 0.05, Math.cos(ang) * dist);
    camera.lookAt(portrait ? 0.15 : 0, portrait ? 0.35 : 0.95, 0);

    for (const [k, [dx, dy, dz, rx, ry, rz]] of Object.entries(EXPLODE)) {
      const g = parts[k];
      g.position.set(dx * apart, dy * apart, dz * apart);
      g.rotation.set(rx * apart, ry * apart, rz * apart);
    }
    gun.position.x = 0.15 + holsterIn * 0.62;
    gun.position.y = 0.25 + Math.sin(t * 0.8) * 0.02 * (1 - holsterIn);

    // holster rises in from below
    const hol = seg(p, 0.76, 0.86);
    holster.position.set(0.15, 0.25 - (1 - hol) * 3, 0);
    holster.visible = hol > 0.001;
    holster.traverse((o) => { if (o.material) { o.material.transparent = hol < 1; o.material.opacity = hol; } });

    // card rises from the core, faces the camera, then settles beside the holster
    if (card) {
      const up = seg(p, 0.4, 0.52), away = seg(p, 0.62, 0.8);
      const s = lerp(0.08, 1, up) * lerp(1, 0.55, away);
      card.scale.setScalar(Math.max(0.001, s));
      card.visible = up > 0.001;
      const core = new THREE.Vector3(0.1, -0.2, 0);
      const front = new THREE.Vector3().copy(camera.position).sub(core).normalize().multiplyScalar(5.5).add(core);
      const rest = new THREE.Vector3(-2.9, -1.6, 1.6);
      const pos = core.clone().lerp(front, up).lerp(rest, away);
      card.position.copy(pos);
      card.lookAt(camera.position);
      card.rotateZ(lerp(0, -0.12, away) + Math.sin(t * 1.2) * 0.02 * up);
      card.rotateY(Math.sin(t * 0.9) * 0.12 * up * (1 - away));
    }
    M.slide.opacity = 1;

    // labels follow their parts on screen
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
    const la = seg(p, 0.26, 0.34) * (1 - seg(p, 0.38, 0.43));
    for (const [k, [, , anchor]] of Object.entries(LABELS)) {
      v.set(...anchor);
      parts[k].updateMatrixWorld();
      v.applyMatrix4(parts[k].matrixWorld).project(camera);
      const el = labelEls[k];
      el.style.opacity = la;
      const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
      const left = v.x < 0;
      el.style.transform = `translate(${sx}px, ${sy}px)`;
      el.classList.toggle("left", left);
      if (la > 0) {
        // keep the text on screen on narrow viewports
        const tw = el.firstChild.offsetWidth > el.lastChild.offsetWidth ? el.firstChild.offsetWidth : el.lastChild.offsetWidth;
        const gap = w < 700 ? 26 : 48;
        const over = left ? 8 - (sx - gap - tw) : sx + gap / 2 + tw - (w - 8);
        el.style.setProperty("--shift", over > 0 ? `${left ? over : -over}px` : "0px");
      }
    }

    let ci = 0;
    captions.forEach((c, i) => { if (p >= c[0]) ci = i; });
    if (ci !== shown) {
      shown = ci;
      const [, e, hd, pp] = captions[ci];
      const cap = $("cap");
      cap.classList.remove("in"); void cap.offsetWidth;
      $("capEye").textContent = e; $("capH").textContent = hd; $("capP").textContent = pp;
      cap.classList.add("in");
    }
    $("hint").style.opacity = p < 0.03 ? 1 : 0;

    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }


  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 44 : 28;
    camera.updateProjectionMatrix();
  }
  const onScroll = () => {
    const r = root.getBoundingClientRect();
    progress = clamp(-r.top / (root.offsetHeight - innerHeight));
  };
  addEventListener("resize", resize);
  addEventListener("scroll", onScroll, { passive: true });
  resize();
  onScroll();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!disposed) buildCard(); });
  let disposed = false;
  return {
    start() { if (!running && !disposed) { running = true; raf = requestAnimationFrame(frame); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    dispose() {
      disposed = true; running = false; cancelAnimationFrame(raf);
      removeEventListener("resize", resize); removeEventListener("scroll", onScroll);
      scene.traverse((o) => { o.geometry?.dispose?.(); [].concat(o.material || []).forEach((m) => { m.map?.dispose?.(); m.dispose?.(); }); });
      pmrem.dispose(); renderer.dispose();
    },
  };
}
