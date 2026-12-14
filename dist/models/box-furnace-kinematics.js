// A deterministic teaching sequence, not a validated thermal process.
export const FURNACE=Object.freeze({
 ambient:20,setpoint:820,doorTravel:1.80,doorBottomClosed:.32,
 workHeight:.68,workHalfHeight:.12,workInsideZ:.12,workOutsideZ:2.0,
 tankX:3.0,tankZ:1.65,tankTop:.80,tankBottom:.10,waterCenter:.78,waterThickness:.015,bubbleThreshold:80,
 openStart:0,loadStart:1.2,closeStart:2.7,heatStart:3.9,holdStart:7.3,
 extractOpen:8.5,withdrawStart:9.7,transferStart:11.2,quenchStart:12.7,fullyLowered:13.8,finalClose:17.4,end:18.8
});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const frac=(t,a,b)=>clamp((t-a)/(b-a));
const lerp=(a,b,t)=>a+(b-a)*t;
export function furnaceHeater(request,door){
 if(!Number.isFinite(door))throw TypeError('door position must be finite');
 return Boolean(request)&&door<=.000001;
}
export function furnaceDemoState(seconds,{waterLevel=FURNACE.waterCenter+FURNACE.waterThickness/2}={}){
 if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(waterLevel))throw new RangeError('invalid demo time or water level');
 const g=FURNACE,t=Math.min(seconds,g.end);let door=0,x=0,y=g.workHeight,z=g.workOutsideZ,temp=g.ambient,phase='open-loading',request=false,bubbles=false;
 if(t<g.loadStart)door=frac(t,g.openStart,g.loadStart);
 else if(t<g.closeStart){door=1;phase='load';z=lerp(g.workOutsideZ,g.workInsideZ,frac(t,g.loadStart,g.closeStart))}
 else if(t<g.heatStart){phase='close';z=g.workInsideZ;door=1-frac(t,g.closeStart,g.heatStart)}
 else if(t<g.holdStart){phase='heat';z=g.workInsideZ;request=true;temp=lerp(g.ambient,g.setpoint,frac(t,g.heatStart,g.holdStart))}
 else if(t<g.extractOpen){phase='hold';z=g.workInsideZ;request=true;temp=g.setpoint}
 else if(t<g.withdrawStart){phase='open-hot';z=g.workInsideZ;temp=g.setpoint;door=frac(t,g.extractOpen,g.withdrawStart)}
 else if(t<g.transferStart){phase='withdraw';door=1;temp=g.setpoint;z=lerp(g.workInsideZ,g.workOutsideZ,frac(t,g.withdrawStart,g.transferStart))}
 else if(t<g.quenchStart){phase='transfer';door=1;temp=g.setpoint;const u=frac(t,g.transferStart,g.quenchStart);x=lerp(0,g.tankX,u);y=lerp(g.workHeight,1.35,Math.sin(Math.PI*u/2));z=lerp(g.workOutsideZ,g.tankZ,u)}
 else {phase=t>=g.end?'done':t>=g.finalClose?'close-after-quench':'quench';door=1-frac(t,g.finalClose,g.end);temp=g.setpoint;const u=frac(t,g.quenchStart,g.fullyLowered);x=g.tankX;y=lerp(1.35,.38,u);z=g.tankZ}
 const inTank=Math.hypot(x-g.tankX,z-g.tankZ)<.54;
 const immersion=inTank?clamp((waterLevel-(y-g.workHalfHeight))/(2*g.workHalfHeight)):0;
 const touching=inTank&&y-g.workHalfHeight<=waterLevel;
 let workTemperature=temp;
 let contactAt=Infinity,ramp=0;
 if(t>=g.quenchStart){const v=(1.35-.38)/(g.fullyLowered-g.quenchStart);contactAt=g.quenchStart+(1.35-g.workHalfHeight-waterLevel)/v;const age=Math.max(0,t-contactAt);ramp=2*g.workHalfHeight/v;const integral=age<ramp?age*age/(2*ramp):age-ramp/2;workTemperature=g.ambient+(g.setpoint-g.ambient)*Math.exp(-.85*integral)}
 bubbles=touching&&workTemperature>g.bubbleThreshold;
 const peakAt=contactAt+ramp+.5,peakTemperature=g.ambient+(g.setpoint-g.ambient)*Math.exp(-.85*(ramp/2+.5));
 const rise=clamp((t-contactAt)/(ramp+.5));
 const fade=t<peakAt?1:clamp((workTemperature-g.bubbleThreshold)/(peakTemperature-g.bubbleThreshold));
 const bubbleIntensity=bubbles?immersion*rise*fade:0;
 return {phase,time:t,door,heater:furnaceHeater(request,door),temperature:temp,furnaceTemperature:temp,workTemperature,waterLevel,contact:touching,immersion,bubbles,bubbleIntensity,work:{x,y,z}};
}
export function furnaceChain(door){
 if(!Number.isFinite(door))throw TypeError('invalid door position');const d=clamp(door)*FURNACE.doorTravel;
 return {doorOffset:d,loadEnd:2.36+d,freeEnd:2.00-d,hoistY:4.345,wheelAngle:d/.16};
}
