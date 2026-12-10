import test from 'node:test';
import assert from 'node:assert/strict';
import {LATHE,lathePowerState,latheThreadState,latheTailstockState,latheClearance,changeGearCenters,LATHE_CHUCK,latheChuckState,scrollPoint,latheScrollAtJaw,screwRadialAngle,nutRadialAngle} from '../dist/models/lathe-kinematics.js';
import {gearOutline} from '../dist/models/gear-geometry.js';
const near=(a,b,tolerance=1e-10)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} != ${b}`);
test('belt and 16:32 head gears transmit the same linear speed and a 1:4 signed ratio',()=>{
 for(const turns of [-4,-1,0,1,3.5]){const a=turns*2*Math.PI,s=lathePowerState(a);near(s.beltAngle*LATHE.counterPulleyRadius,a*LATHE.motorPulleyRadius);near(s.spindleAngle,-a/4)}
});
test('20:60 change wheels and 6 mm lead generate 2 mm signed travel per spindle turn',()=>{
 assert.deepEqual(LATHE.changeGearTeeth,[20,60]);near(LATHE.leadMm*20/60,LATHE.threadPitchMm);
 for(const turns of [-3,-1,0,1,4]){const s=latheThreadState(turns*2*Math.PI);near(s.changeDriverAngle,-turns*2*Math.PI);near(s.leadAngle,turns*2*Math.PI/3);near(s.signedTravelMm,turns*LATHE.threadPitchMm);near(s.carriage,s.signedTravelMm*LATHE.scenePerMm)}
 const open=latheThreadState(2*Math.PI,{engaged:false,startCarriage:.3});near(open.carriage,.3);near(open.signedTravelMm,0);near(open.leadAngle,2*Math.PI/3);
 near(changeGearCenters(),.8);for(const teeth of LATHE.changeGearTeeth)assert.ok(gearOutline(teeth,LATHE.gearModule,LATHE.pressureAngle).every(p=>p.every(Number.isFinite)));
});
test('sleeve limits and selected carriage envelopes have nonnegative gaps',()=>{
 near(latheTailstockState(-1).extensionMm,0);near(latheTailstockState(50).extensionMm,40);near(latheTailstockState(10).sceneExtension,-.05);near(latheTailstockState(4).handwheelAngle,2*Math.PI);
 for(let i=0;i<=200;i++){const x=LATHE.carriageMin+(LATHE.carriageMax-LATHE.carriageMin)*i/200,c=latheClearance(x);assert.deepEqual(c.collisions,[]);assert.equal(c.outsideStroke,false)}
 assert.ok(latheClearance(LATHE.carriageMin-.01).outsideStroke);assert.ok(latheClearance(LATHE.carriageMax+.01).outsideStroke);
});
test('kinematics reject invalid values rather than propagate NaN',()=>{
 assert.throws(()=>lathePowerState(NaN));assert.throws(()=>latheThreadState(Infinity));assert.throws(()=>latheThreadState(0,{engaged:1}));assert.throws(()=>latheTailstockState(NaN));assert.throws(()=>latheClearance(Infinity));
});
function rotate(poly,angle,x=0){const c=Math.cos(angle),s=Math.sin(angle);return poly.map(([a,b])=>[a*c-b*s+x,a*s+b*c])}
function orient(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
function crosses(a,b,c,d){const e=1e-10;return orient(a,b,c)*orient(a,b,d)<-e&&orient(c,d,a)*orient(c,d,b)<-e}
function inside([x,y],p){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit}
function pointSegment(p,a,b){const x=b[0]-a[0],y=b[1]-a[1],d=x*x+y*y;if(!d)return Math.hypot(p[0]-a[0],p[1]-a[1]);const t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/d));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)}
function separation(a,b,c,d){return Math.min(pointSegment(a,c,d),pointSegment(b,c,d),pointSegment(c,a,b),pointSegment(d,a,b))}
function segments(p,pred){const result=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(pred(a,b))result.push([a,b])}return result}
test('20:60 involute change gears mesh without polygon intersection over an entire tooth cycle',()=>{
 const [a,b]=LATHE.changeGearTeeth,pa=gearOutline(a,1,LATHE.pressureAngle),pb=gearOutline(b,1,LATHE.pressureAngle),distance=(a+b)/2;
 for(let i=0;i<=72;i++){
  const theta=2*Math.PI/a*i/72,A=rotate(pa,theta),B=rotate(pb,Math.PI+Math.PI/b-theta*a/b,distance);
  const aa=segments(A,(x,y)=>Math.max(x[0],y[0])>a/2-2),bb=segments(B,(x,y)=>Math.min(x[0],y[0])<a/2+2);
  let gap=Infinity;for(const [p,q] of aa)for(const [r,s] of bb){assert.ok(!crosses(p,q,r,s),`tooth interference, sample ${i}`);gap=Math.min(gap,separation(p,q,r,s))}
  assert.ok(gap<.03,`gear separation ${gap}, sample ${i}`);assert.ok(!aa.some(([p])=>inside(p,B)));assert.ok(!bb.some(([p])=>inside(p,A)));
 }
});

test('scroll plate and three jaws follow the bevel ratio with equal radial movement',()=>{
 const open=latheChuckState(0),end=latheChuckState(LATHE_CHUCK.keyMaxAngle);near(end.scrollAngle,-2*Math.PI);near(open.radius-end.radius,LATHE_CHUCK.scrollPitch);
 for(let i=0;i<=80;i++){const s=latheChuckState(LATHE_CHUCK.keyMaxAngle*i/80);near(s.scrollAngle,-s.keyAngle/2);for(let j=0;j<3;j++){near(s.jaws[j].radius,s.radius);near(s.jaws[j].angle,j*2*Math.PI/3)}assert.ok(s.radius>0)}
 const a=scrollPoint(.3),b=scrollPoint(.3+2*Math.PI);near(b.radius-a.radius,LATHE_CHUCK.scrollPitch);
 assert.throws(()=>latheChuckState(NaN));assert.throws(()=>scrollPoint(-1));
});
test('the visible spiral has the right handedness for all three inward-moving jaws',()=>{
 for(let i=0;i<3;i++)for(let j=0;j<=80;j++){
  const s=latheChuckState(LATHE_CHUCK.keyMaxAngle*j/80),c=latheScrollAtJaw(i,s.scrollAngle),p=scrollPoint(c.theta,{innerRadius:LATHE_CHUCK.scrollInner,pitch:LATHE_CHUCK.scrollPitch}),a=LATHE_CHUCK.initialPhase+s.scrollAngle;
  const y=p.x*Math.cos(a)+p.y*Math.sin(a),z=p.x*Math.sin(a)-p.y*Math.cos(a);
  near(y,c.radius*Math.cos(c.jawAngle),1e-9);near(z,c.radius*Math.sin(c.jawAngle),1e-9);
  near(c.radius,s.radius+c.toothOffset,1e-9);assert.ok(Math.abs(c.toothOffset)<=.061);
 }
 assert.throws(()=>latheScrollAtJaw(3,0));
});
test('working lathe data has valid unique part, material, maker and source references',async()=>{
 const {default:data}=await import('../dist/data/manual-lathe.js');const {default:parts}=await import('../dist/data/manual-lathe-parts.js');const {graph}=await import('../dist/data/graph.js');
 assert.equal(data.id,'manual-lathe');assert.equal(data.makerId,'lathe');assert.equal(new Set(data.partIds).size,parts.length);assert.ok(parts.length>=22);
 for(const p of parts){assert.ok(data.partIds.includes(p.id));assert.ok(data.sources[p.source],p.id);assert.ok(Number.isInteger(p.quantity)&&p.quantity>0);assert.ok(p.materialIds.length);for(const id of p.materialIds)assert.ok(graph.materials.some(x=>x.id===id),`${p.id} material ${id}`);for(const id of p.makerIds)assert.ok(graph.makers.some(x=>x.id===id),`${p.id} maker ${id}`)}
 for(const e of data.evidence)assert.ok(data.sources[e.source],e.source);
});

test('fixed nut helix tracks the rotating screw throughout travel without surface intersection',()=>{
 const g=LATHE,pitch=g.leadMm*g.scenePerMm,basis=2.1;
 assert.ok(g.screwThreadRadius+g.screwThreadTubeRadius<g.nutThreadRadius-g.nutThreadTubeRadius);
 assert.ok(g.nutInnerRadius>g.screwThreadRadius+g.screwThreadTubeRadius);
 for(const anchor of [-1,.4,1])for(const a0 of [-3,0,1.3])for(let i=-72;i<=72;i++){
  const delta=i*Math.PI/24,centre=anchor+delta*pitch/(2*Math.PI),a=a0+delta;
  for(const localX of [-g.nutLength/2,-.03,0,.03,g.nutLength/2]){
   const actual=screwRadialAngle(centre+localX,a,basis),nut=nutRadialAngle(localX,anchor,a0,basis);
   near(Math.cos(actual),Math.cos(nut),1e-9);near(Math.sin(actual),Math.sin(nut),1e-9);
  }
 }
});
test('maker-to-tool links reject missing or duplicate ids',async()=>{
 const {default:data}=await import('../dist/data/manual-lathe.js'),{default:parts}=await import('../dist/data/manual-lathe-parts.js');
 const {graph,validateGraph}=await import('../dist/data/graph.js');
 const tool={id:'manual-lathe',name:'卧式普通车床',era:'近代',lane:'车削',from:null,status:'已完成',detailData:data};
 const working={...graph,tools:[...graph.tools.filter(t=>t.id!=='manual-lathe'),tool],parts:[...graph.parts.filter(p=>!data.partIds.includes(p.id)),...parts]};
 assert.doesNotThrow(()=>validateGraph(working));
 const missing={...working,tools:[...working.tools.filter(t=>t.id!=='manual-lathe'),{...tool,detailData:{...data,makerId:'nonexistent-maker'}}]};
 assert.throws(()=>validateGraph(missing),/missing makers id/);
 const other={...tool,id:'other-lathe',detailData:{...data,id:'other-lathe'}};
 assert.throws(()=>validateGraph({...working,tools:[...working.tools,other]}),/maker already linked/);
});
test('thread trace stays at a fixed tool contact after the workpiece rotates',async()=>{
 const {latheTracePoint}=await import('../dist/models/lathe-kinematics.js');
 for(let i=0;i<=80;i++){const angle=i*Math.PI/8,s=latheThreadState(angle,{startCarriage:0}),p=latheTracePoint(angle,s.carriage),wy=Math.cos(angle)*p.y-Math.sin(angle)*p.z,wz=Math.sin(angle)*p.y+Math.cos(angle)*p.z;near(wy,0);near(wz,.152);near(p.x,s.carriage+1.52)}
 const a=latheTracePoint(0,0),b=latheTracePoint(2*Math.PI,latheThreadState(2*Math.PI).carriage);near(b.x-a.x,LATHE.threadPitchMm*LATHE.scenePerMm);assert.throws(()=>latheTracePoint(NaN,0));
});
test('16:32 headstock and 30:30 offset-drive pairs have non-intersecting involute meshes',()=>{
 for(const [a,b] of [LATHE.headGearTeeth,[30,30]]){
  const A0=gearOutline(a,1,LATHE.pressureAngle),B0=gearOutline(b,1,LATHE.pressureAngle),centre=(a+b)/2;
  for(let i=0;i<=48;i++){const t=2*Math.PI/a*i/48,A=rotate(A0,t),B=rotate(B0,Math.PI+Math.PI/b-t*a/b,centre),aa=segments(A,(x,y)=>Math.max(x[0],y[0])>a/2-2),bb=segments(B,(x,y)=>Math.min(x[0],y[0])<a/2+2);let gap=Infinity;
   for(const [p,q] of aa)for(const [r,s] of bb){assert.ok(!crosses(p,q,r,s),`${a}:${b} phase ${i}`);gap=Math.min(gap,separation(p,q,r,s))}
   assert.ok(gap<.03,`${a}:${b} gap ${gap}`);assert.ok(!aa.some(([p])=>inside(p,B)));assert.ok(!bb.some(([p])=>inside(p,A)));
  }
 }
});
test('open V belt wraps both pulleys continuously and markers move with their surface speeds',async()=>{
 const {LATHE_BELT:c,latheBeltDimensions,latheBeltPoint}=await import('../dist/models/lathe-kinematics.js'),g=latheBeltDimensions();
 const gap=(a,b)=>Math.hypot(a.y-b.y,a.z-b.z),eps=1e-7;
 for(const t of [0,g.straight,g.straight+g.largeArc,2*g.straight+g.largeArc,g.total])assert.ok(gap(latheBeltPoint(t-eps),latheBeltPoint(t+eps))<3*eps);
 for(let i=0;i<=30;i++){const q=g.straight+g.largeArc*i/30,p=latheBeltPoint(q);near(Math.hypot(p.y-c.counterY,p.z-c.counterZ),g.R,1e-8)}
 for(let i=0;i<=30;i++){const q=2*g.straight+g.largeArc+g.smallArc*i/30,p=latheBeltPoint(q);near(Math.hypot(p.y-c.motorY,p.z-c.motorZ),g.r,1e-8)}
 const pos=g.straight+g.largeArc/2,delta=.02,p=latheBeltPoint(pos),q=latheBeltPoint(pos-delta*g.r);let ang=x=>Math.atan2(x.z-c.counterZ,x.y-c.counterY);near(ang(q)-ang(p),delta*g.r/g.R,1e-8);
 assert.throws(()=>latheBeltPoint(NaN));
});
test('every working lathe part has a defined appropriate SVG symbol',async()=>{
 const {readFileSync}=await import('node:fs'),{default:parts}=await import('../dist/data/manual-lathe-parts.js'),svg=readFileSync('dist/icons/encyclopedia.svg','utf8'),tools=readFileSync('dist/icons/drills.svg','utf8');
 for(const p of parts){assert.ok(p.icon.startsWith('lathe-'),`${p.id}: ${p.icon}`);assert.ok(svg.includes(`id="${p.icon}"`),`${p.id}: missing ${p.icon}`)}assert.ok(tools.includes('id="lathe"'));
});

test('lathe preview category map is complete, and paired change gears remain individually selectable', async()=>{
 const {LATHE_VISUAL_PARTS,LATHE_VISUAL_PROPS,classifyLatheVisuals}=await import('../dist/models/lathe-part-map.js');
 const parts=(await import('../dist/data/manual-lathe-parts.js')).default;
 const known=new Set(parts.map(p=>p.id));
 for(const [visual,id] of Object.entries(LATHE_VISUAL_PARTS))assert.ok(known.has(id),`${visual}: ${id}`);
 for(const p of parts)assert.ok(Object.values(LATHE_VISUAL_PARTS).includes(p.id),`no visual mapped to ${p.id}`);
 const examples=classifyLatheVisuals([{id:'change-driver'},{id:'change-driven'},{id:'chuck-jaw'},{id:'chuck-jaw'},{id:'half-nut'},{id:'half-nut'},{id:'lead-core'},{id:'lead-thread'},{id:'workpiece-prop'}]);
 assert.equal(examples[0].partId,examples[1].partId);assert.notEqual(examples[0].instanceId,examples[1].instanceId);
 assert.match(examples[0].label,/20 齿/);assert.match(examples[1].label,/60 齿/);
 assert.notEqual(examples[2].instanceId,examples[3].instanceId);assert.notEqual(examples[4].instanceId,examples[5].instanceId);
 assert.equal(examples[6].instanceId,examples[7].instanceId);assert.equal(examples[8].partId,null);
 assert.ok(LATHE_VISUAL_PROPS.includes('tool-prop'));assert.throws(()=>classifyLatheVisuals([{id:'misspelled-part'}]),/Unknown lathe visual/);
});
test('industrial V belt uses the sourced SBR body and polyester cord, with credited local photos',async()=>{
 const {get}=await import('../dist/data/graph.js'),p=get('parts','lathe-v-belt'),tool=get('tools','manual-lathe');
 assert.deepEqual(p.materialIds,['sbr-rubber','polyester-fiber']);assert.match(tool.detailData.sources[p.source].url,/gates\.com/);
 for(const id of p.materialIds){const m=get('materials',id);assert.ok(m.img&&m.author&&m.license&&m.licenseUrl&&m.imageUrl&&m.imageNote);assert.ok((await import('node:fs')).existsSync(`dist/${m.img}`))}
});
