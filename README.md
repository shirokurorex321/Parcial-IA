# 🎁 Gacha Arcade Studio — ガチャアーケード

Plataforma web interactiva en 3D sobre **figuras coleccionables anime** y las **máquinas de garra (UFO Catcher)** de los arcades japoneses. Ahora con **modelos 3D reales** (archivos `.glb`/`.vrm`), no figuras armadas con primitivas.

## ✨ Funciones

| Modo | Qué hace |
|------|----------|
| 🎁 **Explorar** | Visor 3D de cada figura (modelo real) con iluminación de estudio PBR, auto-rotación, ficha técnica completa y toggle **Wireframe** para ver la malla. Ambiente de arcade japonés cálido. |
| 🕹️ **Jugar** | **3 máquinas de garra jugables** (Kawaii Hearts 🌸, Battle Legends ⚔️, Yokai & Co. 👹), cada una con su tema y catálogo. Cambias de máquina con el selector de arriba. Mueves la grúa con flechas/D-pad; una **mira de luz** en el piso se pone **verde** cuando estás centrado sobre una figura. Bajas la garra con ATRAPAR; si la centras bien la atrapas y cae por el agujero. ¡A veces se resbala! |
| ⚖️ **Comparar** | Dos visores 3D lado a lado con tabla comparativa. |
| 📦 **Biblioteca** | Descarga cada figura como **GLB** o como **captura PNG**. |

## 🎌 Los modelos

**15 modelos 3D reales** (anime) cargados desde `public/assets/models/`, repartidos en 3 máquinas:

- 3 figuras de **Hitem3d** (IA) + 1 diorama enorme (`anime.glb`, 77 mallas) + una valkiria mecha, etc. — todos optimizados con **Draco + texturas WebP** (p. ej. de 144 MB a 6.8 MB, o de 341 MB a 34 MB con simplificación).
- 1 avatar **VRM** real (kawaii22) con sombreado anime **MToon** vía `@pixiv/three-vrm`.
- 3 modelos **animados** (kakeruze, una idol bailarina y un cuervo) que reproducen su animación en Explorar.

> Los nombres, rarezas, descripciones y la máquina (`maquina`) de cada figura están en `public/js/data.js` y son editables: ponles el nombre que quieras o muévelas de máquina.

## 🚀 Cómo ejecutarlo

Requisito: [Node.js](https://nodejs.org). No hay dependencias que instalar.

```bash
npm start
```

Abre **http://localhost:3000**. (Three.js y three-vrm se cargan desde CDN, así que necesitas internet la primera vez.)

## 🤖 Añadir tus propios modelos

1. Genera/consigue un modelo y guárdalo como `.glb` (o `.vrm`) en `public/assets/models/`.
2. **Optimízalo** si es pesado (recomendado para modelos de IA):
   ```bash
   npx @gltf-transform/cli optimize entrada.glb salida.glb --compress draco --texture-compress webp --texture-size 2048
   ```
3. Agrégalo a la lista `FIGURAS` en `public/js/data.js`:
   ```js
   {
     id: 'mi-figura', file: 'mi-figura.glb',
     nombre: 'Mi Figura', japones: '...', serie: '...',
     rareza: 'epico', anio: 2025, material: '...', altura: '...',
     fabricante: '...', emoji: '✨', color: '#ff9ec4',
     tune: { rotY: 0, scale: 1 },   // gira/escala si hace falta
     desc: 'Descripción...'
     // vrm: true       // si es un .vrm
     // animado: true   // si trae animación
   }
   ```

El cargador soporta Draco, texturas WebP y VRM (MToon) automáticamente.

## 🗂️ Estructura

```
├── package.json
├── server.js                 ← servidor estático sin dependencias
└── public/
    ├── index.html
    ├── css/style.css
    ├── js/
    │   ├── data.js           ← colección de figuras (modelos reales)
    │   ├── loader.js         ← carga GLB/VRM (Draco + WebP + MToon), normaliza y cachea
    │   ├── clawgame.js       ← máquina de garra jugable
    │   ├── machines.js       ← máquinas gacha decorativas del escenario
    │   └── main.js           ← motor: modos, escena, animaciones, exportación
    └── assets/models/        ← modelos .glb / .vrm
```
