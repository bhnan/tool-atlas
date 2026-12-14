// Illustrative reciprocating surface grinder. X = table travel, Z = crossfeed,
// Y = vertical. Dimensions and feed settings are educational, not a machine plan.
const scenePerMm=.04,crossPitchMm=5,ratchetTeeth=16,crossStep=crossPitchMm*scenePerMm/ratchetTeeth;
export const GRINDER=Object.freeze({
 scenePerMm,ratchetTeeth,tableHalfStroke:.65,crossMin:-4*crossStep,crossMax:4*crossStep,crossStep,
 traverseSeconds:2,dwellSeconds:.35,verticalMin:0,verticalMax:.40,
 crossPitchMm,verticalPitchMm:2,cylinderEnd:.80,rodBracket:1.50,
 dogHalfWidth:.06,leverHalfWidth:.04,workHalfX:1.05,workHalfZ:.45,
 wheelRadius:.38,wheelHalfWidth:.09
});
const finite=(v,name)=>{if(!Number.isFinite(v))throw new TypeError(`${name} must be finite`);return v};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function grinderRod(tableX){finite(tableX,'tableX');const g=GRINDER,x=clamp(tableX,-g.tableHalfStroke,g.tableHalfStroke),start=g.cylinderEnd,end=g.rodBracket+x;return {start,end,length:end-start,center:(start+end)/2};}
export function grinderDogs(tableX){finite(tableX,'tableX');const g=GRINDER,x=clamp(tableX,-g.tableHalfStroke,g.tableHalfStroke),offset=g.tableHalfStroke+g.dogHalfWidth+g.leverHalfWidth;return {left:x-offset,right:x+offset,leverLeft:-g.leverHalfWidth,leverRight:g.leverHalfWidth};}
export function crossFeedAngle(z){finite(z,'z');return -(clamp(z,GRINDER.crossMin,GRINDER.crossMax)-GRINDER.crossMin)/(GRINDER.crossPitchMm*GRINDER.scenePerMm)*2*Math.PI;}
export function verticalFeedAngle(y){finite(y,'y');return clamp(y,GRINDER.verticalMin,GRINDER.verticalMax)/(GRINDER.verticalPitchMm*GRINDER.scenePerMm)*2*Math.PI;}
// Each stroke finishes at a dog; only at that endpoint does the valve reverse
// and the saddle advance. A short dwell makes the intermittent step visible.
export function grindingState(seconds){
 finite(seconds,'seconds');if(seconds<0)throw new RangeError('seconds must be nonnegative');
 const g=GRINDER,steps=Math.round((g.crossMax-g.crossMin)/g.crossStep),passCount=steps+1,cycle=g.traverseSeconds+g.dwellSeconds,total=passCount*g.traverseSeconds+steps*g.dwellSeconds;
 if(seconds>=total){const pass=passCount-1,direction=pass%2===0?1:-1;return {x:direction*g.tableHalfStroke,z:g.crossMax,pass,direction,phase:'done',lever:0,finished:true,completedPasses:passCount,elapsed:total,total}}
 const pass=Math.min(steps,Math.floor((seconds+1e-10)/cycle)),within=Math.max(0,seconds-pass*cycle),direction=pass%2===0?1:-1,start=-direction*g.tableHalfStroke,baseZ=g.crossMin+pass*g.crossStep;
 if(within<g.traverseSeconds){const f=within/g.traverseSeconds,q=f*f*(3-2*f);return {x:start+direction*2*g.tableHalfStroke*q,z:baseZ,pass,direction,phase:'traverse',lever:0,finished:false,completedPasses:pass,elapsed:seconds,total}}
 const f=clamp((within-g.traverseSeconds)/g.dwellSeconds,0,1),q=f*f*(3-2*f);return {x:direction*g.tableHalfStroke,z:Math.min(g.crossMax,baseZ+g.crossStep*q),pass,direction,phase:'crossfeed',lever:direction*Math.sin(Math.PI*f),finished:false,completedPasses:pass+1,elapsed:seconds,total};
}
// Workpiece-local endpoints of the bright illustrative passes; no material is
// removed. The workpiece travels with the table and the crossfeed saddle.
export function grindingTracks(seconds){const s=grindingState(seconds),g=GRINDER,out=[];for(let i=0;i<s.completedPasses;i++){const d=i%2===0?1:-1;out.push({z:-(g.crossMin+i*g.crossStep),from:d*g.tableHalfStroke,to:-d*g.tableHalfStroke,complete:true})}if(s.phase==='traverse'){const d=s.direction;out.push({z:-(g.crossMin+s.pass*g.crossStep),from:d*g.tableHalfStroke,to:-s.x,complete:false})}return out}
// During an end-of-stroke feed, a pawl rides one particular tooth; on the
// traverse it is lifted for its return. The carrier is a teaching schematic.
export function grinderPawlState(seconds){
 const s=grindingState(seconds),pitch=2*Math.PI/GRINDER.ratchetTeeth;
 const active=s.phase==='crossfeed',baseZ=GRINDER.crossMin+s.pass*GRINDER.crossStep;
 const fraction=active?clamp((s.z-baseZ)/GRINDER.crossStep,0,1):0;
 return {active,carrierAngle:-fraction*pitch,toothAngle:crossFeedAngle(s.z)+s.pass*pitch,lift:active?0:.035};
}
// Smoothly return from any stopped pose to the machining start before traversing.
export function grinderReturnState(start,seconds,duration=1.5){
 if(!start||!['x','z','y'].every(k=>Number.isFinite(start[k]))||!Number.isFinite(seconds)||seconds<0||!Number.isFinite(duration)||duration<=0)throw new TypeError('invalid return state');
 const t=clamp(seconds/duration,0,1),q=t*t*(3-2*t),lerp=(a,b)=>a+(b-a)*q;
 return {x:lerp(start.x,-GRINDER.tableHalfStroke),z:lerp(start.z,GRINDER.crossMin),y:lerp(start.y,0),fade:1-q,done:t>=1};
}
