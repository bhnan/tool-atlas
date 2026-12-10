// Dimensioned teaching model: one scene unit = 100 mm. These values are
// illustrative, not the specifications of any real machine.
export const MM_TO_SCENE=.01;
export const LEAD_MM=10;
// Shared by the renderer and clearance tests; units are scene units unless noted.
export const MILL=Object.freeze({
 baseDepth:4.5,baseZ:-.35,baseTop:.38,baseChannelHalfWidth:.27,controlX:3.0,
 pillarZ:-2.2,pillarDepth:.65,pillarHeight:5.2,pillarY:2.98,capY:5.4,
 columnHardwareZ:-1.70,zScrewY:3.225,zScrewLength:2.47,
 yScrewY:.47,yScrewLength:3.6,yRailLength:3.0,xRailLength:3.6,headY:3.2,headRearZ:-.80,headRearDepth:1.4,
 saddleY:.52,saddleWidth:3.65,saddleHeight:.26,saddleDepth:1.75,
 tableY:.91,tableWidth:3.05,tableHeight:.20,tableDepth:1.55,
 workY:1.13,workWidth:1.65,workHeight:.24,workDepth:1.10,
 xMin:-80,xMax:80,yMin:-75,yMax:75,zMin:-95,zMax:100,
 toolZ:.30,toolRadius:.075,toolBottomOffset:-1.20,toolLength:.32,releaseStroke:.25,maxCutDepth:.20,
 spindleOuter:.20,spindleBottom:-.775,spindleTop:.60,spindleBore:.10,spindleUpperBore:.13,spindleTaperBottom:.17,spindleTaperTop:.10,spindleTaperTopY:-.425,bearingRingRadius:.245,bearingTube:.04,
});
export const BELT=Object.freeze({motorRadius:.16,spindleRadius:.24,motorTeeth:18,spindleTeeth:27,beltTeeth:53});
export const releaseSafeZ=()=>Math.ceil((MILL.workY+MILL.workHeight/2-MILL.maxCutDepth-(MILL.headY+MILL.toolBottomOffset-MILL.releaseStroke))/MM_TO_SCENE-1e-9);
export const axisAngle=mm=>mm/LEAD_MM*2*Math.PI;
export const axisTravel=mm=>mm*MM_TO_SCENE;
export const spindleAngle=motorAngle=>motorAngle*BELT.motorTeeth/BELT.spindleTeeth;
export const beltToothPitch=()=>2*Math.PI*BELT.motorRadius/BELT.motorTeeth;
function lengthForCenters(d){const {motorRadius:r,spindleRadius:R}=BELT,delta=R-r,a=Math.asin(delta/d);return 2*Math.sqrt(d*d-delta*delta)+r*(Math.PI-2*a)+R*(Math.PI+2*a)}
// Set the center distance so 53 equal pitch teeth fit around the open belt.
export function beltCenters(){let a=BELT.spindleRadius-BELT.motorRadius+1e-9,b=3,target=BELT.beltTeeth*beltToothPitch();for(let i=0;i<70;i++){let m=(a+b)/2;if(lengthForCenters(m)<target)a=m;else b=m}return(a+b)/2}
export function beltDimensions(){const d=beltCenters(),r=BELT.motorRadius,R=BELT.spindleRadius,delta=R-r,nx=-delta/d,nz=Math.sqrt(1-nx*nx),theta=Math.atan2(nz,nx),straight=Math.sqrt(d*d-delta*delta),largeArc=2*theta*R,smallArc=(2*Math.PI-2*theta)*r,total=2*straight+largeArc+smallArc;return {d,r,R,theta,straight,largeArc,smallArc,total,pitch:beltToothPitch()}}
// Belt loop in the horizontal X/Z plane, motor center (-d, 0), spindle (0, 0).
// `s` increases along top motor→spindle, clockwise around spindle, then back.
export function beltPoint(s){
 const {d,r,R,theta,straight,largeArc,total}=beltDimensions();let q=((s%total)+total)%total;
 const top1={x:-d+r*Math.cos(theta),z:r*Math.sin(theta)},top2={x:R*Math.cos(theta),z:R*Math.sin(theta)},bottom1={x:top1.x,z:-top1.z},bottom2={x:top2.x,z:-top2.z};
 if(q<straight){let t=q/straight;return {x:top1.x+(top2.x-top1.x)*t,z:top1.z+(top2.z-top1.z)*t}}
 q-=straight;if(q<largeArc){let a=theta-q/R;return {x:R*Math.cos(a),z:R*Math.sin(a)}}
 q-=largeArc;if(q<straight){let t=q/straight;return {x:bottom2.x+(bottom1.x-bottom2.x)*t,z:bottom2.z+(bottom1.z-bottom2.z)*t}}
 q-=straight;let a=-theta-q/r;return {x:-d+r*Math.cos(a),z:r*Math.sin(a)};
}
// Tooth sets are phase-aligned with the same continuous belt distance.
export function beltState(phase){const d=beltDimensions();return {motorRotation:phase/d.r,spindleRotation:phase/d.R,motorToothBase:-d.theta+(2*d.straight+d.largeArc)/d.r,spindleToothBase:d.theta+d.straight/d.R,phase}}
const lerp=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
// Work coordinates in mm; the table traces a rectangle beneath the fixed tool.
export const CUT_CORNERS=Object.freeze([[-55,10],[55,10],[55,70],[-55,70],[-55,10]].map(Object.freeze));
export function machiningState(seconds,initial={x:0,y:0,z:0}){
 const t=Math.max(0,Math.min(15,seconds));let x=0,y=0,z=0,progress=0,cutting=false;
 if(t<2){x=lerp(initial.x,-55,t/2);y=lerp(initial.y,10,t/2);z=lerp(initial.z,0,t/2)}
 else if(t<4){x=-55;y=10;z=lerp(0,-95,(t-2)/2)}
 else if(t<13.2){const u=(t-4)/2.3,i=Math.min(3,Math.floor(u)),f=u-i;x=lerp(CUT_CORNERS[i][0],CUT_CORNERS[i+1][0],f);y=lerp(CUT_CORNERS[i][1],CUT_CORNERS[i+1][1],f);z=-95;progress=Math.min(4,u);cutting=true}
 else{x=-55;y=10;z=lerp(-95,0,(t-13.2)/1.3);progress=4}
 return {x,y,z,progress,cutting,spindleMotorAngle:t*2*Math.PI*2};
}

