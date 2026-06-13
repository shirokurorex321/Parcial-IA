// ============================================================
// MINIJUEGO DE GARRA (UFO Catcher) — máquina temática y jugable
//  - Mira proyectada en el piso (percepción de profundidad)
//  - Aro bajo cada premio que se ilumina al alinear
//  - Consola con joystick, marquesina con letrero, focos internos
//  - Parametrizable por tema (varias máquinas distintas)
// ============================================================
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({
  color, roughness: o.roughness ?? 0.4, metalness: o.metalness ?? 0.1,
  transparent: o.opacity !== undefined, opacity: o.opacity ?? 1,
  emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1,
  side: o.side ?? THREE.FrontSide
});
const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };

// Letrero de la marquesina como textura (nombre japonés grande)
function signTexture(jp, name, accentHex) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#fffaf0'); grad.addColorStop(1, '#ffe9c9');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = accentHex; ctx.fillRect(0, 0, 1024, 14); ctx.fillRect(0, 242, 1024, 14);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 120px "Mochiy Pop One", sans-serif';
  ctx.fillText(jp, 512, 120);
  ctx.fillStyle = '#6b4a2e'; ctx.font = 'bold 52px "M PLUS Rounded 1c", sans-serif';
  ctx.fillText(name, 512, 210);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

export class ClawGame {
  constructor(theme = {}) {
    this.theme = {
      name: theme.name ?? 'UFO CATCHER',
      jp: theme.jp ?? 'クレーン',
      color: theme.color ?? 0xd9342b,
      accent: theme.accent ?? 0xf2a91e,
      accentHex: theme.accentHex ?? '#d9342b',
      spot: theme.spot ?? 0xfff0dd
    };
    this.group = new THREE.Group();
    this.prizes = [];
    this.state = 'idle';
    this.move = { x: 0, z: 0 };
    this.tweens = [];
    this._build();
  }

