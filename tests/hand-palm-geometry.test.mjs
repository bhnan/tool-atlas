import test from 'node:test';import assert from 'node:assert/strict';
import * as THREE from '../video/electric-drill/assets/vendor/three.module.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry-0.170.js';
import {HAND_RUB as h} from '../dist/models/hand-rub-kinematics.js';
import {createHandPalm,poseHandPalm} from '../dist/models/hand-palm-geometry.js';
test('actual rounded palm meshes touch the rotated tapered shaft throughout their stroke',()=>{
 const scene=new THREE.Scene(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(h.topRadius,h.bottomRadius,h.shaftLength,24),material);shaft.position.y=h.shaftCenterY;scene.add(shaft);
 const palms=[-1,1].map(side=>createHandPalm(THREE,RoundedBoxGeometry,material,side));palms.forEach(v=>scene.add(v.hand));
 let maxGap=0;
 for(let i=0;i<=200;i++){const offset=h.limit*(2*i/200-1);shaft.rotation.y=offset/h.shaftRadius;for(const {hand,palm,side} of palms){poseHandPalm(hand,side,offset,h.palmY);scene.updateMatrixWorld(true);const n=new THREE.Vector3(side*Math.cos(h.palmYaw),0,-side*Math.sin(h.palmYaw)),ray=new THREE.Raycaster(new THREE.Vector3(0,h.palmY,0),n);const sh=ray.intersectObject(shaft)[0],ph=ray.intersectObject(palm)[0];assert.ok(sh&&ph,`ray misses mesh at ${offset}`);const gap=ph.distance-sh.distance;maxGap=Math.max(maxGap,Math.abs(gap));assert.ok(Math.abs(gap)<.0011,`mesh gap ${gap} at ${offset}`);const axisLocal=hand.worldToLocal(new THREE.Vector3(0,h.palmY,0));assert.ok(Math.abs(axisLocal.z)<h.palmLength/2-h.palmCornerRadius,'shaft axis leaves flat palm area');assert.equal(hand.rotation.y,h.palmYaw)}}
 assert.ok(maxGap>0);
});
