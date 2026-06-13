// ============================================================
// GACHA ARCADE STUDIO — Colección de figuras (modelos 3D REALES)
// Cada figura apunta a un archivo .glb/.vrm en assets/models/
// `tune` ajusta escala/rotación/altura al normalizar.
// `maquina` indica en qué máquina del arcade aparece.
// ============================================================

export const RAREZAS = {
  comun:      { nombre: 'Común',      estrellas: '★☆☆☆☆', color: '#b08d5b', peso: 38 },
  raro:       { nombre: 'Raro',       estrellas: '★★☆☆☆', color: '#3a9bd9', peso: 28 },
  epico:      { nombre: 'Épico',      estrellas: '★★★☆☆', color: '#9b5cff', peso: 18 },
  legendario: { nombre: 'Legendario', estrellas: '★★★★☆', color: '#e8a020', peso: 11 },
  secreto:    { nombre: 'Secreto',    estrellas: '★★★★★', color: '#e0357a', peso: 5 }
};

// ------------------------------------------------------------
// MÁQUINAS del arcade — cada una con su tema visual y catálogo
// ------------------------------------------------------------
export const MAQUINAS = [
  {
    id: 'kawaii', name: 'KAWAII HEARTS', jp: 'カワイイ',
    color: 0xe85d8a, accent: 0xffd24d, accentHex: '#e85d8a', spot: 0xffe0ec,
    desc: 'Máquina de figuras kawaii: chicas adorables y tiernas.'
  },
  {
    id: 'battle', name: 'BATTLE LEGENDS', jp: 'バトル',
    color: 0x2f6fb0, accent: 0x6fd0ff, accentHex: '#2f6fb0', spot: 0xdcefff,
    desc: 'Máquina de acción: mechas, pilotos y heroínas de combate.'
  },
  {
    id: 'yokai', name: 'YOKAI & CO.', jp: '妖怪',
    color: 0x7a3fd4, accent: 0x9be870, accentHex: '#7a3fd4', spot: 0xe7dcff,
    desc: 'Máquina de rarezas: espíritus, criaturas y piezas únicas.'
  }
];
export const maquinaPorId = id => MAQUINAS.find(m => m.id === id);

