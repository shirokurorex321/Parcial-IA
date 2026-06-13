// ============================================================
// Constructores 3D de las máquinas del arcade
// Devuelven { group, animatables } para animar la tirada gacha
// ============================================================
import * as THREE from 'three';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.4,
    metalness: opts.metalness ?? 0.1,
    transparent: opts.opacity !== undefined,
    opacity: opts.opacity ?? 1,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function mesh(geo, material) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const CAPSULE_COLORS = [0xff2d78, 0x19e3ff, 0xffc83d, 0x9b5cff, 0x3ec96b, 0xff8c2e];

// Cápsula gacha de dos mitades
export function buildCapsule(scale = 1, colorTop = null) {
  const g = new THREE.Group();
  const color = colorTop ?? CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)];
  const top = mesh(
    new THREE.SphereGeometry(0.18 * scale, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(color, { roughness: 0.15 })
  );
  const bottom = mesh(
    new THREE.SphereGeometry(0.18 * scale, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    mat(0xf5f5f0, { roughness: 0.1, opacity: 0.85 })
  );
  g.add(top, bottom);
  g.userData.top = top;
  g.userData.bottom = bottom;
  return g;
}

// ------------------------------------------------------------
// GASHAPON — máquina de cápsulas clásica
// ------------------------------------------------------------
export function buildGashapon() {
  const g = new THREE.Group();
  const rojo = 0xd9342b, blanco = 0xf2f0ea, oscuro = 0x2b2b33;

  // Cuerpo
  const cuerpo = mesh(new THREE.BoxGeometry(1.5, 1.7, 1.2), mat(rojo, { roughness: 0.3 }));
  cuerpo.position.y = 0.85;
  g.add(cuerpo);
  const panel = mesh(new THREE.BoxGeometry(1.3, 1.5, 0.05), mat(blanco, { roughness: 0.25 }));
  panel.position.set(0, 0.85, 0.61);
  g.add(panel);

  // Domo de cristal con cápsulas
  const domo = mesh(new THREE.SphereGeometry(0.85, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(0xcfefff, { opacity: 0.25, roughness: 0.05, side: THREE.DoubleSide }));
  domo.position.y = 1.7;
  g.add(domo);
  const anillo = mesh(new THREE.TorusGeometry(0.85, 0.06, 12, 40), mat(oscuro, { metalness: 0.5 }));
  anillo.rotation.x = Math.PI / 2;
  anillo.position.y = 1.7;
  g.add(anillo);

  // Cápsulas dentro del domo
  const capsulas = [];
  for (let i = 0; i < 14; i++) {
    const c = buildCapsule(1, CAPSULE_COLORS[i % CAPSULE_COLORS.length]);
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.random() * 0.55;
    c.position.set(Math.sin(ang) * rad, 1.78 + Math.random() * 0.35, Math.cos(ang) * rad);
    c.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    g.add(c);
    capsulas.push(c);
  }

  // Perilla giratoria
  const perilla = new THREE.Group();
  const discoP = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 24), mat(oscuro, { metalness: 0.4 }));
  discoP.rotation.x = Math.PI / 2;
  perilla.add(discoP);
  const asa = mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), mat(0xb9c2cc, { metalness: 0.7 }));
  asa.position.z = 0.06;
  perilla.add(asa);
  perilla.position.set(0, 0.95, 0.66);
  g.add(perilla);

  // Ranura de moneda y compuerta
  const ranura = mesh(new THREE.BoxGeometry(0.3, 0.08, 0.04), mat(oscuro));
  ranura.position.set(0, 1.35, 0.64);
  g.add(ranura);
  const compuerta = mesh(new THREE.BoxGeometry(0.5, 0.35, 0.05), mat(oscuro, { roughness: 0.6 }));
  compuerta.position.set(0, 0.35, 0.62);
  g.add(compuerta);

  // Letrero
  const letrero = mesh(new THREE.BoxGeometry(1.5, 0.25, 0.08), mat(0xffc83d, { emissive: 0xaa7700, emissiveIntensity: 0.3 }));
  letrero.position.set(0, 2.55, 0);
  g.add(letrero);

  return { group: g, animatables: { perilla, capsulas, tipo: 'gashapon' } };
}

