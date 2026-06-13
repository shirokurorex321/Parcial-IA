// ============================================================
// GACHA ARCADE STUDIO — motor principal (modelos 3D reales)
// ============================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { FIGURAS, RAREZAS, MAQUINAS, figuraPorId, figurasDeMaquina } from './data.js';
import { loadModel, getModelClone } from './loader.js';
import { ClawGame } from './clawgame.js';
import { buildGashapon, buildUfoCatcher, buildTripleClaw, buildKuji } from './machines.js';

// ------------------------------------------------------------
// Estado
// ------------------------------------------------------------
let modo = 'explorar';
let figuraActual = FIGURAS[0];
let autoRotar = true;
let wireframe = false;
let compareA = null, compareB = null;
const juegos = {};            // id de máquina -> ClawGame
let maqActual = MAQUINAS[0].id;
let juego = null;             // máquina activa
const atrapadas = [];
const move = { x: 0, z: 0 };
const thumbs = {};
let displayObj = null;        // objeto mostrado en el pedestal
let mixer = null;             // animación del modelo actual

// ------------------------------------------------------------
// Renderer / escena
// ------------------------------------------------------------
const canvas = document.getElementById('canvas3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a1d15);
scene.fog = new THREE.Fog(0x2a1d15, 14, 30);

// Entorno PBR (ilumina los materiales reales con reflejos suaves de estudio)
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.5).texture;

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 1.6, 4.4);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.05, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.56;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.4;

// ---- Luces cálidas ----
scene.add(new THREE.AmbientLight(0xffe6c8, 0.35));
scene.add(new THREE.HemisphereLight(0xfff2dd, 0x4a2f1d, 0.5));
const keyLight = new THREE.DirectionalLight(0xfff0dc, 2.1);
keyLight.position.set(3, 7, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -6; keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 8; keyLight.shadow.camera.bottom = -2;
keyLight.shadow.bias = -0.0004;
scene.add(keyLight);
const warm1 = new THREE.PointLight(0xff9a4d, 16, 16); warm1.position.set(-3.5, 3.6, 2); scene.add(warm1);
const warm2 = new THREE.PointLight(0xffd98a, 12, 16); warm2.position.set(3.5, 3.4, -2.5); scene.add(warm2);

// ---- Piso de madera ----
function woodTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7a5536'; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.08})`; ctx.fillRect(0, y, 256, 2);
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = `rgba(${90 + Math.random() * 40},${55 + Math.random() * 25},30,0.25)`;
      ctx.lineWidth = 1 + Math.random(); ctx.beginPath();
      const yy = y + 4 + Math.random() * 26;
      ctx.moveTo(0, yy); ctx.bezierCurveTo(80, yy + (Math.random() - 0.5) * 6, 170, yy + (Math.random() - 0.5) * 6, 256, yy); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(9, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const piso = new THREE.Mesh(new THREE.CircleGeometry(16, 48),
  new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.75, metalness: 0.05 }));
piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);

const alfombra = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48),
  new THREE.MeshStandardMaterial({ color: 0x9e2f27, roughness: 0.9 }));
alfombra.rotation.x = -Math.PI / 2; alfombra.position.y = 0.012; alfombra.receiveShadow = true; scene.add(alfombra);
const borde = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.45, 48),
  new THREE.MeshStandardMaterial({ color: 0xe8a020, roughness: 0.7, metalness: 0.2 }));
borde.rotation.x = -Math.PI / 2; borde.position.y = 0.013; scene.add(borde);

// ---- Lámparas de papel ----
function lampara(x, z, y, color) {
  const g = new THREE.Group();
  const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 6 - y, 6), new THREE.MeshStandardMaterial({ color: 0x3a2a1d }));
  cuerda.position.y = y + (6 - y) / 2; g.add(cuerda);
  const globo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.6 }));
  globo.scale.y = 1.25; globo.position.y = y; g.add(globo);
  for (const s of [-1, 1]) {
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 14), new THREE.MeshStandardMaterial({ color: 0x3a2a1d }));
    tapa.position.y = y + s * 0.4; g.add(tapa);
  }
  g.position.set(x, 0, z); scene.add(g);
}
lampara(-2.6, 1.6, 3.9, 0xe84545); lampara(2.8, 1.2, 4.1, 0xfff1d6);
lampara(-3.4, -2.4, 4.2, 0xfff1d6); lampara(3.2, -2.6, 3.8, 0xe84545); lampara(0, -4.4, 4.4, 0xffc83d);

