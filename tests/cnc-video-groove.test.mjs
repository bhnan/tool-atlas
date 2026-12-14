import test from 'node:test';import assert from 'node:assert/strict';
import {groovePath,cutterDiameterAtSurface} from '../video/cnc-mill/groove.mjs';
import {machiningState,CUT_CORNERS,MM_TO_SCENE,MILL} from '../dist/models/cnc-kinematics.js';
import {machiningVideoTime} from '../video/cnc-mill/motion.mjs';
test('video groove centerline follows the cutter over the complete cutting stroke',()=>{for(let i=0;i<=900;i++){const s=machiningState(machiningVideoTime(4+i*9.2/900));const actual={x:-s.x*MM_TO_SCENE,z:MILL.toolZ-s.y*MM_TO_SCENE};const p=groovePath(s.progress,actual,s,CUT_CORNERS,MM_TO_SCENE);assert.ok(Math.hypot(p.endpoint.x-actual.x,p.endpoint.z-actual.z)<1e-10);assert.ok(p.segments.length<=4)}});
test('groove diameter is derived from the tapered cutter at work surface',()=>{const d=cutterDiameterAtSurface(1.37,1.05,1.25,.075,.065);assert.ok(Math.abs(d-.1425)<1e-10);assert.equal(cutterDiameterAtSurface(1,0,-1,.075,.065),.13);assert.equal(cutterDiameterAtSurface(1,0,2,.075,.065),.15)});