// ------------------------------------------------------------
// Garra genérica (2 o 3 dedos)
// ------------------------------------------------------------
function buildClaw(nDedos, color) {
  const claw = new THREE.Group();
  const eje = mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.18, 16), mat(color, { metalness: 0.8, roughness: 0.2 }));
  claw.add(eje);
  const dedos = [];
  for (let i = 0; i < nDedos; i++) {
    const dedo = new THREE.Group();
    const seg1 = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.3, 8), mat(color, { metalness: 0.85, roughness: 0.15 }));
    seg1.position.y = -0.15;
    seg1.rotation.x = 0.5;
    dedo.add(seg1);
    const seg2 = mesh(new THREE.CylinderGeometry(0.02, 0.012, 0.22, 8), mat(color, { metalness: 0.85, roughness: 0.15 }));
    seg2.position.set(0, -0.32, 0.18);
    seg2.rotation.x = -0.4;
    dedo.add(seg2);
    dedo.rotation.y = (i / nDedos) * Math.PI * 2;
    claw.add(dedo);
    dedos.push(dedo);
  }
  claw.userData.dedos = dedos;
  return claw;
}

// ------------------------------------------------------------
// UFO CATCHER — grúa de 2 garras
// ------------------------------------------------------------
export function buildUfoCatcher() {
  const g = new THREE.Group();
  const cian = 0x19a8cc, oscuro = 0x23263a, rosa = 0xff2d78;

  // Gabinete con vidrios
  const baseM = mesh(new THREE.BoxGeometry(2.0, 0.9, 1.6), mat(cian, { roughness: 0.3 }));
  baseM.position.y = 0.45;
  g.add(baseM);
  const techo = mesh(new THREE.BoxGeometry(2.0, 0.35, 1.6), mat(cian, { roughness: 0.3 }));
  techo.position.y = 2.55;
  g.add(techo);
  // Columnas
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const col = mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), mat(oscuro, { metalness: 0.4 }));
    col.position.set(sx * 0.95, 1.65, sz * 0.75);
    g.add(col);
  }
  // Vidrios
  const vidrioMat = mat(0xcfefff, { opacity: 0.12, roughness: 0.05, side: THREE.DoubleSide });
  const vFrente = mesh(new THREE.BoxGeometry(1.8, 1.5, 0.02), vidrioMat);
  vFrente.position.set(0, 1.65, 0.78);
  g.add(vFrente);
  for (const s of [-1, 1]) {
    const vLado = mesh(new THREE.BoxGeometry(0.02, 1.5, 1.5), vidrioMat);
    vLado.position.set(s * 0.98, 1.65, 0);
    g.add(vLado);
  }

  // Marquesina con luces
  const marquesina = mesh(new THREE.BoxGeometry(2.0, 0.3, 0.1), mat(rosa, { emissive: 0xcc1155, emissiveIntensity: 0.5 }));
  marquesina.position.set(0, 2.55, 0.78);
  g.add(marquesina);
  const luces = [];
  for (let i = 0; i < 7; i++) {
    const luz = mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(0xffe44d, { emissive: 0xffcc00, emissiveIntensity: 1 }));
    luz.position.set(-0.84 + i * 0.28, 2.74, 0.78);
    g.add(luz);
    luces.push(luz);
  }

  // Riel y garra
  const riel = mesh(new THREE.BoxGeometry(1.8, 0.06, 0.1), mat(oscuro, { metalness: 0.6 }));
  riel.position.y = 2.32;
  g.add(riel);
  const carro = new THREE.Group();
  const cuerpoCarro = mesh(new THREE.BoxGeometry(0.25, 0.15, 0.2), mat(0xb9c2cc, { metalness: 0.7 }));
  carro.add(cuerpoCarro);
  const cable = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), mat(oscuro));
  cable.position.y = -0.3;
  carro.add(cable);
  const garra = buildClaw(2, 0xd9b0ff);
  garra.position.y = -0.6;
  carro.add(garra);
  carro.position.set(0.3, 2.25, 0);
  g.add(carro);

  // Premios en el fondo (cápsulas grandes)
  const capsulas = [];
  for (let i = 0; i < 8; i++) {
    const c = buildCapsule(1.5, CAPSULE_COLORS[i % CAPSULE_COLORS.length]);
    c.position.set(-0.7 + (i % 4) * 0.45, 1.0, -0.35 + Math.floor(i / 4) * 0.5);
    c.rotation.y = Math.random() * 3;
    g.add(c);
    capsulas.push(c);
  }

  // Compuerta de premio
  const chute = mesh(new THREE.BoxGeometry(0.45, 0.45, 0.05), mat(oscuro));
  chute.position.set(0.75, 0.55, 0.81);
  g.add(chute);

  return { group: g, animatables: { carro, garra, luces, capsulas, tipo: 'claw' } };
}