// ---- Guirnalda ----
const bombillos = [];
for (let i = 0; i < 16; i++) {
  const ang = (i / 16) * Math.PI * 2;
  const colores = [0xffd98a, 0xff8a6a, 0xfff3c4, 0xffb56a];
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8),
    new THREE.MeshStandardMaterial({ color: colores[i % 4], emissive: colores[i % 4], emissiveIntensity: 0.9 }));
  b.position.set(Math.sin(ang) * 5.6, 4.3 + Math.sin(ang * 3) * 0.25, Math.cos(ang) * 5.6);
  scene.add(b); bombillos.push(b);
}

// ---- Máquinas decorativas alrededor ----
for (const [builder, x, z] of [[buildGashapon, -5.0, -4.0], [buildUfoCatcher, 5.2, -3.6], [buildTripleClaw, -6.0, 0.8], [buildKuji, 6.2, 1.4]]) {
  const { group } = builder(); group.position.set(x, 0, z); group.rotation.y = Math.atan2(-x, -z); scene.add(group);
}

// ---- Pedestal ----
const pedestal = new THREE.Group();
const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.24, 48),
  new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.5 }));
pedBase.position.y = 0.12; pedBase.receiveShadow = pedBase.castShadow = true; pedestal.add(pedBase);
const pedAro = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.04, 12, 64),
  new THREE.MeshStandardMaterial({ color: 0xe8a020, emissive: 0xc97e10, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 }));
pedAro.rotation.x = Math.PI / 2; pedAro.position.y = 0.22; pedestal.add(pedAro);
const pedBulbs = [];
for (let i = 0; i < 10; i++) {
  const ang = (i / 10) * Math.PI * 2;
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc24d, emissiveIntensity: 1 }));
  b.position.set(Math.sin(ang) * 1.22, 0.26, Math.cos(ang) * 1.22); pedestal.add(b); pedBulbs.push(b);
}
scene.add(pedestal);

const figHolder = new THREE.Group(); figHolder.position.y = 0.24; scene.add(figHolder);
const machineHolder = new THREE.Group(); scene.add(machineHolder);

// ------------------------------------------------------------
// Mostrar figura en el pedestal (carga diferida con progreso)
// ------------------------------------------------------------
let loadToken = 0;
async function mostrarFigura(fig) {
  const token = ++loadToken;
  figHolder.clear();
  if (mixer) { mixer.stopAllAction(); mixer = null; }
  displayObj = null;
  setSpinner(true, fig);
  try {
    const { object, animations } = await loadModel(fig, p => setSpinner(true, fig, p));
    if (token !== loadToken) return;       // cambió de figura mientras cargaba
    displayObj = object;
    figHolder.add(object);
    if (fig.animado && animations && animations.length) {
      mixer = new THREE.AnimationMixer(object);
      mixer.clipAction(animations[0]).play();
    }
    applyWireframe();
    generarThumb(fig);                      // genera miniatura ahora que está cargado
  } catch (e) {
    console.error('Error cargando', fig.id, e);
    toast('No se pudo cargar ' + fig.nombre);
  } finally {
    if (token === loadToken) setSpinner(false);
  }
}

function applyWireframe() {
  if (!displayObj) return;
  displayObj.traverse(o => {
    if (o.isMesh && o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => { m.wireframe = wireframe; });
    }
  });
}

const spinner = document.getElementById('spinner');
function setSpinner(on, fig, p) {
  if (!on) { spinner.classList.add('hidden'); return; }
  spinner.classList.remove('hidden');
  spinner.querySelector('.sp-name').textContent = fig ? fig.nombre : '';
  spinner.querySelector('.sp-pct').textContent = p ? Math.round(p * 100) + '%' : 'cargando…';
}

// ------------------------------------------------------------
// JUEGO
// ------------------------------------------------------------
const SLOTS = [[-1.05, -0.45], [-1.0, 0.4], [-0.35, 0.0], [0.3, 0.45], [0.35, -0.5], [1.0, 0.35], [0.65, -0.15]];

