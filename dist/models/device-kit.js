export const clamp=x=>Math.max(0,Math.min(1,x));
export function ease(x){x=clamp(x);return x*x*(3-2*x)}
export const step=(t,a,b)=>ease((t-a)/(b-a));
export function approach(v,to,d){return v+Math.sign(to-v)*Math.min(Math.abs(to-v),d)}
export function kit(T,scene,parts){
 const meshes=[],keys=new Map(parts.map(p=>[p.key,p.id])),id=key=>{if(!keys.has(key))throw Error('Missing device part '+key);return keys.get(key)};
 const vec=a=>new T.Vector3(...a);
 function put(parent,obj,xyz){obj.position.set(...xyz);parent.add(obj);return obj}
 const group=(parent=scene,xyz=[0,0,0])=>put(parent,new T.Group(),xyz);
 function mesh(g,key,geo,pos,c,opacity=1){
  const mat=new T.MeshStandardMaterial({color:c,metalness:.24,roughness:.55,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide});
  const o=put(g,new T.Mesh(geo,mat),pos);if(key){o.userData.part=id(key);meshes.push(o)}return o
 }
 const box=(g,key,p,s,c,o)=>mesh(g,key,new T.BoxGeometry(...s),p,c,o);
 // Subdivide just the bevel strips so the planar face keeps its dimensions.
 function rounded(g,key,p,d,r,c){
  const geo=new T.BoxGeometry(...d,5,5,5),v=geo.attributes.position;
  const point=new T.Vector3(),inner=new T.Vector3(),half=vec(d).multiplyScalar(.5);
  for(let i=0;i<v.count;i++){
   point.fromBufferAttribute(v,i);
   for(const axis of ['x','y','z']){
    const h=half[axis],f=point[axis]/h;
    inner[axis]=Math.sign(f)*(h-r);
    point[axis]=Math.sign(f)*(h-r+Math.round((Math.abs(f)-.2)*2.5)*r/2)
   }
   point.sub(inner).setLength(r).add(inner);
   v.setXYZ(i,point.x,point.y,point.z)
  }
  geo.computeVertexNormals();return mesh(g,key,geo,p,c)
 }
 function disc(g,key,p,r,h,c,axis='z',n=32){
  const o=mesh(g,key,new T.CylinderGeometry(r,r,h,n),p,c);
  if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o
 }
 function tube(g,key,points,r,c){
  const line=new T.CatmullRomCurve3(points.map(vec));const o=mesh(g,key,new T.TubeGeometry(line,48,r,8,false),[0,0,0],c);o.userData.line=line;return o
 }
 function fan(g,key,p,r,axis='z'){
  const rotor=group(g,p);if(axis==='x')rotor.rotation.y=Math.PI/2;if(axis==='y')rotor.rotation.x=-Math.PI/2;
  const hub=group(rotor);disc(hub,key,[0,0,0],r*.24,.09,0x334a52);
  mesh(rotor,key,new T.TorusGeometry(r,.035,8,40),[0,0,0],0x263c48);
  for(let i=0;i<7;i++){
   const arm=group(hub);arm.rotation.z=i*2*Math.PI/7;
   const blade=mesh(arm,key,new T.SphereGeometry(1,10,6),[0,r*.55,0],i?0x517779:0xb86b35);
   blade.scale.set(.197*r,.4*r,.03);blade.rotation.set(0,Math.PI/10,.4)
  }return hub
 }
 function flow(g,pts,c){
  const path=tube(g,null,pts,.016,c),dot=mesh(g,null,new T.SphereGeometry(.054,10,8),[0,0,0],c);
  dot.material.emissive.setHex(c);return (on,t)=>{path.visible=dot.visible=on;if(on)dot.position.copy(path.userData.line.getPointAt(t%1))}
 }
 return {T,scene,meshes,id,group,mesh,box,rounded,disc,tube,fan,flow}
}
