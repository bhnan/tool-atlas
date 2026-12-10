import test from 'node:test';import assert from 'node:assert/strict';
import {axisAngle,axisTravel,spindleAngle,BELT,beltToothPitch,beltCenters,beltDimensions,beltPoint,beltState,machiningState,CUT_CORNERS} from '../dist/models/cnc-kinematics.js';
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('10 mm screw lead gives synchronised travel and direction',()=>{for(const mm of [-95,-10,0,10,55]){near(axisAngle(mm),mm/10*2*Math.PI);near(axisTravel(mm),mm*.01)}near(axisAngle(10)-axisAngle(0),2*Math.PI)});
test('belt has 18:27 pulleys, common pitch and an integer 53-tooth closed path',()=>{near(BELT.motorRadius/BELT.spindleRadius,BELT.motorTeeth/BELT.spindleTeeth);near(spindleAngle(1),2/3);const d=beltDimensions();near(d.total,BELT.beltTeeth*beltToothPitch());near(beltCenters(),.8479440342143449);const a=beltPoint(0),b=beltPoint(d.total);near(a.x,b.x);near(a.z,b.z)});
test('belt tooth arc phases agree with both pulley tooth sets over sampled rotation',()=>{const g=beltDimensions(),pitch=g.pitch;for(let i=0;i<70;i++){const phase=i*pitch/17,s=beltState(phase);near(s.motorRotation*BELT.motorRadius,phase);near(s.spindleRotation*BELT.spindleRadius,phase);for(const pulley of ['motor','spindle']){const start=pulley==='motor'?2*g.straight+g.largeArc:g.straight, radius=pulley==='motor'?g.r:g.R,n=pulley==='motor'?BELT.motorTeeth:BELT.spindleTeeth,base=pulley==='motor'?s.motorToothBase:s.spindleToothBase,rot=pulley==='motor'?s.motorRotation:s.spindleRotation,k=Math.ceil((start-phase)/pitch),at=k*pitch+phase;if(at>=start+(pulley==='motor'?g.smallArc:g.largeArc))continue;const p=beltPoint(at),cx=pulley==='motor'?-g.d:0,a=Math.atan2(p.z,p.x-cx),diff=(a-(base-rot))/(2*Math.PI/n);near(diff,Math.round(diff),2e-9)}}});
test('machining cycle descends then traces a closed rectangle and retracts',()=>{near(machiningState(0).z,0);near(machiningState(4).z,-95);for(let i=0;i<4;i++){const a=machiningState(4+i*2.3);near(a.x,CUT_CORNERS[i][0]);near(a.y,CUT_CORNERS[i][1]);assert.equal(a.cutting,true)}const end=machiningState(15);near(end.x,-55);near(end.y,10);near(end.z,0);near(end.progress,4)});

test('restarting from a moved axis does not jump at the first frame',()=>{const initial={x:37,y:-22,z:-40};const a=machiningState(0,initial),b=machiningState(2,initial);near(a.x,37);near(a.y,-22);near(a.z,-40);near(b.x,-55);near(b.y,10);near(b.z,0)});

test('all axis extremes and intermediate positions clear the fixed machine; cutter depth stays bounded',async()=>{
 const {MILL:g,millClearance}=await import('../dist/models/cnc-kinematics.js');
 for(const x of [g.xMin,-40,0,40,g.xMax])for(const y of [g.yMin,-37.5,0,37.5,g.yMax])for(const z of [g.zMin,-50,0,50,g.zMax]){
  const c=millClearance({x,y,z});assert.deepEqual(c.collisions,[],`x=${x}, y=${y}, z=${z}: ${c.collisions.join(', ')}`);
  assert.ok(c.toolBottom>c.tableTop,`tool hits table at z=${z}`);
  assert.ok(c.maxCutDepth<=.200001,`cut deeper than schematic groove at z=${z}`);
 }
 const c=millClearance({x:0,y:0,z:g.zMin});near(c.maxCutDepth,.20);
 const supportBottom=g.zScrewY-(g.zScrewLength/2-.04)-.08;
 assert.ok(supportBottom>g.workY+g.workHeight/2);
 assert.ok(g.columnHardwareZ+.125<g.yMin*.01-g.tableDepth/2);
});

test('released tool stays within groove depth and above table at its safe Z limit',async()=>{
 const {MILL:g,releaseSafeZ,millClearance}=await import('../dist/models/cnc-kinematics.js');
 near(releaseSafeZ(),-70);
 for(const x of [g.xMin,0,g.xMax])for(const y of [g.yMin,0,g.yMax])for(const z of [releaseSafeZ(),0,g.zMax])for(const release of [0,.5,1]){
  const c=millClearance({x,y,z,release});assert.deepEqual(c.collisions,[]);assert.ok(c.toolBottom>c.tableTop);assert.ok(c.maxCutDepth<=g.maxCutDepth+1e-9);
 }
 const unsafe=millClearance({x:0,y:0,z:g.zMin,release:1});assert.ok(unsafe.toolBottom<unsafe.tableTop,'safety limit would be needed');
});

test('control cabinet clears the full X/Y travel and the Y drive is supported and exposed',async()=>{
 const {MILL:g,millClearance}=await import('../dist/models/cnc-kinematics.js');
 const cabinetLeft=g.controlX-.75/2,tableRight=g.xMax*.01+g.tableWidth/2;assert.ok(cabinetLeft>tableRight,`cabinet clearance ${cabinetLeft-tableRight}`);
 for(const x of [g.xMin,0,55,g.xMax])for(const y of [g.yMin,0,g.yMax])for(const z of [g.zMin,0,g.zMax])assert.deepEqual(millClearance({x,y,z}).collisions,[]);
 assert.ok(g.yScrewY-(.058+.009)>g.baseTop,'Y screw must be above the base');
 const ySeatNear=g.yScrewLength/2-.04-.08,saddleExtreme=g.yMax*.01+g.saddleDepth/2;assert.ok(ySeatNear>saddleExtreme,'Y bearing seat must clear saddle at end of travel');
 assert.ok(g.yRailLength/2>=g.yMax*.01+.55+.125,'Y sliders must stay on rails');
 assert.ok(g.xRailLength/2>=g.xMax*.01+.8+.13,'X sliders must stay on rails');
 assert.ok(g.saddleWidth/2>=g.xRailLength/2,'X rails must be supported by saddle');
});

test('section spindle bore contains drawbar and spring stack; bearing surrounds shaft and taper matches holder',async()=>{
 const {MILL:g}=await import('../dist/models/cnc-kinematics.js');
 assert.ok(g.spindleOuter>g.spindleUpperBore);assert.ok(g.spindleUpperBore>.12,'spring stack radius');assert.ok(g.spindleBore>.085,'pull-stud radius');
 assert.ok(g.bearingRingRadius-g.bearingTube>g.spindleOuter,'bearing must surround the shaft rather than pass through it');
 near(g.spindleTaperBottom,.17);near(g.spindleTaperTop,.10);near(g.spindleBottom,-.775);near(g.spindleTaperTopY,-.425);near(g.spindleTop,.60);assert.ok(g.spindleTaperTopY>g.spindleBottom);
});
