import * as THREE from 'three';
import {collectSelectionIds,flashOpacity} from '../selection-state.js';

// Inverted back-face shells preserve the original materials. Ghost materials
// are clones: changing opacity/saturation never mutates shared base materials.
export function createSelectionController({meshes,camera,controls,childrenOf=()=>[],idOf=mesh=>mesh.userData.part}) {
  const outlineSelected=new THREE.MeshBasicMaterial({color:0xd96c00,side:THREE.BackSide,depthWrite:false,transparent:true});
  const outlineHover=new THREE.MeshBasicMaterial({color:0xd96c00,side:THREE.BackSide,depthWrite:false,transparent:true,opacity:.9});
  const ghostCache=new WeakMap();
  function ghost(base) {
    if(Array.isArray(base))return base.map(ghost);
    if(!ghostCache.has(base)) {
      const copy=base.clone();
      if(copy.color){const c={};copy.color.getHSL(c);copy.color.setHSL(c.h,c.s*.20,c.l)}
      copy.opacity=.2;copy.transparent=true;copy.depthWrite=false;copy.needsUpdate=true;ghostCache.set(base,copy);
    }
    return ghostCache.get(base);
  }
  const items=meshes.map(mesh=>{
    const original=mesh.material;
    const outline=new THREE.Mesh(mesh.geometry,outlineSelected);
    outline.visible=false;outline.renderOrder=1;outline.raycast=()=>{};outline.castShadow=false;outline.receiveShadow=false;mesh.add(outline);
    return {mesh,original,ghost:ghost(original),outline,castShadow:mesh.castShadow};
  });
  let selected=null,selectedIds=new Set(),hovered=null,hoveredIds=new Set(),savedView=null,transition=null,flashAt=-Infinity;
  const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>motionPreference.matches;
  function theme(){const color=document.documentElement.dataset.theme==='dark'?0xff8a1e:0xd96c00;outlineSelected.color.set(color);outlineHover.color.set(color)}
  theme();window.addEventListener('atlas-theme-change',theme);
  function apply() {
    for(const item of items){
      const id=idOf(item.mesh),chosen=selectedIds.has(id),hover=hoveredIds.has(id)&&!chosen;
      item.mesh.material=selected && !chosen ? item.ghost : item.original;
      item.mesh.castShadow=item.castShadow && !(selected && !chosen);
      item.outline.visible=Boolean(chosen||hover);
      item.outline.material=chosen?outlineSelected:outlineHover;
      item.outline.scale.setScalar(chosen?1.035:1.016);
    }
  }
  function animateTo(position,target){
    const toPosition=position.clone(),toTarget=target.clone();
    if(reduced()){camera.position.copy(toPosition);controls.target.copy(toTarget);controls.update();transition=null;return}
    transition={start:performance.now(),fromPosition:camera.position.clone(),fromTarget:controls.target.clone(),toPosition,toTarget};
  }
  function focus() {
    const box=new THREE.Box3(),tmp=new THREE.Box3();let count=0;
    for(const item of items){
      if(!selectedIds.has(idOf(item.mesh)))continue;
      const geometry=item.mesh.geometry;if(!geometry.boundingBox)geometry.computeBoundingBox();
      item.mesh.updateWorldMatrix(true,false);tmp.copy(geometry.boundingBox).applyMatrix4(item.mesh.matrixWorld);box.union(tmp);count++;
    }
    if(!count)return;
    const target=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
    const distance=Math.min(controls.maxDistance,Math.max(controls.minDistance*1.3,Math.max(size.x,size.y,size.z)*3));
    const direction=new THREE.Vector3().subVectors(camera.position,controls.target);
    if(direction.lengthSq()<1e-8)direction.set(0,0,1);
    animateTo(target.clone().add(direction.normalize().multiplyScalar(distance)),target);
  }
  function select(id) {
    if(id && !selected)savedView={position:camera.position.clone(),target:controls.target.clone()};
    selected=id||null;selectedIds=collectSelectionIds(selected,childrenOf);flashAt=selected?performance.now():-Infinity;apply();
    if(selected)focus();else if(savedView){animateTo(savedView.position,savedView.target);savedView=null}
  }
  function hover(id){hovered=id||null;hoveredIds=collectSelectionIds(hovered,childrenOf);apply()}
  function update(now){
    outlineSelected.opacity=flashOpacity(now-flashAt,reduced());
    if(transition){const t=Math.min(1,Math.max(0,(now-transition.start)/600)),eased=t*t*(3-2*t);camera.position.lerpVectors(transition.fromPosition,transition.toPosition,eased);controls.target.lerpVectors(transition.fromTarget,transition.toTarget,eased);if(t===1)transition=null}
  }
  function returnTo(position,target){savedView=null;animateTo(position,target)}
  return {select,hover,update,returnTo,get selected(){return selected},get selectedIds(){return selectedIds}};
}