function getJuego(id) {
  if (!juegos[id]) {
    const theme = MAQUINAS.find(m => m.id === id);
    const j = new ClawGame(theme);
    j.group.visible = false;
    machineHolder.add(j.group);
    juegos[id] = j;
  }
  return juegos[id];
}

async function iniciarJuego() {
  juego = getJuego(maqActual);
  for (const id in juegos) juegos[id].group.visible = (id === maqActual);
  if (juego.prizes.length === 0) await rellenarPremios(juego, maqActual);
  renderInfo();
}

async function rellenarPremios(j, maqId) {
  j.clearPrizes();
  const pool = [...figurasDeMaquina(maqId)].sort(() => Math.random() - 0.5).slice(0, Math.min(7, SLOTS.length));
  const slots = [...SLOTS].sort(() => Math.random() - 0.5);
  for (let i = 0; i < pool.length; i++) {
    const [sx, sz] = slots[i % slots.length];
    await j.addPrize(pool[i], async f => (await loadModel(f)).object,
      sx + (Math.random() - 0.5) * 0.1, sz + (Math.random() - 0.5) * 0.08);
  }
}

function cambiarMaquina(id) {
  if (id === maqActual) return;
  maqActual = id;
  iniciarJuego();
  buildMachineSelector();
}

async function atrapar() {
  if (!juego || modo !== 'jugar' || juego.state !== 'idle') return;
  const btn = document.getElementById('btnAtrapar'); btn.disabled = true;
  const jugada = juego;
  await jugada.drop(res => {
    if (res.caught) {
      atrapadas.push(res.fig.id);
      document.getElementById('catchCount').textContent = atrapadas.length;
      mostrarPremio(res.fig);
      if (res.remaining === 0) { toast('¡Vaciaste la máquina! 🎊 Recargando…'); setTimeout(() => rellenarPremios(jugada, maqActual), 1000); }
    } else if (res.reason === 'slip') toast('¡Se resbaló de la garra! 😅');
    else toast('La garra volvió vacía… ¡apunta al aro verde! 🎯');
    renderInfo();
  });
  btn.disabled = false;
}

// Selector de máquinas (pills arriba del visor)
function buildMachineSelector() {
  const sel = document.getElementById('machineSelect');
  sel.innerHTML = '';
  for (const m of MAQUINAS) {
    const b = document.createElement('button');
    b.className = 'maq-pill' + (m.id === maqActual ? ' active' : '');
    b.style.setProperty('--mc', '#' + m.color.toString(16).padStart(6, '0'));
    b.innerHTML = `<span class="maq-jp">${m.jp}</span> ${m.name}`;
    b.addEventListener('click', () => cambiarMaquina(m.id));
    sel.appendChild(b);
  }
}

function mostrarPremio(fig) {
  const r = RAREZAS[fig.rareza];
  document.getElementById('prizeEmoji').textContent = fig.emoji;
  const rarEl = document.getElementById('prizeRarity');
  rarEl.textContent = `${r.estrellas}  ${r.nombre.toUpperCase()}`; rarEl.style.color = r.color;
  document.getElementById('prizeName').textContent = fig.nombre;
  document.getElementById('prizeSerie').textContent = `${fig.japones} · ${fig.serie}`;
  document.getElementById('prizeModal').classList.remove('hidden');
  document.getElementById('btnVerPremio').onclick = () => {
    document.getElementById('prizeModal').classList.add('hidden');
    cambiarModo('explorar'); seleccionarFigura(fig.id);
  };
}
document.getElementById('btnCerrarPremio').addEventListener('click', () => document.getElementById('prizeModal').classList.add('hidden'));

// Controles del juego
function setDir(dir, on) {
  if (dir === 'left') move.x = on ? -1 : (move.x === -1 ? 0 : move.x);
  if (dir === 'right') move.x = on ? 1 : (move.x === 1 ? 0 : move.x);
  if (dir === 'up') move.z = on ? -1 : (move.z === -1 ? 0 : move.z);
  if (dir === 'down') move.z = on ? 1 : (move.z === 1 ? 0 : move.z);
  if (juego) { juego.setMove('x', move.x); juego.setMove('z', move.z); }
}
document.querySelectorAll('.dpad-btn').forEach(b => {
  const dir = b.dataset.dir;
  const on = e => { e.preventDefault(); b.classList.add('pressed'); setDir(dir, true); };
  const off = () => { b.classList.remove('pressed'); setDir(dir, false); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off);
});
document.getElementById('btnAtrapar').addEventListener('click', atrapar);
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
window.addEventListener('keydown', e => {
  if (modo !== 'jugar') return;
  if (KEYS[e.code]) { e.preventDefault(); setDir(KEYS[e.code], true); }
  if (e.code === 'Space') { e.preventDefault(); atrapar(); }
});
window.addEventListener('keyup', e => { if (KEYS[e.code]) setDir(KEYS[e.code], false); });