// ------------------------------------------------------------
// FIGURAS — modelos 3D reales. Renombra/añade libremente.
// ------------------------------------------------------------
export const FIGURAS = [
  // ---------- 🌸 KAWAII HEARTS ----------
  {
    id: 'mahou', file: 'hitem-c.glb', maquina: 'kawaii',
    nombre: 'Hoshino Mahou', japones: '星野まほう', serie: 'Mahō Shōjo Dreams',
    rareza: 'raro', anio: 2025, material: 'Resina pintada a mano', altura: '18 cm',
    fabricante: 'Hitem Studio', emoji: '🌸', color: '#ff9ec4', tune: { rotY: 0 },
    desc: 'Chica mágica de vestido rosa acompañada de su slime guardián, sobre un pedestal de pétalos.'
  },
  {
    id: 'alice', file: 'kawaii22.glb', vrm: true, maquina: 'kawaii',
    nombre: 'Alice Yumemi', japones: 'アリス・ユメミ', serie: 'Fantasy Dolls',
    rareza: 'secreto', anio: 2025, material: 'Avatar VRM (MToon)', altura: 'Avatar digital',
    fabricante: 'VRoid', emoji: '🎀', color: '#6fa8d4', tune: { rotY: 0 },
    desc: 'Muñeca de fantasía con vestido azul estilo Alicia y largo cabello rubio. Avatar VRM con sombreado anime MToon.'
  },
  {
    id: 'casual', file: 'casual.glb', maquina: 'kawaii',
    nombre: 'Rin Casual', japones: 'リン', serie: 'City Pop Girls',
    rareza: 'comun', anio: 2024, material: 'PVC estilizado', altura: '16 cm',
    fabricante: 'Stylized Works', emoji: '👟', color: '#f4a07a', tune: { rotY: 0 },
    desc: 'Chica anime con outfit casual de calle, en estilo estilizado moderno.'
  },
  {
    id: 'animegirl2', file: 'animegirl2.glb', maquina: 'kawaii',
    nombre: 'Mika Hane', japones: 'ミカ', serie: 'City Pop Girls',
    rareza: 'raro', anio: 2024, material: 'PVC pintado', altura: '17 cm',
    fabricante: 'Stylized Works', emoji: '💫', color: '#c9a0ff', tune: { rotY: 0 },
    desc: 'Figura de chica anime con acabado limpio y pose elegante.'
  },
  {
    id: 'hana', file: 'girl-blender.glb', maquina: 'kawaii',
    nombre: 'Hana Mori', japones: 'ハナ', serie: 'Hanami Friends',
    rareza: 'comun', anio: 2024, material: 'Resina', altura: '15 cm',
    fabricante: 'Indie Maker', emoji: '🌷', color: '#ffb0c4', tune: { rotY: 0 },
    desc: 'Personaje anime hecho a mano por un artista indie. Sencilla pero llena de encanto.'
  },
  {
    id: 'aoba', file: 'hitem-a.glb', maquina: 'kawaii',
    nombre: 'Aoba Natsu', japones: '青葉なつ', serie: 'Summer Breeze',
    rareza: 'legendario', anio: 2025, material: 'Resina pintada a mano', altura: '22 cm',
    fabricante: 'Hitem Studio', emoji: '🌊', color: '#8a7cc4', tune: { rotY: 0 },
    desc: 'Chica de cabello plateado en traje de verano, descansando sobre un columpio de madera. Diorama detallado.'
  },

  // ---------- ⚔️ BATTLE LEGENDS ----------
  {
    id: 'valkyrie', file: 'valkyrie.glb', maquina: 'battle',
    nombre: 'Valkyria MK-V', japones: 'ヴァルキリー', serie: 'Mecha Wars',
    rareza: 'legendario', anio: 2025, material: 'ABS + die-cast', altura: '24 cm',
    fabricante: 'Mecha Garage', emoji: '⚙️', color: '#7fa8d4', tune: { rotY: 0 },
    desc: 'Unidad mecha valkyria de combate, con blindaje articulado y detalles metálicos.'
  },
  {
    id: 'rei', file: 'rei.glb', maquina: 'battle',
    nombre: 'Rei Ayanami', japones: '綾波レイ', serie: 'Eva Pilots',
    rareza: 'epico', anio: 2024, material: 'PVC escala 1/7', altura: '20 cm',
    fabricante: 'Eva Collection', emoji: '🩵', color: '#9fd6e8', tune: { rotY: 0 },
    desc: 'Piloto enigmática de cabello azul con uniforme escolar. Una figura de culto entre coleccionistas.'
  },
  {
    id: 'queen', file: 'queen.glb', maquina: 'battle',
    nombre: 'Reina Ivy', japones: 'アイビー女王', serie: 'Last Boss',
    rareza: 'legendario', anio: 2025, material: 'Resina premium', altura: '23 cm',
    fabricante: 'Boss Figures', emoji: '👑', color: '#7bbf6a', tune: { rotY: 0 },
    desc: 'La última jefa: una reina altiva de orgullo real. Figura imponente de la línea Last Boss.'
  },
  {
    id: 'android', file: 'kakeruze.glb', maquina: 'battle', animado: true,
    nombre: 'Unit-00 "Kakeru"', japones: 'ユニット・ゼロ', serie: 'Neo Tokyo 2099',
    rareza: 'comun', anio: 2025, material: 'Prototipo gris (sin pintar)', altura: '17 cm',
    fabricante: 'Mecha Garage', emoji: '🦾', color: '#aab0b8', tune: { rotY: 0 },
    desc: 'Prototipo de androide sin pintar en pose de acción. Incluye animación de movimiento.'
  },
  {
    id: 'dancer', file: 'dancer.glb', maquina: 'battle', animado: true,
    nombre: 'Iroha Step', japones: 'イロハ', serie: 'Idol Stage',
    rareza: 'epico', anio: 2025, material: 'Figura articulada', altura: '18 cm',
    fabricante: 'Stage Works', emoji: '🎤', color: '#ff8fb0', tune: { rotY: 0 },
    desc: 'Idol bailarina con varias animaciones de baile. La estrella del escenario.'
  },

  // ---------- 👹 YOKAI & CO. ----------
  {
    id: 'yokai', file: 'hitem-b.glb', maquina: 'yokai',
    nombre: 'Yokai Matsuri Set', japones: '妖怪まつりセット', serie: 'Yokai Parade',
    rareza: 'epico', anio: 2024, material: 'PVC sofubi', altura: '15 cm (set)',
    fabricante: 'Hitem Studio', emoji: '👺', color: '#7bbf6a', tune: { rotY: 0 },
    desc: 'Set de diorama con un grupo de pequeños yokai reunidos para el festival. ¡Encuentra a todos los espíritus!'
  },
  {
    id: 'tako', file: 'tako.glb', maquina: 'yokai',
    nombre: 'Tako-chan', japones: 'タコちゃん', serie: 'Konbini Snacks',
    rareza: 'comun', anio: 2023, material: 'PVC brillante', altura: '6 cm',
    fabricante: 'Oishii Goods', emoji: '🐙', color: '#ff6b9d', tune: { rotY: 0 },
    desc: 'Pulpito kawaii inspirado en las salchichas-pulpo de los bento japoneses.'
  },
  {
    id: 'diorama', file: 'diorama.glb', maquina: 'yokai',
    nombre: 'Escena Matsuri', japones: 'まつりの情景', serie: 'Dioramas',
    rareza: 'raro', anio: 2024, material: 'Diorama multi-pieza', altura: '20 cm',
    fabricante: 'Scene Craft', emoji: '🏮', color: '#e8a020', tune: { rotY: 0 },
    desc: 'Diorama complejo de muchas piezas que recrea una escena de festival anime.'
  },
  {
    id: 'kuro', file: 'blackbird.glb', maquina: 'yokai', animado: true,
    nombre: 'Kuro el Cuervo', japones: '黒ガラス', serie: 'Neverness',
    rareza: 'secreto', anio: 2025, material: 'Modelo animado', altura: '21 cm',
    fabricante: 'Neverness', emoji: '🪶', color: '#5a5a6a', tune: { rotY: 0 },
    desc: 'Criatura-cuervo animada de alas oscuras. La pieza SECRETA y más misteriosa del arcade.'
  }
];

export function figuraPorId(id) {
  return FIGURAS.find(f => f.id === id);
}
export function figurasDeMaquina(maqId) {
  return FIGURAS.filter(f => f.maquina === maqId);
}