  _build() {
    const g = this.group;
    const T = this.theme;
    const crema = 0xf7ead6, madera = 0x8a5a3a, oscuro = 0x3a2c22, metal = 0x9aa0a6;

    // --- Cuerpo del gabinete ---
    g.add(at(mesh(new THREE.BoxGeometry(3.4, 1.0, 2.2), M(T.color, { roughness: 0.35 })), 0, 0.5, 0));
    g.add(at(mesh(new THREE.BoxGeometry(3.55, 0.18, 2.35), M(oscuro, { roughness: 0.6 })), 0, 0.09, 0));
    g.add(at(mesh(new THREE.BoxGeometry(3.46, 0.22, 2.26), M(T.accent, { metalness: 0.4, roughness: 0.3 })), 0, 0.84, 0));
    // Paneles laterales con arte (color crema con borde acento)
    for (const s of [-1, 1]) {
      g.add(at(mesh(new THREE.BoxGeometry(0.04, 0.7, 1.7), M(crema, { roughness: 0.4 })), s * 1.72, 0.5, 0));
    }

    // --- Consola frontal con joystick y botón ---
    const consola = new THREE.Group();
    const panel = mesh(new THREE.BoxGeometry(1.5, 0.18, 0.6), M(oscuro, { roughness: 0.5 }));
    panel.rotation.x = -0.42; panel.position.set(0, 0.95, 1.28); consola.add(panel);
    // base joystick
    const jbase = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 16), M(metal, { metalness: 0.7, roughness: 0.3 }));
    jbase.position.set(-0.32, 1.06, 1.2); consola.add(jbase);
    const jstick = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 10), M(0x222222, { roughness: 0.4 }));
    jstick.position.set(-0.32, 1.18, 1.18); jstick.rotation.x = 0.2; consola.add(jstick);
    const jball = mesh(new THREE.SphereGeometry(0.07, 16, 12), M(T.color, { roughness: 0.25, metalness: 0.1 }));
    jball.position.set(-0.32, 1.29, 1.16); consola.add(jball);
    this.joyball = jball;
    // botón rojo grande
    const btnRing = mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 20), M(metal, { metalness: 0.7, roughness: 0.3 }));
    btnRing.position.set(0.3, 1.05, 1.2); consola.add(btnRing);
    const btnTop = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 20), M(0xe23b2e, { roughness: 0.3, emissive: 0x551008, emissiveIntensity: 0.6 }));
    btnTop.position.set(0.3, 1.1, 1.19); consola.add(btnTop);
    this.pushbtn = btnTop;
    // ranura de monedas (decorativa)
    g.add(at(mesh(new THREE.BoxGeometry(0.18, 0.04, 0.03), M(0x111111)), 0.62, 1.0, 1.31));
    g.add(consola);

    // Puerta de entrega de premios (abajo-izquierda)
    g.add(at(mesh(new THREE.BoxGeometry(0.6, 0.5, 0.05), M(0x140d08, { roughness: 0.7, metalness: 0.2, opacity: 0.85 })), -1.0, 0.42, 1.13));
    g.add(at(mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 4), M(T.accent, { metalness: 0.5, roughness: 0.3 })), -1.0, 0.42, 1.14));

    // --- Piso de juego ---
    this.floorY = 1.06;
    g.add(at(mesh(new THREE.BoxGeometry(3.2, 0.08, 2.0), M(0xf3e3cc, { roughness: 0.6 })), 0, 1.02, 0));
    this.bounds = { minX: -1.25, maxX: 1.25, minZ: -0.72, maxZ: 0.72 };

    // Agujero del premio (chute)
    this.chutePos = new THREE.Vector3(1.18, this.floorY, 0.62);
    g.add(at(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 28), M(0x150d07, { roughness: 0.95 })), this.chutePos.x, 1.03, this.chutePos.z));
    const rim = mesh(new THREE.TorusGeometry(0.32, 0.04, 12, 36), M(T.accent, { metalness: 0.6, roughness: 0.3, emissive: T.accent, emissiveIntensity: 0.4 }));
    rim.rotation.x = Math.PI / 2; rim.position.set(this.chutePos.x, this.floorY + 0.01, this.chutePos.z); g.add(rim);
    this.chuteRim = rim;

    // --- Estructura (columnas cromadas + vidrios) ---
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      g.add(at(mesh(new THREE.BoxGeometry(0.1, 2.0, 0.1), M(metal, { metalness: 0.8, roughness: 0.2 })), sx * 1.65, 2.05, sz * 1.05));
    }
    const vidrio = M(0xcfeaff, { opacity: 0.07, roughness: 0.02, metalness: 0.1, side: THREE.DoubleSide });
    for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(0.02, 1.9, 2.0), vidrio), s * 1.64, 2.05, 0));
    g.add(at(mesh(new THREE.BoxGeometry(3.2, 1.9, 0.02), vidrio), 0, 2.05, -1.04));
    g.add(at(mesh(new THREE.BoxGeometry(3.2, 1.2, 0.02), vidrio), 0, 2.4, 1.04));
    // Pared trasera de color (telón)
    g.add(at(mesh(new THREE.BoxGeometry(3.1, 1.85, 0.02), M(T.color, { roughness: 0.5, emissive: T.color, emissiveIntensity: 0.12 })), 0, 2.05, -1.02));

    // --- Techo + marquesina con letrero ---
    g.add(at(mesh(new THREE.BoxGeometry(3.55, 0.4, 2.35), M(T.color, { roughness: 0.35 })), 0, 3.25, 0));
    const sign = mesh(new THREE.BoxGeometry(3.3, 0.62, 0.08), new THREE.MeshStandardMaterial({
      map: signTexture(T.jp, T.name, T.accentHex), emissive: 0xffffff, emissiveMap: signTexture(T.jp, T.name, T.accentHex), emissiveIntensity: 0.55, roughness: 0.5
    }));
    sign.position.set(0, 3.15, 1.19); g.add(sign);
    // bombillos de marquesina
    this.luces = [];
    for (let i = 0; i < 11; i++) {
      const luz = mesh(new THREE.SphereGeometry(0.05, 12, 8), M(0xffd98a, { emissive: 0xffaa33, emissiveIntensity: 1 }));
      luz.position.set(-1.55 + i * 0.31, 3.52, 1.2); g.add(luz); this.luces.push(luz);
    }

    // --- Focos internos (iluminan los premios con el tinte del tema) ---
    for (const sx of [-1, 1]) {
      const spot = new THREE.PointLight(T.spot, 6, 4, 2);
      spot.position.set(sx * 0.8, 2.7, 0.2); g.add(spot);
    }

    // --- Rieles ---
    for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(3.1, 0.07, 0.09), M(0x6e655c, { metalness: 0.6, roughness: 0.3 })), 0, 2.92, s * 0.85));

    // --- Carro + ascensor + garra cromada ---
    this.carro = new THREE.Group();
    this.carro.add(at(mesh(new THREE.BoxGeometry(0.16, 0.08, 1.85), M(metal, { metalness: 0.7, roughness: 0.3 })), 0, 0.06, 0));
    this.carro.add(mesh(new THREE.BoxGeometry(0.32, 0.2, 0.32), M(T.accent, { metalness: 0.4, roughness: 0.35 })));

    this.lift = new THREE.Group();
    this.lift.add(mesh(new THREE.SphereGeometry(0.13, 16, 12), M(metal, { metalness: 0.85, roughness: 0.18 })));
    this.lift.add(at(mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.12, 16), M(metal, { metalness: 0.85, roughness: 0.18 })), 0, 0.08, 0));
    this.fingers = [];
    for (let i = 0; i < 3; i++) {
      const dedo = new THREE.Group(); dedo.rotation.y = (i / 3) * Math.PI * 2;
      const hinge = new THREE.Group();
      const seg1 = mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.46, 8), M(0xdfe4e8, { metalness: 0.85, roughness: 0.15 }));
      seg1.position.set(0, -0.2, 0.12); seg1.rotation.x = 0.45; hinge.add(seg1);
      const seg2 = mesh(new THREE.CylinderGeometry(0.024, 0.012, 0.34, 8), M(0xdfe4e8, { metalness: 0.85, roughness: 0.15 }));
      seg2.position.set(0, -0.5, 0.19); seg2.rotation.x = -0.35; hinge.add(seg2);
      const tip = mesh(new THREE.ConeGeometry(0.02, 0.08, 8), M(T.accent, { metalness: 0.6, roughness: 0.3 }));
      tip.position.set(0, -0.66, 0.26); tip.rotation.x = Math.PI; hinge.add(tip);
      dedo.add(hinge); this.lift.add(dedo); this.fingers.push(hinge);
    }
    this.restY = -0.25; this.downY = -1.12; this.lift.position.y = this.restY;
    this.carro.add(this.lift);

    this.cable = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 6), M(0x33291f));
    this.carro.add(this.cable); this._updateCable();
    this.carro.position.set(0, 2.92, 0); g.add(this.carro);

    // --- Mira proyectada + línea guía ---
    this.marker = new THREE.Group();
    this.markerRing = mesh(new THREE.RingGeometry(0.22, 0.29, 32), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 1, opacity: 0.9 }));
    this.markerRing.material.transparent = true; this.markerRing.rotation.x = -Math.PI / 2; this.marker.add(this.markerRing);
    const cross = mesh(new THREE.RingGeometry(0.02, 0.05, 16), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8, roughness: 1 }));
    cross.rotation.x = -Math.PI / 2; this.marker.add(cross);
    this.marker.position.y = this.floorY + 0.02; g.add(this.marker);

    this.guide = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 1, opacity: 0.3 }));
    this.guide.material.transparent = true; g.add(this.guide);

    this.grabRadius = 0.42; this.sweetRadius = 0.20;
  }

  _updateCable() {
    const len = Math.max(0.05, -this.lift.position.y);
    this.cable.scale.y = len; this.cable.position.y = this.lift.position.y / 2;
  }

  async addPrize(fig, getModel, x, z) {
    const obj = await getModel(fig);
    const inst = SkeletonUtils.clone(obj);
    inst.scale.multiplyScalar(0.44);
    inst.position.set(x, this.floorY, z);
    inst.rotation.y = Math.random() * Math.PI * 2;
    inst.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.group.add(inst);
    const ring = mesh(new THREE.RingGeometry(0.24, 0.3, 28), M(0xffffff, { emissive: 0x888888, emissiveIntensity: 0.4, roughness: 1, opacity: 0.5 }));
    ring.material.transparent = true; ring.rotation.x = -Math.PI / 2; ring.position.set(x, this.floorY + 0.015, z);
    this.group.add(ring);
    this.prizes.push({ obj: inst, fig, ring });
  }

  clearPrizes() {
    for (const p of this.prizes) { this.group.remove(p.obj); this.group.remove(p.ring); }
    this.prizes = [];
  }

  _tween(dur, onUpdate, ease = t => 1 - Math.pow(1 - t, 3)) {
    return new Promise(res => this.tweens.push({ t: 0, dur, onUpdate, ease, res }));
  }

  setMove(axis, v) { this.move[axis] = v; }
  stopMove() { this.move.x = 0; this.move.z = 0; }

  nearestPrize() {
    const cx = this.carro.position.x, cz = this.carro.position.z;
    let best = null, bestD = Infinity;
    for (const p of this.prizes) {
      const d = Math.hypot(p.obj.position.x - cx, p.obj.position.z - cz);
      if (d < bestD) { bestD = d; best = p; }
    }
    return { best, dist: bestD };
  }

  async drop(onResult) {
    if (this.state !== 'idle') return;
    this.state = 'dropping'; this.stopMove();
    if (this.pushbtn) this.pushbtn.position.y -= 0.02;

    await this._tween(800, e => { this.lift.position.y = this.restY + (this.downY - this.restY) * e; this._updateCable(); }, t => t * t);
    await this._closeFingers(0.6);

    const { best, dist } = this.nearestPrize();
    let grabbed = null;
    if (best && dist < this.grabRadius) {
      const prob = dist < this.sweetRadius ? 0.96 : Math.max(0.3, 0.96 - (dist - this.sweetRadius) * 2.4);
      if (Math.random() < prob) grabbed = best;
    }
    if (grabbed) {
      this.lift.add(grabbed.obj);
      grabbed.obj.position.set(0, -0.95, 0); grabbed.obj.rotation.z = 0.1;
      this.group.remove(grabbed.ring);
    }

    await this._tween(800, e => { this.lift.position.y = this.downY + (this.restY - this.downY) * e; this._updateCable(); });
    if (this.pushbtn) this.pushbtn.position.y += 0.02;

    if (!grabbed) { await this._closeFingers(0); this.state = 'idle'; onResult && onResult({ caught: false, reason: 'miss' }); return; }

    const willSlip = dist > this.sweetRadius + 0.08 && Math.random() < 0.28;
    const slipAt = 0.35 + Math.random() * 0.4;
    const sx = this.carro.position.x, sz = this.carro.position.z;
    let slipped = false;
    await this._tween(1200, e => {
      this.carro.position.x = sx + (this.chutePos.x - sx) * e;
      this.carro.position.z = sz + (this.chutePos.z - sz) * e;
      if (willSlip && !slipped && e > slipAt) { slipped = true; this._dropOnFloor(grabbed, this.carro.position.x, this.carro.position.z); }
    });

    if (slipped) { await this._closeFingers(0); this.state = 'idle'; onResult && onResult({ caught: false, reason: 'slip' }); return; }

    await this._closeFingers(0);
    const world = new THREE.Vector3();
    grabbed.obj.getWorldPosition(world); this.group.attach(grabbed.obj);
    await this._tween(520, e => {
      grabbed.obj.position.y = world.y - (world.y - 0.5) * e;
      grabbed.obj.scale.setScalar(0.44 * (1 - e * 0.5));
    }, t => t * t);
    this.group.remove(grabbed.obj);
    this.prizes.splice(this.prizes.indexOf(grabbed), 1);
    this.state = 'idle';
    onResult && onResult({ caught: true, fig: grabbed.fig, remaining: this.prizes.length });
  }

  _dropOnFloor(p, x, z) {
    const world = new THREE.Vector3(); p.obj.getWorldPosition(world); this.group.attach(p.obj);
    const fx = THREE.MathUtils.clamp(x + (Math.random() - 0.5) * 0.4, this.bounds.minX, this.bounds.maxX);
    const fz = THREE.MathUtils.clamp(z + (Math.random() - 0.5) * 0.4, this.bounds.minZ, this.bounds.maxZ);
    const y0 = world.y;
    this._tween(420, e => {
      p.obj.position.x = world.x + (fx - world.x) * e;
      p.obj.position.z = world.z + (fz - world.z) * e;
      p.obj.position.y = y0 - (y0 - this.floorY) * (e * e);
    }).then(() => this._tween(240, e => { p.obj.position.y = this.floorY + Math.sin(e * Math.PI) * 0.1; }))
      .then(() => { p.obj.rotation.z = (Math.random() - 0.5) * 0.3; p.ring.position.set(p.obj.position.x, this.floorY + 0.015, p.obj.position.z); this.group.add(p.ring); });
  }

  _closeFingers(target) {
    const starts = this.fingers.map(f => f.rotation.x);
    return this._tween(300, e => { this.fingers.forEach((f, i) => { f.rotation.x = starts[i] + (target - starts[i]) * e; }); });
  }

  update(dt, active) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i]; tw.t += dt * 1000;
      const k = Math.min(1, tw.t / tw.dur); tw.onUpdate(tw.ease(k), k);
      if (k >= 1) { this.tweens.splice(i, 1); tw.res(); }
    }
    this._lt = (this._lt || 0) + dt;
    for (let i = 0; i < this.luces.length; i++) this.luces[i].material.emissiveIntensity = 0.7 + Math.sin(this._lt * 3 + i) * 0.3;
    this.chuteRim.material.emissiveIntensity = 0.35 + Math.sin(this._lt * 2) * 0.15;

    if (!active) { this.marker.visible = false; this.guide.visible = false; return; }
    this.marker.visible = true; this.guide.visible = true;

    if (this.state === 'idle') {
      const sp = 1.4 * dt;
      this.carro.position.x = THREE.MathUtils.clamp(this.carro.position.x + this.move.x * sp, this.bounds.minX, this.bounds.maxX);
      this.carro.position.z = THREE.MathUtils.clamp(this.carro.position.z + this.move.z * sp, this.bounds.minZ, this.bounds.maxZ);
    }
    // joystick reacciona al movimiento
    if (this.joyball) { this.joyball.position.x = -0.32 + this.move.x * 0.05; this.joyball.position.z = 1.16 - this.move.z * 0.05; }

    const cx = this.carro.position.x, cz = this.carro.position.z;
    this.marker.position.x = cx; this.marker.position.z = cz;
    const topY = this.carro.position.y + this.lift.position.y - 0.6, botY = this.floorY + 0.02;
    this.guide.position.set(cx, (topY + botY) / 2, cz); this.guide.scale.y = Math.max(0.05, topY - botY);

    const { best, dist } = this.nearestPrize();
    let aligned = false, sweet = false;
    if (best && dist < this.grabRadius) { aligned = true; sweet = dist < this.sweetRadius; }
    const col = sweet ? new THREE.Color(0x39d98a) : aligned ? new THREE.Color(0xffd24d) : new THREE.Color(0xffffff);
    this.markerRing.material.color.copy(col); this.markerRing.material.emissive.copy(col);
    this.markerRing.material.emissiveIntensity = aligned ? 0.9 + Math.sin(this._lt * 8) * 0.3 : 0.5;
    for (const p of this.prizes) {
      const on = p === best && aligned;
      p.ring.material.emissive.setHex(sweet && on ? 0x39d98a : on ? 0xffd24d : 0x888888);
      p.ring.material.emissiveIntensity = on ? 0.9 : 0.35; p.ring.material.opacity = on ? 0.85 : 0.4;
    }
  }
}
