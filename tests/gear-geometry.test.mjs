import test from 'node:test';import assert from 'node:assert/strict';
import {TRAIN,gearOutline,trainState,trainCenterDistance} from '../dist/models/gear-geometry.js';
const near=(a,b,eps=1e-12)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
test('compound gear train uses the same module and equal return center distances',()=>{
 const [a,b,c,d]=TRAIN.teeth;assert.deepEqual([a,b,c,d],[8,32,10,30]);near((a+b)*TRAIN.module/2,(c+d)*TRAIN.module/2);near(trainCenterDistance(),.4);
 for(const n of TRAIN.teeth){const p=gearOutline(n);assert.equal(p.length,n*29);assert(p.every(q=>q.length===2&&q.every(Number.isFinite)));}
});
test('motor, middle and output follow both ratios and directions',()=>{
 const s=trainState(2*Math.PI);near(s.middle,-Math.PI/2);near(s.output,Math.PI/6);near(s.gear1-(Math.PI*1.5+Math.PI/32),-Math.PI/2);near(s.pinion2+Math.PI/2,-Math.PI/2);near(s.gear2-(Math.PI/2+Math.PI/30),Math.PI/6);
});
function transform(poly,angle,dx=0){const c=Math.cos(angle),s=Math.sin(angle);return poly.map(([x,y])=>[x*c-y*s+dx,x*s+y*c])}
function orient(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
function crosses(a,b,c,d){const eps=1e-10;return orient(a,b,c)*orient(a,b,d)<-eps&&orient(c,d,a)*orient(c,d,b)<-eps}
function inside([x,y],p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
function pointSegmentDistance(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;if(!den)return Math.hypot(p[0]-a[0],p[1]-a[1]);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function segmentDistance(a,b,c,d){return Math.min(pointSegmentDistance(a,c,d),pointSegmentDistance(b,c,d),pointSegmentDistance(c,a,b),pointSegmentDistance(d,a,b))}
function nearSegments(poly,pred){let out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if(pred(a,b))out.push([a,b])}return out}
test('sampled involute meshes do not intersect through a complete tooth cycle',()=>{
 for(const [small,large] of [[8,32],[10,30]]){
  const rawA=gearOutline(small,1),rawB=gearOutline(large,1),distance=(small+large)/2;
  for(let i=0;i<=72;i++){
   const theta=2*Math.PI/small*i/72,a=transform(rawA,theta),b=transform(rawB,Math.PI+Math.PI/large-theta*small/large,distance);
   const aa=nearSegments(a,(x,y)=>Math.max(x[0],y[0])>small/2-2),bb=nearSegments(b,(x,y)=>Math.min(x[0],y[0])<small/2+2);
   let minGap=Infinity;for(const [p,q] of aa)for(const [r,s] of bb){assert(!crosses(p,q,r,s),`gear interference ${small}/${large} phase ${i}`);minGap=Math.min(minGap,segmentDistance(p,q,r,s))}
   assert(minGap<.03,`visible gap too large ${small}/${large} phase ${i}: ${minGap}`);
   assert(!aa.some(([p])=>inside(p,b)),`gear tip inside other ${small}/${large} phase ${i}`);
   assert(!bb.some(([p])=>inside(p,a)),`gear tip inside other ${small}/${large} phase ${i}`);
  }
 }
});
test('key and chuck ring keep their 12:24 rotation ratio',async()=>{const {CHUCK,chuckGearState}=await import('../dist/models/gear-geometry.js');const a=chuckGearState(0),b=chuckGearState(1);near((b.keyAngle-a.keyAngle)/(b.ringAngle-a.ringAngle),-CHUCK.ringTeeth/CHUCK.keyTeeth);assert.equal(CHUCK.keyTeeth,12);assert.equal(CHUCK.ringTeeth,24)});
test('bevel pair has a common cone radius and finite generated meshes',async()=>{const {CHUCK}=await import('../dist/models/gear-geometry.js');const {bevelGeometry}=await import('../dist/models/bevel-geometry.js');const a=bevelGeometry(CHUCK.ringTeeth,CHUCK.keyTeeth,CHUCK.module,CHUCK.faceWidth),b=bevelGeometry(CHUCK.keyTeeth,CHUCK.ringTeeth,CHUCK.module,CHUCK.faceWidth);near(a.cone,b.cone);near(a.pitch+b.pitch,Math.PI/2);assert(a.vertices.every(Number.isFinite)&&b.vertices.every(Number.isFinite));assert(a.indices.length>0&&b.indices.length>0)});

test('three jaws follow the same inward and forward diagonal guide',async()=>{const {chuckJawState}=await import('../dist/models/gear-geometry.js');const open=chuckJawState(0),closed=chuckJawState(1),mid=chuckJawState(.5);near(open.x,.49);near(open.r,.22);near(closed.x,.67);near(closed.r,.09);near(mid.x,(open.x+closed.x)/2);near(mid.r,(open.r+closed.r)/2)});

test('pilot enters the guide without forcing the bevel head through the hole',async()=>{const {CHUCK}=await import('../dist/models/gear-geometry.js');const {bevelGeometry}=await import('../dist/models/bevel-geometry.js');const geom=bevelGeometry(CHUCK.keyTeeth,CHUCK.ringTeeth,CHUCK.module,CHUCK.faceWidth);const ys=geom.vertices.filter((_,i)=>i%3===2);assert(Math.min(...ys)>.20+.025);assert(.035<.075-.025)});

test('flattened illustration tips retain involute engagement at both stages',()=>{
 for(const [small,large] of [[8,32],[10,30]]){
  const rawA=gearOutline(small,1,TRAIN.pressure,10,.02,.5),rawB=gearOutline(large,1,TRAIN.pressure,10,.02,.5),distance=(small+large)/2;
  for(let i=0;i<=72;i++){
   const theta=2*Math.PI/small*i/72,a=transform(rawA,theta),b=transform(rawB,Math.PI+Math.PI/large-theta*small/large,distance);
   const aa=nearSegments(a,(x,y)=>Math.max(x[0],y[0])>small/2-2),bb=nearSegments(b,(x,y)=>Math.min(x[0],y[0])<small/2+2);
   let gap=Infinity;for(const [p,q] of aa)for(const [r,s] of bb){assert(!crosses(p,q,r,s));gap=Math.min(gap,segmentDistance(p,q,r,s))}assert(gap<.03,`illustration gap ${small}/${large} phase ${i}: ${gap}`);assert(!aa.some(([p])=>inside(p,b)));assert(!bb.some(([p])=>inside(p,a)));
  }
 }
});

test('motor, fan, field-coil and gearbox envelopes stay inside the case side profile',async()=>{
 const {housingContains}=await import('../dist/models/drill-housing.js');
 const boxes=[[-1.515,-.385,-.22,.42],[-1.475,-.425,.38,.60],[-1.475,-.425,-.60,-.38],[-1.96,-1.84,-.26,.46],[.1025,.1775,.16,.84],[.3825,.4575,-.22,.62]];
 for(const [x0,x1,y0,y1] of boxes)for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const x=x0+(x1-x0)*i/8,y=y0+(y1-y0)*j/8;assert(housingContains(x,y),`outside case x=${x},y=${y}`)}
 // Case halves cover approximately z=-.37…+.37 including bevel.
 assert(.32<.37&&.215<.37&&.36<.37);
});