// ------------------------------------------------------------
// TRIPLE CLAW — grúa de 3 garras
// ------------------------------------------------------------
export function buildTripleClaw() {
  const g = new THREE.Group();
  const morado = 0x7a3fd4, oscuro = 0x23263a, verde = 0x3ec96b;

  const baseM = mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.9, 8), mat(morado, { roughness: 0.3 }));
  baseM.position.y = 0.45;
  g.add(baseM);
  const techoT = mesh(new THREE.CylinderGeometry(1.05, 1.0, 0.35, 8), mat(morado, { roughness: 0.3 }));
  techoT.position.y = 2.5;
  g.add(techoT);

  // Cúpula de vidrio octogonal
  const vidrio = mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.4, 8, 1, true),
    mat(0xcfefff, { opacity: 0.12, roughness: 0.05, side: THREE.DoubleSide }));
  vidrio.position.y = 1.62;
  g.add(vidrio);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const col = mesh(new THREE.BoxGeometry(0.07, 1.4, 0.07), mat(oscuro, { metalness: 0.5 }));
    col.position.set(Math.sin(ang) * 0.95, 1.62, Math.cos(ang) * 0.95);
    g.add(col);
  }

  // Aro de neón
  const neon = mesh(new THREE.TorusGeometry(1.02, 0.035, 10, 48), mat(verde, { emissive: 0x22cc55, emissiveIntensity: 0.9 }));
  neon.rotation.x = Math.PI / 2;
  neon.position.y = 2.32;
  g.add(neon);

  // Garra triple central
  const carro = new THREE.Group();
  const cable = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6), mat(oscuro));
  cable.position.y = -0.28;
  carro.add(cable);
  const garra = buildClaw(3, 0xffd9a8);
  garra.position.y = -0.6;
  carro.add(garra);
  carro.position.set(0, 2.3, 0);
  g.add(carro);

  // Premios
  const capsulas = [];
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const c = buildCapsule(1.6, CAPSULE_COLORS[i % CAPSULE_COLORS.length]);
    c.position.set(Math.sin(ang) * 0.5, 1.05, Math.cos(ang) * 0.5);
    g.add(c);
    capsulas.push(c);
  }

  const luces = [neon];
  return { group: g, animatables: { carro, garra, luces, capsulas, tipo: 'claw' } };
}

