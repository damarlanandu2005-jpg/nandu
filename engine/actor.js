// A drawn stickman on a flat card inside the 3D world, with a contact blob and a cut-out cast shadow.
import {THREE, canvasTex, group} from './common.js';

const CW = 2.4, CH = 2.4, FOOT = 0.12;
const blobT = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,20,10,.75)'); g.addColorStop(1, 'rgba(10,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export function actor(parent, ppu = 440) {
  const cv = document.createElement('canvas'); cv.width = CW * ppu; cv.height = CH * ppu; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshBasicMaterial({map: tx, alphaTest: 0.5, toneMapped: false, fog: false, side: THREE.DoubleSide});
  const root = group(0, 0, 0, parent); const card = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), m); card.position.y = CH / 2 - FOOT; card.castShadow = true;
  card.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide}); root.add(card);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false})); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; root.add(blob);
  return {root, blob, card, draw(fn) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height - FOOT * ppu); g.scale(ppu, -ppu); g.lineJoin = g.lineCap = 'round'; fn(g); tx.needsUpdate = true; }};
}
