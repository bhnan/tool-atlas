/* Straight-bevel teaching mesh based on the spherical involute construction in
 * CQ_Gears (Copyright 2021 meadiode, Apache-2.0), bevel_gear.py and utils.py:
 * https://github.com/meadiode/cq_gears . The root join is simplified; this is
 * not a production manufacturing profile. */
const clamp=x=>Math.max(-1,Math.min(1,x));
function sphericalInvolute(base,angle){
 return Math.acos(clamp(Math.cos(angle)/Math.cos(base)))/Math.sin(base)-Math.acos(clamp(Math.tan(base)/Math.tan(angle)));
}
export function bevelGeometry(teeth,mateTeeth,module,faceWidth,pressure=Math.PI/6,steps=10,backlash=.02){
 const pitch=Math.atan(teeth/mateTeeth),rp=module*teeth/2,cone=rp/Math.sin(pitch);
 if(!(faceWidth>0&&faceWidth<cone))throw new RangeError('Invalid bevel face width');
 const base=Math.asin(Math.cos(pressure)*Math.sin(pitch)),tip=pitch+Math.atan(module/cone),root=pitch-Math.atan(1.25*module/cone),start=Math.max(base,root);
 const mirror=Math.PI/teeth+2*sphericalInvolute(base,pitch),center=mirror/2,back=backlash/teeth;
 const t=angle=>sphericalInvolute(base,angle)+back;
 const points=[],push=(gamma,theta)=>points.push([Math.sin(gamma)*Math.cos(theta),Math.sin(gamma)*Math.sin(theta),Math.cos(gamma)]);
 const pitchAngle=2*Math.PI/teeth;
 for(let i=0;i<teeth;i++){
  const c=i*pitchAngle,lo=t(start)-center,hi=mirror-t(start)-center;
  push(root,c-pitchAngle/2);push(root,c+lo);push(start,c+lo);
  for(let j=1;j<=steps;j++){const g=start+(tip-start)*j/steps;push(g,c+t(g)-center)}
  const lt=t(tip)-center,rt=mirror-t(tip)-center;
  for(let j=1;j<=4;j++)push(tip,c+lt+(rt-lt)*j/4);
  for(let j=steps-1;j>=0;j--){const g=start+(tip-start)*j/steps;push(g,c+mirror-t(g)-center)}
  push(root,c+hi);push(root,c+pitchAngle/2);
 }
 // Remove duplicate root endpoints so the triangulated shell has no degenerate seams.
 for(let i=points.length-1;i>0;i--){const a=points[i],b=points[i-1];if(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-12)points.splice(i,1)}
 if(Math.hypot(...points[0].map((v,i)=>v-points[points.length-1][i]))<1e-12)points.pop();
 const n=points.length,vertices=[],indices=[];
 for(const r of [cone,cone-faceWidth])for(const p of points)vertices.push(p[0]*r,p[1]*r,p[2]*r);
 // The fan centres sit at the pitch-cone height; they close each end.
 const outer=n*2,inner=outer+1;vertices.push(0,0,cone*Math.cos(root),0,0,(cone-faceWidth)*Math.cos(root));
 for(let i=0;i<n;i++){const j=(i+1)%n;indices.push(i,n+j,j,i,n+i,n+j,outer,i,j,inner,n+j,n+i)}
 return {vertices,indices,cone,pitch,teeth,mateTeeth};
}