// ------------------------------------------------------------
// KUJI PALACE — vitrina de lotería premium
// ------------------------------------------------------------
export function buildKuji() {
  const g = new THREE.Group();
  const dorado = 0xc99b2e, oscuro = 0x2b2435, rojoK = 0xb02545;

  // Mostrador
  const mostrador = mesh(new THREE.BoxGeometry(2.2, 1.0, 0.9), mat(rojoK, { roughness: 0.35 }));
  mostrador.position.y = 0.5;
  g.add(mostrador);
  const tapa = mesh(new THREE.BoxGeometry(2.3, 0.08, 1.0), mat(dorado, { metalness: 0.7, roughness: 0.25 }));
  tapa.position.y = 1.04;
  g.add(tapa);

  // Caja de tickets
  const cajaTickets = mesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), mat(oscuro, { roughness: 0.5 }));
  cajaTickets.position.set(-0.6, 1.25, 0.1);
  g.add(cajaTickets);
  // Tickets asomando
  for (let i = 0; i < 5; i++) {
    const ticket = mesh(new THREE.BoxGeometry(0.12, 0.18, 0.01), mat(0xfdf6e3));
    ticket.position.set(-0.75 + i * 0.08, 1.48, 0.1 + (i % 2) * 0.04);
    ticket.rotation.z = (Math.random() - 0.5) * 0.4;
    g.add(ticket);
  }

  // Vitrina superior con estantes
  const vitrina = mesh(new THREE.BoxGeometry(2.0, 1.5, 0.6), mat(oscuro, { roughness: 0.4 }));
  vitrina.position.set(0, 1.95, -0.3);
  g.add(vitrina);
  const vidrioV = mesh(new THREE.BoxGeometry(1.9, 1.35, 0.02),
    mat(0xcfefff, { opacity: 0.15, roughness: 0.05, side: THREE.DoubleSide }));
  vidrioV.position.set(0, 1.95, 0.02);
  g.add(vidrioV);
  // Estantes
  for (const yEst of [1.55, 2.05]) {
    const estante = mesh(new THREE.BoxGeometry(1.85, 0.04, 0.5), mat(dorado, { metalness: 0.6 }));
    estante.position.set(0, yEst, -0.3);
    g.add(estante);
  }
  // Cajas premio en los estantes
  const capsulas = [];
  for (let i = 0; i < 6; i++) {
    const caja = mesh(new THREE.BoxGeometry(0.3, 0.34, 0.3),
      mat(CAPSULE_COLORS[i % CAPSULE_COLORS.length], { roughness: 0.3 }));
    caja.position.set(-0.7 + (i % 3) * 0.7, 1.76 + Math.floor(i / 3) * 0.5, -0.3);
    g.add(caja);
    capsulas.push(caja);
  }

  // Letrero iluminado
  const letreroK = mesh(new THREE.BoxGeometry(2.0, 0.35, 0.1), mat(0xffc83d, { emissive: 0xcc8800, emissiveIntensity: 0.5 }));
  letreroK.position.set(0, 2.9, -0.25);
  g.add(letreroK);
  // Farolillos
  const luces = [];
  for (const s of [-1, 1]) {
    const farol = mesh(new THREE.SphereGeometry(0.14, 16, 12), mat(0xff5544, { emissive: 0xdd2200, emissiveIntensity: 0.8 }));
    farol.scale.y = 1.3;
    farol.position.set(s * 1.15, 2.55, 0.1);
    g.add(farol);
    luces.push(farol);
  }

  return { group: g, animatables: { luces, capsulas, cajaTickets, tipo: 'kuji' } };
}