// ------------------------------------------------------------
// Comparador
// ------------------------------------------------------------
let cmp = null;
function setupCompareScene(el) {
  const r = new THREE.WebGLRenderer({ canvas: el, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  const s = new THREE.Scene(); s.background = new THREE.Color(0x342419);
  s.environment = scene.environment;
  s.add(new THREE.AmbientLight(0xffe6c8, 0.4));
  const d = new THREE.DirectionalLight(0xfff0dc, 2); d.position.set(3, 5, 4); s.add(d);
  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 50); cam.position.set(0, 1.4, 4);
  const ctrl = new OrbitControls(cam, el); ctrl.target.set(0, 1, 0); ctrl.enableDamping = true; ctrl.autoRotate = true; ctrl.autoRotateSpeed = 1.8;
  const holder = new THREE.Group(); s.add(holder);
  return { r, s, cam, ctrl, holder };
}
function ensureCompare() {
  if (!cmp) cmp = { A: setupCompareScene(document.getElementById('canvasA')), B: setupCompareScene(document.getElementById('canvasB')) };
}
async function setCompareFig(slot, fig) {
  ensureCompare();
  const pane = cmp[slot]; pane.holder.clear();
  document.getElementById('compareLabel' + slot).textContent = fig ? `${fig.emoji} ${fig.nombre}` : '— elige en la lista —';
  if (fig) { const clone = SkeletonUtils.clone((await loadModel(fig)).object); pane.holder.add(clone); }
}
function resizeCompare() {
  if (!cmp) return;
  for (const k of ['A', 'B']) {
    const c = cmp[k].r.domElement, w = c.clientWidth, h = c.clientHeight;
    if (w && h) { cmp[k].r.setSize(w, h, false); cmp[k].cam.aspect = w / h; cmp[k].cam.updateProjectionMatrix(); }
  }
}

// ------------------------------------------------------------
// Miniaturas (render del modelo real, una vez cargado)
// ------------------------------------------------------------
let thumbRenderer = null;
function generarThumb(fig) {
  if (thumbs[fig.id]) return;
  if (!loadModel(fig)) return;
  loadModel(fig).then(({ object }) => {
    if (!thumbRenderer) {
      const off = document.createElement('canvas');
      thumbRenderer = new THREE.WebGLRenderer({ canvas: off, antialias: true, preserveDrawingBuffer: true, alpha: true });
      thumbRenderer.setSize(256, 256, false);
      thumbRenderer.outputColorSpace = THREE.SRGBColorSpace; thumbRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    }
    const s = new THREE.Scene(); s.environment = scene.environment;
    s.add(new THREE.AmbientLight(0xffffff, 0.6));
    const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(2, 4, 3); s.add(d);
    const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 50); cam.position.set(0, 1.25, 3.2); cam.lookAt(0, 1, 0);
    const clone = SkeletonUtils.clone(object); clone.rotation.y = -0.5; s.add(clone);
    thumbRenderer.render(s, cam);
    thumbs[fig.id] = thumbRenderer.domElement.toDataURL('image/png');
    document.querySelectorAll(`[data-thumb="${fig.id}"]`).forEach(el => el.innerHTML = `<img src="${thumbs[fig.id]}" alt="">`);
  });
}

