// Illustrative manual engine lathe. Millimetres and angles are teaching values,
// not a plan for a real machine. X is the spindle axis, positive toward tailstock.
export const LATHE = Object.freeze({
  leadMm:6, threadPitchMm:2, scenePerMm:.005,
  motorPulleyRadius:.20, counterPulleyRadius:.40,
  headGearTeeth:Object.freeze([16,32]), changeGearTeeth:Object.freeze([20,60]),
  gearModule:.02, pressureAngle:Math.PI/6,
  carriageMin:-.90, carriageMax:1.30, carriageHalfLength:.44,
  headstockMax:-2.25, tailstockMin:1.90,
  sleeveMin:0, sleeveMax:40, sleeveLeadMm:4, tailTravelMaxMm:70,
  screwLength:6.15, screwCoreRadius:.060, screwThreadRadius:.062, screwThreadTubeRadius:.006,
  nutInnerRadius:.073, nutThreadRadius:.072, nutThreadTubeRadius:.003, nutLength:.18
});
// One apron housing with a front inspection opening and two real side bores.
export const LATHE_APRON=Object.freeze({halfWidth:.42,sideThickness:.05,yMin:-.42,yMax:.60,zBack:.66,zFront:1.00,frontThickness:.04,windowHalfWidth:.17,windowBottom:-.12,windowTop:.36,leadY:.12,feedY:-.19,shaftZ:.80,leadHoleRadius:.085,feedHoleRadius:.050});
const finite=(value,label)=>{if(!Number.isFinite(value))throw new TypeError(`${label} must be finite`);return value};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

// One motor rotation crosses an open V belt, then an external gearbox gear pair.
// Belt speed is equal at both radii; the external gears reverse direction.
export function lathePowerState(motorAngle){
  finite(motorAngle,'motorAngle');
  const g=LATHE,beltAngle=motorAngle*g.motorPulleyRadius/g.counterPulleyRadius;
  const spindleAngle=-beltAngle*g.headGearTeeth[0]/g.headGearTeeth[1];
  return {motorAngle,beltAngle,spindleAngle,beltTravel:motorAngle*g.motorPulleyRadius,
    headDriverAngle:beltAngle,
    headDrivenAngle:Math.PI+Math.PI/g.headGearTeeth[1]+spindleAngle};
}

// The 20-tooth driver and 60-tooth driven wheel share a module and pressure
// angle. The driven wheel carries the gearbox input; the illustrative gearbox
// setting is 1:1. The half-nut moves with this right-hand screw only if engaged.
export function latheThreadState(spindleAngle,{engaged=true,startCarriage=0}={}){
  finite(spindleAngle,'spindleAngle');finite(startCarriage,'startCarriage');
  if(typeof engaged!=='boolean')throw new TypeError('engaged must be boolean');
  const g=LATHE,[driver,driven]=g.changeGearTeeth;
  const changeDriverAngle=-spindleAngle; // 1:1 external pair inside headstock
  const leadAngle=-changeDriverAngle*driver/driven;
  const signedTravelMm=engaged?leadAngle/(2*Math.PI)*g.leadMm:0;
  const carriage=startCarriage+signedTravelMm*g.scenePerMm;
  return {spindleAngle,changeDriverAngle,
    changeDrivenAngle:Math.PI+Math.PI/driven+leadAngle,leadAngle,
    signedTravelMm,carriage,withinStroke:carriage>=g.carriageMin-1e-9&&carriage<=g.carriageMax+1e-9};
}
export function latheTailstockState(extensionMm){
  finite(extensionMm,'extensionMm');const mm=clamp(extensionMm,LATHE.sleeveMin,LATHE.sleeveMax);
  return {extensionMm:mm,sceneExtension:-mm*LATHE.scenePerMm,handwheelAngle:2*Math.PI*mm/LATHE.sleeveLeadMm};
}
export function latheClearance(carriage){
  finite(carriage,'carriage');const g=LATHE;
  const left=carriage-g.carriageHalfLength-g.headstockMax;
  const right=g.tailstockMin-(carriage+g.carriageHalfLength);
  const outsideStroke=carriage<g.carriageMin-1e-9||carriage>g.carriageMax+1e-9;
  return {headstockGap:left,tailstockGap:right,outsideStroke,collisions:[...(left<0?['headstock']:[]),...(right<0?['tailstock']:[])]};
}
export const changeGearCenters=()=>LATHE.gearModule*(LATHE.changeGearTeeth[0]+LATHE.changeGearTeeth[1])/2;

// In a scroll chuck, the key pinion turns bevel teeth on the rear of the
// scroll plate. A single planar spiral then moves all jaws radially together.
// Dimensions and teeth here are purely illustrative, not manufacture geometry.
export const LATHE_CHUCK=Object.freeze({pinionTeeth:12,ringTeeth:24,scrollPitch:.09,scrollInner:.035,openRadius:.30,keyMaxAngle:4*Math.PI,initialPhase:Math.PI/2+Math.PI/24});
export function latheChuckState(keyAngle){
  finite(keyAngle,'keyAngle');const c=LATHE_CHUCK,a=clamp(keyAngle,0,c.keyMaxAngle);
  const scrollAngle=-a*c.pinionTeeth/c.ringTeeth;
  const radius=c.openRadius+c.scrollPitch*scrollAngle/(2*Math.PI);
  return {keyAngle:a,scrollAngle,radius,jaws:[0,1,2].map(i=>({angle:i*2*Math.PI/3,radius}))};
}
// Archimedean scroll centreline; theta and radius are in the disk plane.
export function scrollPoint(theta,{innerRadius=.05,pitch=LATHE_CHUCK.scrollPitch}={}){
  finite(theta,'theta');finite(innerRadius,'innerRadius');finite(pitch,'pitch');
  if(theta<0||innerRadius<=0||pitch<=0)throw new RangeError('Invalid scroll geometry');
  const r=innerRadius+pitch*theta/(2*Math.PI);return {x:r*Math.cos(theta),y:r*Math.sin(theta),radius:r};
}

