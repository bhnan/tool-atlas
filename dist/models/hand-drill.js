import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createSelectionController } from './selection.js';
import { HAND_RUB, handRubStep } from './hand-rub-kinematics.js';
import { createHandPalm, poseHandPalm } from './hand-palm-geometry.js';

// All positions are teaching illustrations rather than measurements of an artefact.
export function mountModel({ viewport, onSelect, onDepth, onHover = () => {}, onAssemblyState = () => {}, onMarkers = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  viewport.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const resetCamera = () => camera.position.set(4.9, 3.1, 9.5);
  resetCamera();
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.target.set(0, 0.35, 0);
  orbit.enableDamping = true;
  orbit.minDistance = 4;
  orbit.maxDistance = 14;
  orbit.update();
  const hemi = new THREE.HemisphereLight(0xffffff, 0x809783, 2);
  scene.add(hemi);
  const light = new THREE.DirectionalLight(0xfff7e4, 2.3);
  light.position.set(4, 8, 6);
  light.castShadow = true;
  light.shadow.mapSize.set(512, 512);
  light.shadow.camera.left = -5; light.shadow.camera.right = 5;
  light.shadow.camera.top = 6; light.shadow.camera.bottom = -5;
  light.shadow.camera.near = 0.5; light.shadow.camera.far = 25;
  light.shadow.normalBias = 0.025;
  scene.add(light);

  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const materials = { shaft: mat(0xa87649), tip: mat(0x68746b), binding: mat(0xc3a46e) };
  const bark = mat(0x563820);
  const drill = new THREE.Group();
  scene.add(drill);
  const clickable = [], visual = [];
  const part = (mesh, id, parent) => {
    mesh.userData.part = id;
    parent.add(mesh);
    clickable.push(mesh); visual.push(mesh);
    return mesh;
  };

  // Two separate jaws leave a visible slot at the lower end of the shaft.
  const shaft = new THREE.Group();
  drill.add(shaft);
  const shaftBody = part(new THREE.Mesh(new THREE.CylinderGeometry(HAND_RUB.topRadius, HAND_RUB.bottomRadius, HAND_RUB.shaftLength, 24), materials.shaft), 'shaft', shaft);
  shaftBody.position.y = HAND_RUB.shaftCenterY;
  for (const side of [-1, 1]) {
    const jaw = part(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.19), materials.shaft), 'shaft', shaft);
    jaw.position.set(side * 0.079, -1.23, 0);
  }
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 3.5, 0.012), bark);
  stripe.position.set(0, 0.8, 0.113);
  stripe.userData.part = 'shaft'; visual.push(stripe); shaft.add(stripe);

  // The thin tang is visibly inside the slot before the tip is withdrawn.
  const tip = new THREE.Group();
  drill.add(tip);
  const tang = part(new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.46, 0.15), materials.tip), 'tip', tip);
  tang.position.y = -1.3;
  const point = part(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.86, 5), materials.tip), 'tip', tip);
  point.rotation.z = Math.PI;
  point.position.y = -1.84;

  // Each loop is a separate visual portion of one binding, not a counted part.
  const binding = new THREE.Group();
  drill.add(binding);
  const loops = [];
  for (let i = 0; i < 7; i++) {
    const loop = part(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.023, 8, 40, Math.PI * 1.88), materials.binding), 'binding', binding);
    loops.push(loop);
  }

  // Palms are explanatory overlays and are not counted as tool components.
  const palms = [];
  const skin = mat(0xc79c7e);
  for (const side of [-1, 1]) {
    const item = createHandPalm(THREE, RoundedBoxGeometry, skin, side);
    scene.add(item.hand);
    palms.push(item);
  }

  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.55, 40, 24), mat(0xc6b5a4));
  bead.scale.set(1, 0.55, 1);
  bead.position.y = -2.62;
  scene.add(bead);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.08, 24), mat(0x384c3f));
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = -2.313;
  hole.visible = false;
  scene.add(hole);
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.12, 48), mat(0x97aa98));
  ground.position.y = -3;
  ground.receiveShadow = true;
  scene.add(ground);
  function applyTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    hemi.intensity = dark ? 2.5 : 2;
    light.intensity = dark ? 2.8 : 2.3;
    ground.material.color.set(dark ? 0x424b46 : 0x97aa98);
  }
  applyTheme(); window.addEventListener('atlas-theme-change', applyTheme);
  scene.traverse(object => { if (object.isMesh && object !== ground) object.castShadow = true; });

  let depth = 0, expanded = false, strokes = 0, direction = 0, travel = 0;
  let tipSeparation = 0, bindingSeparation = 0, palmOffset = 0;
  let rubState = { raw: 0, palm: 0, angle: 0 };
  const selection = createSelectionController({meshes:visual,camera,controls:orbit});
  function select(id) { selection.select(id); }
  function updateDepth() {
    onDepth(depth, Math.floor(strokes / 2));
    hole.visible = depth > 0;
    hole.scale.setScalar(0.65 + depth * 0.5);
  }
  updateDepth();
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let down = null, hovered = null;
  function hitPart(e) {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(mouse,camera);
    return ray.intersectObjects(clickable,false)[0]?.object.userData.part || null;
  }
  function setHover(id) { if(id===hovered)return;hovered=id;onHover(id); }
  renderer.domElement.addEventListener('pointerdown', e => { down=[e.clientX,e.clientY];setHover(null); });
  renderer.domElement.addEventListener('pointermove', e => {if(e.pointerType!=='mouse'||down)return;setHover(hitPart(e));});
  renderer.domElement.addEventListener('pointerleave', () => {down=null;setHover(null);});
  renderer.domElement.addEventListener('pointercancel', () => {down=null;setHover(null);});
  renderer.domElement.addEventListener('pointerup', e => {
    if(!down)return;const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1])>5;down=null;
    if(!moved)onSelect(hitPart(e));
  });
  const resize = () => {
    const w = viewport.clientWidth, h = viewport.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(viewport);
  resize();
  let before = performance.now(), lastAssemblyState = '';
  function showAssembly(state) { if (state !== lastAssemblyState) { lastAssemblyState = state; onAssemblyState(state); } }
  function animate(now) {
    const dt = Math.min((now - before) / 1000, 1);
    before = now;
    // Unwrap before withdrawing; on assembly insert first, then wrap.
    if (expanded) {
      if (bindingSeparation < 1) bindingSeparation = Math.min(1, bindingSeparation + dt / 0.9);
      else tipSeparation = Math.min(1, tipSeparation + dt / 0.8);
    } else {
      if (tipSeparation > 0) tipSeparation = Math.max(0, tipSeparation - dt / 0.8);
      else bindingSeparation = Math.max(0, bindingSeparation - dt / 0.9);
    }
    const state = expanded
      ? (bindingSeparation < 1 ? '拆解中：先松开绑扎' : tipSeparation < 1 ? '拆解中：抽出钻头' : '装回后才能捻动')
      : (tipSeparation > 0 ? '装回中：先插入钻头' : bindingSeparation > 0 ? '装回中：再缠紧绑扎' : '');
    showAssembly(state);
    tip.position.y = -0.85 * tipSeparation;
    loops.forEach((loop, i) => {
      const unwrapped = THREE.MathUtils.clamp(bindingSeparation * 1.7 - i * 0.1, 0, 1);
      loop.position.set((i % 2 ? 1 : -1) * unwrapped * (0.34 + i * 0.055), -1.34 + i * 0.045 + unwrapped * (i - 3) * 0.09, unwrapped * 0.13);
      loop.rotation.set(Math.PI / 2 + unwrapped * (i % 2 ? 0.5 : -0.45), unwrapped * i * 0.15, unwrapped * (i % 2 ? 0.5 : -0.45));
    });
    drill.position.y += (((expanded || tipSeparation || bindingSeparation) ? 0.95 : -depth * 0.1) - drill.position.y) * (1 - Math.exp(-7 * dt));
    palms.forEach(({ hand, side }) => poseHandPalm(hand, side, palmOffset, HAND_RUB.palmY + drill.position.y));
    selection.update(now);
    orbit.update();
    renderer.render(scene, camera);
    const project = (object, local) => {
      const point = object.localToWorld(local.clone()).project(camera);
      return { x:(point.x + 1) * viewport.clientWidth / 2, y:(1 - point.y) * viewport.clientHeight / 2 };
    };
    onMarkers({shaft:project(shaft,new THREE.Vector3(0,0.9,0)),binding:project(loops[3],new THREE.Vector3()),tip:project(tip,new THREE.Vector3(0,-1.7,0))},viewport.clientWidth,viewport.clientHeight);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  return {
    select,
    inspectTopView() { orbit.minDistance=1; camera.position.set(0,HAND_RUB.palmY+4,0.001); orbit.target.set(0,HAND_RUB.palmY,0); orbit.update(); },
    inspectPalmContacts() {
      scene.updateMatrixWorld(true);
      const previous=shaftBody.material.side; shaftBody.material.side=THREE.DoubleSide;
      const out=palms.map(({hand,palm,side})=>{
        const origin=new THREE.Vector3(0,hand.position.y,0),ray=new THREE.Raycaster(origin,new THREE.Vector3(side*Math.cos(HAND_RUB.palmYaw),0,-side*Math.sin(HAND_RUB.palmYaw)));
        const shaftHit=ray.intersectObject(shaftBody,false)[0],palmHit=ray.intersectObject(palm,false)[0];
        return {side,shaftDistance:shaftHit?.distance??null,palmDistance:palmHit?.distance??null,gap:shaftHit&&palmHit?palmHit.distance-shaftHit.distance:null,center:hand.getWorldPosition(new THREE.Vector3()).toArray(),rotationY:hand.rotation.y};
      }); shaftBody.material.side=previous;return out;
    },
    inspectPalmView() { orbit.minDistance=1; camera.position.set(1.7,2.3,2.8); orbit.target.set(0,HAND_RUB.palmY,0); orbit.update(); },
    state() { return { ...rubState, palmOffset, rotation: drill.rotation.y, depth, strokes }; },
    hover(id) { selection.hover(id); },
    explode(value) { expanded = value; },
    resetView() { selection.returnTo(new THREE.Vector3(4.9,3.1,9.5),new THREE.Vector3(0,0.35,0)); },
    rub(dx) {
      if (expanded || tipSeparation > 0 || bindingSeparation > 0) return false;
      rubState = handRubStep(rubState, dx);
      palmOffset = rubState.palm;
      drill.rotation.y = rubState.angle;
      const sign = Math.sign(dx);
      if (direction && sign !== direction && travel >= 15) {
        strokes++;
        depth = Math.min(1, strokes / 24);
        travel = 0;
      }
      if (sign !== direction) direction = sign;
      travel += Math.abs(dx);
      updateDepth();
      return true;
    },
    resetDepth() { depth = 0; strokes = 0; direction = 0; travel = 0; updateDepth(); }
  };
}