// ------------------------------------------------------------
// Exportar / capturar
// ------------------------------------------------------------
function descargar(nombre, url) { const a = document.createElement('a'); a.href = url; a.download = nombre; a.click(); }
function capturaActual() { renderer.render(scene, camera); descargar(`captura-${figuraActual.id}.png`, canvas.toDataURL('image/png')); toast('📸 Captura guardada'); }
async function capturaFigura(id) {
  const fig = figuraPorId(id);
  const { object } = await loadModel(fig);
  const off = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas: off, antialias: true, preserveDrawingBuffer: true });
  r.setSize(1024, 1024, false); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf6e9d2); s.environment = scene.environment;
  s.add(new THREE.AmbientLight(0xffffff, 0.6)); const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(2, 4, 3); s.add(d);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 50); cam.position.set(0, 1.25, 3.3); cam.lookAt(0, 1, 0);
  const clone = SkeletonUtils.clone(object); clone.rotation.y = -0.4; s.add(clone);
  r.render(s, cam); descargar(`figura-${id}.png`, off.toDataURL('image/png')); r.dispose(); toast('📸 Captura PNG descargada');
}
async function exportarGLB(id) {
  const fig = figuraPorId(id);
  const { object } = await loadModel(fig);
  new GLTFExporter().parse(object, result => {
    descargar(`${id}.glb`, URL.createObjectURL(new Blob([result], { type: 'model/gltf-binary' })));
    toast('⬇️ Modelo GLB descargado');
  }, err => { console.error(err); toast('Error al exportar'); }, { binary: true });
}

// ------------------------------------------------------------
// UI
// ------------------------------------------------------------
function renderLista() {
  const list = document.getElementById('figList'); list.innerHTML = '';
  for (const f of FIGURAS) {
    const r = RAREZAS[f.rareza];
    const card = document.createElement('div');
    card.className = 'fig-card' + (f.id === figuraActual.id && modo !== 'comparar' ? ' active' : '');
    if (modo === 'comparar') { if (compareA?.id === f.id) card.classList.add('compare-a'); if (compareB?.id === f.id) card.classList.add('compare-b'); }
    card.innerHTML = `
      <div class="fig-thumb" data-thumb="${f.id}">${thumbs[f.id] ? `<img src="${thumbs[f.id]}" alt="">` : f.emoji}</div>
      <div class="fig-meta">
        <div class="fig-name">${f.nombre}</div>
        <div class="fig-jp">${f.japones}</div>
        <div class="fig-stars" style="color:${r.color}">${r.estrellas}</div>
      </div>`;
    card.addEventListener('click', () => {
      if (modo === 'comparar') {
        if (!compareA || (compareA && compareB)) { compareA = f; compareB = null; }
        else if (compareA.id !== f.id) compareB = f;
        setCompareFig('A', compareA); setCompareFig('B', compareB);
        renderLista(); renderInfoComparar(); requestAnimationFrame(resizeCompare);
      } else seleccionarFigura(f.id);
    });
    list.appendChild(card);
  }
}

function seleccionarFigura(id) {
  figuraActual = figuraPorId(id);
  if (modo === 'explorar') mostrarFigura(figuraActual);
  renderLista(); renderInfo();
}

function renderInfo() {
  const f = figuraActual, r = RAREZAS[f.rareza];
  const el = document.getElementById('infoContent');
  if (modo === 'comparar') return renderInfoComparar();

  if (modo === 'jugar') {
    const maq = MAQUINAS.find(m => m.id === maqActual);
    const dentro = juego ? juego.prizes : [];
    el.innerHTML = `
      <div class="info-emoji">🕹️</div>
      <div class="info-name">${maq.name}</div>
      <div class="info-jp">${maq.jp} · ¡Tú controlas la garra!</div>
      <p class="info-desc">${maq.desc}<br><br>Mueve la grúa con las <b>flechas</b> o el D-pad. Cuando el <b>aro de luz</b> del piso se pone <b style="color:#39d98a">verde</b>, estás centrado sobre una figura: pulsa <b>ATRAPAR</b> (o Espacio). ¡Cambia de máquina arriba!</p>
      <div class="ficha"><h3>🧸 Figuras en esta máquina</h3>
        ${dentro.length ? dentro.map(p => `<div class="ficha-row"><b>${p.fig.emoji} ${p.fig.nombre}</b><span style="color:${RAREZAS[p.fig.rareza].color}">${RAREZAS[p.fig.rareza].estrellas}</span></div>`).join('') : '<div class="ficha-row"><b>Recargando…</b></div>'}
      </div>
      <div class="ficha"><h3>🏆 Tu colección (${atrapadas.length})</h3>
        ${atrapadas.length ? [...new Set(atrapadas)].map(id => { const fig = figuraPorId(id); const n = atrapadas.filter(x => x === id).length; return `<div class="ficha-row"><b>${fig.emoji} ${fig.nombre}</b><span>×${n}</span></div>`; }).join('') : '<div class="ficha-row"><b>Aún no atrapas ninguna. ¡Tú puedes!</b></div>'}
      </div>`;
    return;
  }

  // Explorar
  el.innerHTML = `
    <div class="info-emoji">${f.emoji}</div>
    <div class="info-name">${f.nombre}</div>
    <div class="info-jp">${f.japones}</div>
    <span class="info-rarity" style="color:${r.color}; background:${r.color}18; border:2px solid ${r.color}55">${r.estrellas} ${r.nombre.toUpperCase()}</span>
    <p class="info-desc">${f.desc}</p>
    <div class="ficha"><h3>Ficha técnica</h3>
      <div class="ficha-row"><b>Serie</b><span>${f.serie}</span></div>
      <div class="ficha-row"><b>Año</b><span>${f.anio}</span></div>
      <div class="ficha-row"><b>Material</b><span>${f.material}</span></div>
      <div class="ficha-row"><b>Altura</b><span>${f.altura}</span></div>
      <div class="ficha-row"><b>Fabricante</b><span>${f.fabricante}</span></div>
      <div class="ficha-row"><b>Modelo 3D</b><span>${f.file}${f.vrm ? ' (VRM)' : ''}</span></div>
    </div>
    <div class="maquina-card"><h3>💡 Modelo 3D real</h3>
      <p>Esta figura es un modelo 3D real cargado desde un archivo <code>.glb${f.vrm ? '/.vrm' : ''}</code>${f.animado ? ', con animación incluida' : ''}. Usa <b>Wireframe</b> para ver su malla y <b>GLB</b> para descargarlo.</p>
    </div>`;
}

