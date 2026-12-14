// One seekable coordinate drives both palms and the projected shaft rotation.
export function handVideoSample(seconds){
 const t=Math.max(0,Math.min(3.6,Number(seconds)||0)),radius=15,palm=-14*Math.cos(Math.PI*t/.6),angle=palm/radius;
 return {palm,angle,stripeX:radius*Math.sin(angle),stripeScale:Math.cos(angle),tipDegrees:angle*180/Math.PI};
}
