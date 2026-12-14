// Palm travel and shaft angle share one kinematic coordinate (scene units).
const topRadius=.105,bottomRadius=.13,shaftLength=3.65,shaftCenterY=.765,palmY=1.65;
const shaftRadius=bottomRadius+(topRadius-bottomRadius)*(palmY-(shaftCenterY-shaftLength/2))/shaftLength;
export const HAND_RUB=Object.freeze({limit:.25,shaftRadius,inputScale:.003,topRadius,bottomRadius,shaftLength,shaftCenterY,palmY,palmThickness:.18,palmLength:.66,palmHeight:.43});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function handRubStep(state,dx){
 if(!Number.isFinite(dx))throw TypeError('invalid palm input');
 const raw=clamp(state.raw+dx*HAND_RUB.inputScale,-HAND_RUB.limit,HAND_RUB.limit);
 const palm=HAND_RUB.limit*Math.sin(Math.PI*raw/(2*HAND_RUB.limit));
 const delta=palm-state.palm;
 return {raw,palm,angle:state.angle+delta/HAND_RUB.shaftRadius,delta};
}

// Flat inner palm face tangent to the shaft; travel is along its long axis.
export function handPalmContact(palm,side){
 if(!Number.isFinite(palm)||![-1,1].includes(side)||Math.abs(palm)>HAND_RUB.limit+1e-9)throw RangeError('invalid palm pose');
 const centerX=side*(HAND_RUB.shaftRadius+HAND_RUB.palmThickness/2),centerZ=side*palm;
 return {centerX,centerZ,gap:Math.abs(centerX)-HAND_RUB.palmThickness/2-HAND_RUB.shaftRadius,axisMargin:HAND_RUB.palmLength/2-Math.abs(centerZ)};
}