// The plate spiral is wound in the opposite direction to its displayed
// polar angle. A point under each jaw therefore moves inward when the
// negatively driven scroll turns, in step with that jaw.
export function latheScrollAtJaw(index,scrollAngle){
 if(!Number.isInteger(index)||index<0||index>2)throw new RangeError('Invalid jaw index');finite(scrollAngle,'scrollAngle');
 const c=LATHE_CHUCK,phi=index*2*Math.PI/3,base=((c.initialPhase-phi)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)+4*Math.PI,theta=base+scrollAngle;
 if(theta<0||theta>6*Math.PI)throw new RangeError('Scroll contact outside displayed spiral');
 const point=scrollPoint(theta,{innerRadius:c.scrollInner,pitch:c.scrollPitch});
 return {theta,radius:point.radius,jawAngle:phi,toothOffset:c.scrollInner+c.scrollPitch*base/(2*Math.PI)-c.openRadius};
}

// Angles in the transverse nut frame of the X-aligned right-hand screw.
// The displayed ridge stays aligned with the rotating thread while the nut
// advances: x = anchor + leadAngleDelta * pitch / (2π).
export function screwRadialAngle(worldX,leadAngle,basisAngle=0){
 finite(worldX,'worldX');finite(leadAngle,'leadAngle');finite(basisAngle,'basisAngle');
 const pitch=LATHE.leadMm*LATHE.scenePerMm;
 return Math.PI-2*Math.PI*(worldX+LATHE.screwLength/2)/pitch+leadAngle-basisAngle;
}
export function nutRadialAngle(localX,anchor,leadAngleAtEngage,basisAngle=0){
 finite(localX,'localX');finite(anchor,'anchor');finite(leadAngleAtEngage,'leadAngleAtEngage');finite(basisAngle,'basisAngle');
 return screwRadialAngle(anchor+localX,leadAngleAtEngage,basisAngle);
}

export const LATHE_TOOL=Object.freeze({xOffset:0,tipZ:.15,centerY:1.30,traceRadius:.152});

// Fixed-world tool contact converted into stock-local coordinates. The path
// rotates with the workpiece and is a visible mark, not a cutting simulation.
export function latheTracePoint(spindleAngle,carriage,{stockOrigin=-1.52,toolOffset=LATHE_TOOL.xOffset,radius=LATHE_TOOL.traceRadius}={}){
 finite(spindleAngle,'spindleAngle');finite(carriage,'carriage');finite(stockOrigin,'stockOrigin');finite(toolOffset,'toolOffset');finite(radius,'radius');
 if(radius<=0)throw new RangeError('Trace radius must be positive');
 const a=Math.PI/2-spindleAngle;return {x:carriage+toolOffset-stockOrigin,y:radius*Math.cos(a),z:radius*Math.sin(a)};
}

export const LATHE_BELT=Object.freeze({x:-2.62,motorY:-.50,motorZ:-.48,counterY:1.30,counterZ:-.48});
export function latheBeltDimensions(){
 const c=LATHE_BELT,r=LATHE.motorPulleyRadius,R=LATHE.counterPulleyRadius,dy=c.counterY-c.motorY,dz=c.counterZ-c.motorZ,d=Math.hypot(dy,dz),delta=R-r;
 if(!(d>Math.abs(delta)))throw new RangeError('Belt pulleys overlap');
 const uy=dy/d,uz=dz/d,vy=-uz,vz=uy,nt=-delta/d,nb=Math.sqrt(1-nt*nt),angle=Math.atan2(nb,nt),straight=Math.sqrt(d*d-delta*delta),largeArc=2*angle*R,smallArc=(2*Math.PI-2*angle)*r;
 return {r,R,d,uy,uz,vy,vz,nt,nb,angle,straight,largeArc,smallArc,total:2*straight+largeArc+smallArc};
}
// Positive path distance runs clockwise around each wheel; therefore a
// positive right-handed pulley angle advances the path in the negative direction.
export function latheBeltPoint(distance){
 finite(distance,'belt distance');const c=LATHE_BELT,g=latheBeltDimensions(),{r,R,d,nt,nb,angle,straight,largeArc,total}=g;let q=((distance%total)+total)%total,u,v;
 if(q<straight){const t=q/straight;u=nt*r+(d+nt*R-nt*r)*t;v=nb*(r+(R-r)*t)}
 else if((q-=straight)<largeArc){const a=angle-q/R;u=d+R*Math.cos(a);v=R*Math.sin(a)}
 else if((q-=largeArc)<straight){const t=q/straight;u=d+nt*R+(nt*r-d-nt*R)*t;v=-nb*(R+(r-R)*t)}
 else{q-=straight;const a=-angle-q/r;u=r*Math.cos(a);v=r*Math.sin(a)}
 return {x:c.x,y:c.motorY+u*g.uy+v*g.vy,z:c.motorZ+u*g.uz+v*g.vz};
}
