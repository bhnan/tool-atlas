import test from 'node:test';import assert from 'node:assert/strict';
import {GRINDER as g,grinderRod,grinderDogs,crossFeedAngle,verticalFeedAngle,grindingState,grindingTracks,grinderPawlState} from '../dist/models/surface-grinder-kinematics.js';
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('hydraulic piston stays connected over the complete table stroke',()=>{for(let i=0;i<=200;i++){const x=-g.tableHalfStroke+2*g.tableHalfStroke*i/200,r=grinderRod(x);near(r.end,g.rodBracket+x);near(r.start,g.cylinderEnd);assert.ok(r.length>=0);near(r.center,(r.start+r.end)/2)}});
test('dogs touch the fixed-on-saddle reversing lever at the two travel limits',()=>{const right=grinderDogs(g.tableHalfStroke),left=grinderDogs(-g.tableHalfStroke);near(right.left+g.dogHalfWidth,right.leverLeft);near(left.right-g.dogHalfWidth,left.leverRight);for(let i=1;i<200;i++){const d=grinderDogs(-g.tableHalfStroke+2*g.tableHalfStroke*i/200);assert.ok(d.left+g.dogHalfWidth<d.leverLeft);assert.ok(d.right-g.dogHalfWidth>d.leverRight)}});
test('each reversal holds the table at its stop while crossfeed advances one step',()=>{const c=g.traverseSeconds+g.dwellSeconds;for(let i=0;i<8;i++){const a=grindingState(i*c+g.traverseSeconds),mid=grindingState(i*c+g.traverseSeconds+g.dwellSeconds/2),b=grindingState((i+1)*c);near(a.x,mid.x);near(mid.x,b.x);near(b.z-a.z,g.crossStep);assert.equal(mid.phase,'crossfeed');assert.ok(Math.abs(mid.lever)>.99);assert.equal(b.direction,-a.direction)}});
test('handwheel angles follow the selected leads and the finished passes fit the workpiece',()=>{near(crossFeedAngle(g.crossMin+g.crossStep),-2*Math.PI/g.ratchetTeeth);near(g.crossStep/g.scenePerMm,g.crossPitchMm/g.ratchetTeeth);near(verticalFeedAngle(g.verticalPitchMm*g.scenePerMm),2*Math.PI);const done=grindingState(100),tracks=grindingTracks(100);assert.equal(done.phase,'done');assert.equal(tracks.length,9);for(const p of tracks){assert.ok(Math.abs(p.from)<=g.workHalfX&&Math.abs(p.to)<=g.workHalfX);assert.ok(Math.abs(p.z)+g.wheelHalfWidth<=g.workHalfZ)}});
test('during a stroke the bright track ends underneath the wheel in world coordinates',()=>{for(let t=0;t<15;t+=.137){const s=grindingState(t),tracks=grindingTracks(t);if(s.phase==='traverse'){const current=tracks.at(-1);near(current.to+s.x,0);near(current.z+s.z,0)}}assert.throws(()=>grindingState(-1));assert.throws(()=>grinderRod(NaN))});

test('screw helix phases match fixed nut translation in both axis conventions',()=>{
 const cp=g.crossPitchMm*g.scenePerMm,vp=g.verticalPitchMm*g.scenePerMm;
 for(let i=0;i<=40;i++){const z=g.crossMin+(g.crossMax-g.crossMin)*i/40,y=g.verticalMax*i/40;const cross=2*Math.PI*(z-g.crossMin)/cp+crossFeedAngle(z);const vertical=2*Math.PI*y/vp-verticalFeedAngle(y);near(Math.sin(cross),0,1e-8);near(Math.sin(vertical),0,1e-8)}
});

test('each crossfeed indexes the 16-tooth ratchet by exactly one tooth',()=>{
 const cycle=g.traverseSeconds+g.dwellSeconds,step=2*Math.PI/g.ratchetTeeth;
 for(let i=0;i<8;i++){
  const start=i*cycle+g.traverseSeconds,a=grindingState(start),b=grindingState((i+1)*cycle);
  near(crossFeedAngle(b.z)-crossFeedAngle(a.z),-step);near((b.z-a.z)/g.scenePerMm,g.crossPitchMm/g.ratchetTeeth);
  for(const f of [.01,.25,.5,.75,.99]){const p=grinderPawlState(start+f*g.dwellSeconds);assert.equal(p.active,true);near(p.lift,0);near(p.carrierAngle,p.toothAngle)}
  assert.equal(grinderPawlState((i+1)*cycle+.1).active,false);assert.ok(grinderPawlState((i+1)*cycle+.1).lift>0);
 }
});