// ------------------------------------------------------------
// MÁQUINA DE GARRA JUGABLE — el jugador controla la grúa
// ------------------------------------------------------------
export function buildClawGame() {
  const g = new THREE.Group();
  const rojo = 0xd9342b, crema = 0xf7ead6, madera = 0x8a5a3a, oscuro = 0x4a3528;

  // Base del gabinete
  const base = mesh(new THREE.BoxGeometry(3.4, 1.0, 2.2), mat(rojo, { roughness: 0.35 }));
  base.position.y = 0.5;
  g.add(base);
  const zocalo = mesh(new THREE.BoxGeometry(3.5, 0.16, 2.3), mat(oscuro, { roughness: 0.5 }));
  zocalo.position.y = 0.08;
  g.add(zocalo);
  // Franja decorativa
  const franja = mesh(new THREE.BoxGeometry(3.42, 0.22, 2.22), mat(crema, { roughness: 0.3 }));
  franja.position.y = 0.78;
  g.add(franja);

  // Plataforma de juego (piso donde están los premios)
  const plataforma = mesh(new THREE.BoxGeometry(3.2, 0.08, 2.0), mat(0xf0dcc0, { roughness: 0.55 }));
  plataforma.position.y = 1.04;
  plataforma.receiveShadow = true;
  g.add(plataforma);

  // Agujero del premio (chute) en la esquina frontal derecha
  const chutePos = new THREE.Vector3(1.15, 1.09, 0.62);
  const chuteHole = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24), mat(0x1d130c, { roughness: 0.9 }));
  chuteHole.position.copy(chutePos);
  chuteHole.position.y = 1.06;
  g.add(chuteHole);
  const chuteRim = mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 32), mat(0xf2a91e, { metalness: 0.6, roughness: 0.3 }));
  chuteRim.rotation.x = Math.PI / 2;
  chuteRim.position.copy(chutePos);
  g.add(chuteRim);

  // Columnas y vidrios
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const col = mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), mat(oscuro, { metalness: 0.3, roughness: 0.4 }));
    col.position.set(sx * 1.65, 2.05, sz * 1.05);
    g.add(col);
  }
  const vidrioMat = mat(0xfff6e0, { opacity: 0.08, roughness: 0.05, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const vLado = mesh(new THREE.BoxGeometry(0.02, 1.9, 2.0), vidrioMat);
    vLado.position.set(s * 1.64, 2.05, 0);
    g.add(vLado);
  }
  const vAtras = mesh(new THREE.BoxGeometry(3.2, 1.9, 0.02), vidrioMat);
  vAtras.position.set(0, 2.05, -1.04);
  g.add(vAtras);
  const vFrente = mesh(new THREE.BoxGeometry(3.2, 1.3, 0.02), vidrioMat);
  vFrente.position.set(0, 2.35, 1.04);
  g.add(vFrente);

  // Techo + marquesina con bombillos cálidos
  const techo = mesh(new THREE.BoxGeometry(3.5, 0.35, 2.3), mat(rojo, { roughness: 0.35 }));
  techo.position.y = 3.2;
  g.add(techo);
  const marquesina = mesh(new THREE.BoxGeometry(3.5, 0.32, 0.1), mat(crema, { emissive: 0xffe2b0, emissiveIntensity: 0.35 }));
  marquesina.position.set(0, 3.2, 1.16);
  g.add(marquesina);
  const luces = [];
  for (let i = 0; i < 9; i++) {
    const luz = mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(0xffd98a, { emissive: 0xffaa33, emissiveIntensity: 1 }));
    luz.position.set(-1.6 + i * 0.4, 3.44, 1.12);
    g.add(luz);
    luces.push(luz);
  }

  // Rieles del puente
  for (const s of [-1, 1]) {
    const riel = mesh(new THREE.BoxGeometry(3.1, 0.07, 0.09), mat(0x6e655c, { metalness: 0.6, roughness: 0.3 }));
    riel.position.set(0, 2.92, s * 0.85);
    g.add(riel);
  }

  // Carro (se mueve en X y Z) con puente transversal
  const carro = new THREE.Group();
  const puente = mesh(new THREE.BoxGeometry(0.16, 0.08, 1.85), mat(0x8a8178, { metalness: 0.6, roughness: 0.3 }));
  puente.position.y = 0.06;
  carro.add(puente);
  const cuerpoCarro = mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), mat(madera, { roughness: 0.4 }));
  carro.add(cuerpoCarro);

  // Garra de 3 dedos con bisagras reales (se cierran de verdad)
  const clawG = new THREE.Group();
  const cabezaGarra = mesh(new THREE.SphereGeometry(0.11, 16, 12), mat(0xf2a91e, { metalness: 0.7, roughness: 0.25 }));
  clawG.add(cabezaGarra);
  const dedos = [];
  for (let i = 0; i < 3; i++) {
    const dedo = new THREE.Group();            // orientación alrededor del eje
    dedo.rotation.y = (i / 3) * Math.PI * 2;
    const bisagra = new THREE.Group();         // esta gira para cerrar
    const seg1 = mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.45, 8), mat(0xc9c2b8, { metalness: 0.8, roughness: 0.2 }));
    seg1.position.set(0, -0.2, 0.12);
    seg1.rotation.x = 0.45;
    bisagra.add(seg1);
    const seg2 = mesh(new THREE.CylinderGeometry(0.02, 0.01, 0.32, 8), mat(0xc9c2b8, { metalness: 0.8, roughness: 0.2 }));
    seg2.position.set(0, -0.5, 0.18);
    seg2.rotation.x = -0.35;
    bisagra.add(seg2);
    dedo.add(bisagra);
    clawG.add(dedo);
    dedos.push(bisagra);
  }
  clawG.position.y = -0.2;
  carro.add(clawG);

  // Cable visual entre el carro y la garra
  const cable = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), mat(0x3a322a));
  carro.add(cable);
  function updateCable() {
    const len = Math.max(0.05, -clawG.position.y);
    cable.scale.y = len;
    cable.position.y = clawG.position.y / 2;
  }
  updateCable();

  carro.position.set(0, 2.92, 0);
  g.add(carro);

  return {
    group: g,
    carro, clawG, dedos, luces, updateCable,
    bounds: { minX: -1.3, maxX: 1.3, minZ: -0.78, maxZ: 0.78 },
    platY: 1.08,             // altura del piso de juego
    clawRestY: -0.2,         // posición local de garra arriba
    clawDownY: -1.05,        // posición local de garra abajo
    chutePos
  };
}

export const MACHINE_BUILDERS = {
  gashapon: buildGashapon,
  ufo2: buildUfoCatcher,
  claw3: buildTripleClaw,
  kuji: buildKuji
};
