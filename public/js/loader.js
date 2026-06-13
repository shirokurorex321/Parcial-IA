// ============================================================
// Cargador de modelos 3D reales (.glb / .vrm)
//  - Draco + EXT_texture_webp (modelos optimizados)
//  - VRM (avatares anime con MToon) vía @pixiv/three-vrm
//  - Normaliza tamaño/orientación y cachea
// ============================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const draco = new DRACOLoader();
draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/');

const loader = new GLTFLoader();
loader.setDRACOLoader(draco);

// --- Soporte VRM (se registra una sola vez, de forma diferida) ---
let vrmLib = null;
async function ensureVRM() {
  if (!vrmLib) {
    vrmLib = import('@pixiv/three-vrm').then(m => {
      loader.register(parser => new m.VRMLoaderPlugin(parser));
      return m;
    }).catch(() => null);
  }
  return vrmLib;
}

const cache = new Map();   // id -> Promise<{ object, isVRM, vrm }>

// Normaliza a una altura objetivo, centra en XZ y apoya los pies en y=0.
// tune: { scale=1, rotY=0, rotX=0, yOffset=0, targetH=2.0 }
function normalize(object, tune = {}) {
  const wrapper = new THREE.Group();
  const inner = new THREE.Group();
  inner.add(object);
  wrapper.add(inner);

  inner.rotation.y = tune.rotY ?? 0;
  inner.rotation.x = tune.rotX ?? 0;
  inner.updateWorldMatrix(true, true);

  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  const targetH = tune.targetH ?? 2.0;
  const s = (targetH / Math.max(size.y, 0.001)) * (tune.scale ?? 1);
  inner.scale.setScalar(s);

  inner.updateWorldMatrix(true, true);
  const box2 = new THREE.Box3().setFromObject(inner);
  const center = box2.getCenter(new THREE.Vector3());
  inner.position.x -= center.x;
  inner.position.z -= center.z;
  inner.position.y -= box2.min.y;
  inner.position.y += tune.yOffset ?? 0;

  object.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material) o.material.side = THREE.FrontSide;
    }
  });
  wrapper.userData.normScale = s;
  return wrapper;
}

// Carga (cacheada) un modelo. Devuelve un Group ya normalizado y clonable.
export function loadModel(entry, onProgress) {
  if (cache.has(entry.id)) return cache.get(entry.id);

  const url = `assets/models/${entry.file}`;
  const isVRM = !!entry.vrm;

  const p = (isVRM ? ensureVRM() : Promise.resolve())
    .then(() => new Promise((res, rej) => {
      loader.load(url, gltf => {
        let object;
        let vrm = null;
        if (isVRM && gltf.userData.vrm) {
          vrm = gltf.userData.vrm;
          object = vrm.scene;
          // VRM 0.x mira hacia -Z; lo enderezamos. VRM 1.0 ya mira +Z.
          ensureVRM().then(m => {
            if (m && m.VRMUtils) {
              if (vrm.meta?.metaVersion === '0') m.VRMUtils.rotateVRM0(vrm);
              m.VRMUtils.removeUnnecessaryVertices?.(object);
              m.VRMUtils.removeUnnecessaryJoints?.(object);
            }
          });
        } else {
          object = gltf.scene;
        }
        const wrapper = normalize(object, entry.tune || {});
        wrapper.userData.animations = gltf.animations || [];
        res({ object: wrapper, isVRM, vrm, animations: gltf.animations || [] });
      }, evt => {
        if (onProgress && evt.total) onProgress(evt.loaded / evt.total);
      }, rej);
    }));

  cache.set(entry.id, p);
  return p;
}

// Devuelve un clon listo para insertar en escena (para premios, comparador, etc.)
export async function getModelClone(entry, onProgress) {
  const { object } = await loadModel(entry, onProgress);
  return object.clone(true);
}

export function isCached(id) { return cache.has(id); }
