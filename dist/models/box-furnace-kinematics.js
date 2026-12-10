// A deterministic teaching sequence, not a validated thermal process.
export const FURNACE=Object.freeze({
 ambient:20,setpoint:820,doorTravel:1.80,doorBottomClosed:.32,
 workHeight:.68,workHalfHeight:.12,workInsideZ:.12,workOutsideZ:2.0,
 tankX:3.0,tankZ:1.65,tankTop:.80,tankBottom:.10,
 openStart:0,loadStart:1.2,closeStart:2.7,heatStart:3.9,holdStart:7.3,
 extractOpen:8.5,withdrawStart:9.7,transferStart:11.2,quenchStart:12.7,finalClose:13.8,end:15.0
});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const frac=(t,a,b)=>clamp((t-a)/(b-a));
const lerp=(a,b,t)=>a+(b-a)*t;
export function furnaceHeater(request,door){
 if(!Number.isFinite(door))throw TypeError('door position must be finite');
 return Boolean(request)&&door<=.000001;
}
export function furnaceDemoState(seconds){
 if(!Number.isFinite(seconds)||seconds<0)throw new RangeError('invalid demo time');
 const g=FURNACE,t=Math.min(seconds,g.end);let door=0,x=0,y=g.workHeight,z=g.workOutsideZ,temp=g.ambient,phase='open-loading',request=false,bubbles=false;
 if(t<g.loadStart)door=frac(t,g.openStart,g.loadStart);
 else if(t<g.closeStart){door=1;phase='load';z=lerp(g.workOutsideZ,g.workInsideZ,frac(t,g.loadStart,g.closeStart))}
 else if(t<g.heatStart){phase='close';z=g.workInsideZ;door=1-frac(t,g.closeStart,g.heatStart)}
 else if(t<g.holdStart){phase='heat';z=g.workInsideZ;request=true;temp=lerp(g.ambient,g.setpoint,frac(t,g.heatStart,g.holdStart))}
 else if(t<g.extractOpen){phase='hold';z=g.workInsideZ;request=true;temp=g.setpoint}
 else if(t<g.withdrawStart){phase='open-hot';z=g.workInsideZ;temp=g.setpoint;door=frac(t,g.extractOpen,g.withdrawStart)}
 else if(t<g.transferStart){phase='withdraw';door=1;temp=g.setpoint;z=lerp(g.workInsideZ,g.workOutsideZ,frac(t,g.withdrawStart,g.transferStart))}
 else if(t<g.quenchStart){phase='transfer';door=1;temp=g.setpoint;const u=frac(t,g.transferStart,g.quenchStart);x=lerp(0,g.tankX,u);y=lerp(g.workHeight,1.35,Math.sin(Math.PI*u/2));z=lerp(g.workOutsideZ,g.tankZ,u)}
 else {phase=t>=g.end?'done':t>=g.finalClose?'close-after-quench':'quench';door=1-frac(t,g.finalClose,g.end);temp=g.setpoint;const u=frac(t,g.quenchStart,g.finalClose);x=g.tankX;y=lerp(1.35,.38,u);z=g.tankZ;bubbles=u>.35}
 return {phase,time:t,door,heater:furnaceHeater(request,door),temperature:temp,work:{x,y,z},bubbles};
}
export function furnaceChain(door){
 if(!Number.isFinite(door))throw TypeError('invalid door position');const d=clamp(door)*FURNACE.doorTravel;
 return {doorOffset:d,loadEnd:2.36+d,freeEnd:2.00-d,hoistY:4.345,wheelAngle:d/.16};
}