function renderInfoComparar() {
  const el = document.getElementById('infoContent');
  if (!compareA || !compareB) {
    el.innerHTML = `<div class="info-emoji">⚖️</div><div class="info-name">Comparador</div>
      <p class="compare-hint">Elige <b style="color:var(--azul)">dos figuras</b> en la lista para verlas lado a lado.<br><br>
      ${compareA ? `Primera: <b>${compareA.emoji} ${compareA.nombre}</b>. Ahora la segunda.` : 'Elige la primera.'}</p>`;
    return;
  }
  const a = compareA, b = compareB, ra = RAREZAS[a.rareza], rb = RAREZAS[b.rareza];
  el.innerHTML = `<div class="info-emoji">⚖️</div><div class="info-name">Comparación</div>
    <table class="compare-table">
      <tr><td></td><td>${a.emoji} ${a.nombre}</td><td>${b.emoji} ${b.nombre}</td></tr>
      <tr><td>Rareza</td><td style="color:${ra.color}">${ra.nombre}</td><td style="color:${rb.color}">${rb.nombre}</td></tr>
      <tr><td>Serie</td><td>${a.serie}</td><td>${b.serie}</td></tr>
      <tr><td>Año</td><td>${a.anio}</td><td>${b.anio}</td></tr>
      <tr><td>Material</td><td>${a.material}</td><td>${b.material}</td></tr>
      <tr><td>Altura</td><td>${a.altura}</td><td>${b.altura}</td></tr>
      <tr><td>Fabricante</td><td>${a.fabricante}</td><td>${b.fabricante}</td></tr>
    </table><p class="compare-hint">Haz clic en otra figura para reiniciar.</p>`;
}

function renderBiblioteca() {
  const grid = document.getElementById('libGrid'); grid.innerHTML = '';
  for (const f of FIGURAS) {
    const r = RAREZAS[f.rareza];
    const card = document.createElement('div'); card.className = 'lib-card';
    card.innerHTML = `
      <div class="lib-thumb" data-thumb="${f.id}">${thumbs[f.id] ? `<img src="${thumbs[f.id]}" alt="">` : f.emoji}</div>
      <h4>${f.nombre}</h4>
      <div class="lib-jp">${f.japones} · <span style="color:${r.color}">${r.estrellas}</span></div>
      <div class="lib-btns"><button data-glb="${f.id}">⬇️ GLB</button><button data-png="${f.id}">📸 PNG</button></div>`;
    grid.appendChild(card);
    generarThumb(f);
  }
  grid.querySelectorAll('[data-glb]').forEach(b => b.addEventListener('click', () => exportarGLB(b.dataset.glb)));
  grid.querySelectorAll('[data-png]').forEach(b => b.addEventListener('click', () => capturaFigura(b.dataset.png)));
}

