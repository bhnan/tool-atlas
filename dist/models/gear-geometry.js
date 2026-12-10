// Involute teaching gears. A 30° pressure angle avoids standard full-depth
// undercut down to 8 teeth. Units are arbitrary; this is not a manufacturing drawing.
export const TRAIN = Object.freeze({module:0.020, pressure:Math.PI/6, teeth:Object.freeze([8,32,10,30])});
export function gearOutline(teeth, module=TRAIN.module, pressure=TRAIN.pressure, flankSteps=10, backlash=0.02, addendum=1){
 if(!Number.isInteger(teeth)||teeth<8||!(module>0)||!(pressure>0&&pressure<Math.PI/2)||!(addendum>0&&addendum<=1))throw new RangeError('Invalid gear parameters');
 const r=teeth*module/2, base=r*Math.cos(pressure), outside=r+module*addendum, root=r-1.25*module;
 const inv=a=>Math.tan(a)-a;
 const half=radius=>{const t=Math.sqrt(Math.max(0,(radius/base)**2-1));return Math.PI/(2*teeth)+inv(pressure)-(t-Math.atan(t))-backlash*module/(2*r)};
 const start=Math.max(base,root), pitch=2*Math.PI/teeth, hb=half(start), ha=half(outside), points=[];
 if(ha<=0||hb>=pitch/2)throw new RangeError('Gear tooth profile collapses');
 const add=(radius,angle)=>points.push([radius*Math.cos(angle),radius*Math.sin(angle)]);
 for(let i=0;i<teeth;i++){
  const c=i*pitch; add(root,c-pitch/2);add(root,c-hb);add(start,c-hb);
  for(let j=1;j<=flankSteps;j++){const rj=start+(outside-start)*j/flankSteps;add(rj,c-half(rj))}
  for(let j=1;j<=4;j++)add(outside,c-ha+2*ha*j/4);
  for(let j=flankSteps-1;j>=0;j--){const rj=start+(outside-start)*j/flankSteps;add(rj,c+half(rj))}
  add(root,c+hb);add(root,c+pitch/2);
 }
 return points;
}
export function trainState(inputAngle){
 const [n1,n2,n3,n4]=TRAIN.teeth;const phi=Math.PI/2;
 return {motor:inputAngle,middle:-inputAngle*n1/n2,output:inputAngle*n1*n3/(n2*n4),
  pinion1:phi+inputAngle,gear1:phi+Math.PI+Math.PI/n2-inputAngle*n1/n2,
  pinion2:-phi-inputAngle*n1/n2,gear2:phi+Math.PI/n4+inputAngle*n1*n3/(n2*n4)};
}
export const trainCenterDistance=()=>TRAIN.module*(TRAIN.teeth[0]+TRAIN.teeth[1])/2;
// Conjugate spherical-involute bevel pair, illustrative (simplified roots).
export const CHUCK = Object.freeze({ringTeeth:24,keyTeeth:12,ringRadius:.34,keyRadius:.17,module:.34*2/24,faceWidth:.06,apexOffsetX:-.45,ringPhase:Math.PI/2+Math.PI/24,keyPhase:0});
export function chuckGearState(grip){const g=Math.max(0,Math.min(1,grip));const turn=g*4*Math.PI;return {keyAngle:CHUCK.keyPhase+turn,ringAngle:CHUCK.ringPhase-turn*CHUCK.keyTeeth/CHUCK.ringTeeth};}

// Simplified diagonal guide: closing moves the jaws forward and inward.
export function chuckJawState(grip){const g=Math.max(0,Math.min(1,grip));return {x:.49+.18*g,r:.22-.13*g};}