// Conservative AABBs of the actual rendered solids, in the assembled state.
// Sliders are intentionally mounted on the rails; tool/workpiece contact is
// checked separately because their overlap is the illustrative cut.
const box=(name,x,y,z,w,h,d)=>({name,min:[x-w/2,y-h/2,z-d/2],max:[x+w/2,y+h/2,z+d/2]});
const overlaps=(a,b)=>a.min.every((v,i)=>v<b.max[i]-1e-9&&b.min[i]<a.max[i]-1e-9);
export function millClearance(state){
 const g=MILL,X=axisTravel(state.x),Y=axisTravel(state.y),H=g.headY+axisTravel(state.z),release=Math.max(0,Math.min(1,state.release||0)),supportOffset=g.zScrewLength/2-.04;
 const base=[box('底座底板',0,.02,g.baseZ,4.4,.04,g.baseDepth),...[-1,1].map(s=>box('底座侧体',s*1.235,.21,g.baseZ,1.93,.34,g.baseDepth))];
 const fixed=[...base,box('控制柜',g.controlX,1.30,-.4,.75,2.35,.72),box('立柱',0,g.pillarY,g.pillarZ,2.15,g.pillarHeight,g.pillarDepth),box('立柱顶梁',0,g.capY,g.pillarZ+.27,2.15,.38,1.22),
  box('Z 丝杠',.42,g.zScrewY,g.columnHardwareZ,.136,g.zScrewLength,.136),
  ...[-1,1].map(s=>box('Z 轴承座',.42,g.zScrewY+s*supportOffset,g.columnHardwareZ,.25,.16,.25)),
  box('Y 电机',0,g.yScrewY,g.yScrewLength/2+.36,.32,.32,.42),...[-1,1].map(sign=>box('Y 轴承座',0,g.yScrewY,sign*(g.yScrewLength/2-.04),.25,.25,.16))];
 const moving=[box('床鞍',0,g.saddleY,Y,g.saddleWidth,g.saddleHeight,g.saddleDepth),box('工作台',X,g.tableY,Y,g.tableWidth,g.tableHeight,g.tableDepth),box('工件',X,g.workY,Y,g.workWidth,g.workHeight,g.workDepth),
  box('主轴箱后体',0,H+.12,g.headRearZ,2,.72,g.headRearDepth),box('主轴箱前体',0,H+.12,.30,2,.72,.80),
  ...[-.72,.42,.72].map(x=>box('主轴箱连接筋',x,H,-1.55,.18,.26,.10)),
  box('主轴',0,H-.10+(g.spindleTop+g.spindleBottom)/2,.30,2*g.spindleOuter,g.spindleTop-g.spindleBottom,2*g.spindleOuter),box('主轴上轴',0,H+.60,.30,.14,.50,.14),box('刀柄',0,H-.70-g.releaseStroke*release,.30,.34,.35,.34),
  box('刀具',0,H+g.toolBottomOffset-g.releaseStroke*release+g.toolLength/2,g.toolZ,2*g.toolRadius,g.toolLength,2*g.toolRadius)];
 const collisions=[];for(const a of moving)for(const b of fixed)if(overlaps(a,b))collisions.push(`${a.name} / ${b.name}`);
 const toolBottom=H+g.toolBottomOffset-g.releaseStroke*release,tableTop=g.tableY+g.tableHeight/2,workTop=g.workY+g.workHeight/2;
 return {collisions,toolBottom,tableTop,workTop,maxCutDepth:Math.max(0,workTop-toolBottom)};
}