// ------------------------------------------------------------
// Cambio de modo
// ------------------------------------------------------------
function cambiarModo(nuevo) {
  modo = nuevo;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.mode === nuevo));
  document.getElementById('library').classList.toggle('hidden', nuevo !== 'biblioteca');
  document.getElementById('compareWrap').classList.toggle('hidden', nuevo !== 'comparar');
  document.getElementById('gameControls').classList.toggle('hidden', nuevo !== 'jugar');
  document.getElementById('machineSelect').classList.toggle('hidden', nuevo !== 'jugar');
  document.getElementById('viewerControls').classList.toggle('hidden', nuevo === 'comparar' || nuevo === 'biblioteca' || nuevo === 'jugar');

  machineHolder.visible = nuevo === 'jugar';
  figHolder.visible = pedestal.visible = (nuevo === 'explorar');
  move.x = move.z = 0; if (juego) juego.stopMove();

  if (nuevo === 'explorar') { mostrarFigura(figuraActual); controls.target.set(0, 1.05, 0); camera.position.set(0, 1.6, 4.4); }
  else if (nuevo === 'jugar') { buildMachineSelector(); iniciarJuego(); controls.target.set(0, 1.55, 0); camera.position.set(0, 3.0, 6.7); }
  else if (nuevo === 'comparar') { ensureCompare(); setCompareFig('A', compareA); setCompareFig('B', compareB); requestAnimationFrame(resizeCompare); }
  else if (nuevo === 'biblioteca') renderBiblioteca();

  controls.autoRotate = autoRotar && nuevo === 'explorar';
  renderLista(); renderInfo();
}

// ------------------------------------------------------------
// Eventos
// ------------------------------------------------------------
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => cambiarModo(t.dataset.mode)));
document.getElementById('btnRotar').addEventListener('click', e => { autoRotar = !autoRotar; controls.autoRotate = autoRotar && modo === 'explorar'; e.currentTarget.classList.toggle('active', autoRotar); });
document.getElementById('btnWire').addEventListener('click', e => { wireframe = !wireframe; applyWireframe(); e.currentTarget.classList.toggle('active', wireframe); });
document.getElementById('btnCaptura').addEventListener('click', capturaActual);
document.getElementById('btnGLB').addEventListener('click', () => exportarGLB(figuraActual.id));

let toastTimer = null;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2600); }

// ------------------------------------------------------------
// Resize + loop
// ------------------------------------------------------------
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (w && h && (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio()))) {
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resizeCompare();
}
window.addEventListener('resize', resize);

let warmT = 0, lastNow = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - lastNow) / 1000, 0.05); lastNow = now;
  resize(); controls.update();
  if (mixer && modo === 'explorar') mixer.update(dt);

  warmT += dt;
  pedAro.material.emissiveIntensity = 0.45 + Math.sin(warmT * 2) * 0.15;
  for (let i = 0; i < pedBulbs.length; i++) pedBulbs[i].material.emissiveIntensity = 0.8 + Math.sin(warmT * 3 + i) * 0.35;
  for (let i = 0; i < bombillos.length; i++) bombillos[i].material.emissiveIntensity = 0.7 + Math.sin(warmT * 2.2 + i * 1.7) * 0.3;

  if (juego) juego.update(dt, modo === 'jugar');

  if (modo === 'comparar' && cmp) {
    cmp.A.ctrl.update(); cmp.B.ctrl.update();
    cmp.A.r.render(cmp.A.s, cmp.A.cam); cmp.B.r.render(cmp.B.s, cmp.B.cam);
  } else {
    renderer.render(scene, camera);
  }
}

// ------------------------------------------------------------
// Inicio
// ------------------------------------------------------------
function init() {
  renderLista(); renderInfo();
  mostrarFigura(figuraActual);
  resize(); requestAnimationFrame(loop);
  // precargar miniaturas en segundo plano
  let i = 0;
  const pre = () => { if (i < FIGURAS.length) { generarThumb(FIGURAS[i++]); setTimeout(pre, 350); } };
  setTimeout(pre, 800);
  setTimeout(() => { const l = document.getElementById('loader'); l.classList.add('fadeout'); setTimeout(() => l.remove(), 700); }, 1000);
}
init();
