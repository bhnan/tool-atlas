 // Seek-only adapter: machine geometry comes from the web model; the groove is a video-only illustration.
 const foundation=frame.children.slice(0,3),pillar=frame.children.slice(3,5),rails=frame.children.filter(o=>o.userData.part==='cnc-linear-rail'),yRails=rails.filter(o=>o.position.y<1),zRails=rails.filter(o=>o.position.y>1);
 const axisSet=group=>{const s=new Set();group.traverse(o=>{if(o.isMesh&&o.userData.part)s.add(o)});return s};
 const axisMeshes={x:axisSet(xAxis.base),y:axisSet(yAxis.base),z:axisSet(zAxis.base)};for(const o of xDriveDetails)axisMeshes.x.add(o);for(const o of [yNut,...yRails])axisMeshes.y.add(o);for(const o of [zNut,...zRails])axisMeshes.z.add(o);
 const orange=new THREE.MeshBasicMaterial({color:0xd96c00});const dot=parent=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.055,16,10),orange);parent.add(m);return m};
 const xDot=dot(xAxis.rotor);xDot.position.set(.08,0,0);const motorDot=dot(smallPulley);motorDot.position.set(BELT.motorRadius*.7,.09,0);const spindleDot=dot(largePulley);spindleDot.position.set(BELT.spindleRadius*.7,.09,0);
 const spindleIds=new Set(['cnc-spindle','cnc-spindle-bearing','cnc-spindle-motor','cnc-timing-belt','cnc-pulley','cnc-drawbar','cnc-disc-spring','cnc-release-cylinder','cnc-tool-holder','cnc-pull-stud']);
 const outlined=new Set(['cnc-frame','cnc-saddle','cnc-table','cnc-head','cnc-control','cnc-spindle-motor','cnc-servo-motor','cnc-tool-holder']);const white=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide,depthWrite:false});
 for(const mesh of visual){const old=mesh.material;mesh.material=new THREE.MeshBasicMaterial({color:old.color||0x888888,side:old.side,transparent:true,opacity:1});if(outlined.has(mesh.userData.part)){const e=new THREE.Mesh(mesh.geometry,white);e.scale.setScalar(1.035);e.raycast=()=>{};e.renderOrder=-1;mesh.add(e);mesh.userData.videoEdge=e}}ground.visible=false;
 // Video-only shallow-groove illustration. Width follows the actual cutter at the work surface.
 cutLine.visible=false;
 const darkGroove=new THREE.MeshBasicMaterial({color:0x77796f}),grooveFloor=new THREE.MeshBasicMaterial({color:0x96978d});
 const grooveBox=new THREE.BoxGeometry(1,1,1),grooveDisk=new THREE.CircleGeometry(1,32);
 const ribbon=()=>{const g=new THREE.Group(),edge=new THREE.Mesh(grooveBox,darkGroove),floor=new THREE.Mesh(grooveBox,grooveFloor);g.add(edge,floor);table.add(g);return {g,edge,floor}};
 const cap=()=>{const g=new THREE.Group(),edge=new THREE.Mesh(grooveDisk,darkGroove),floor=new THREE.Mesh(grooveDisk,grooveFloor);edge.rotation.x=floor.rotation.x=-Math.PI/2;g.add(edge,floor);table.add(g);return {g,edge,floor}};
 const grooveRibbons=Array.from({length:4},ribbon),grooveCaps=Array.from({length:5},cap);
 function showGroove(path,diameter){
  const top=MILL.workY-MILL.tableY+MILL.workHeight/2;
  for(let i=0;i<4;i++){const item=grooveRibbons[i],segment=path.segments[i];item.g.visible=Boolean(segment);if(!segment)continue;
   const {start:a,end:b}=segment,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);item.g.position.set((a.x+b.x)/2,top,(a.z+b.z)/2);item.g.rotation.y=-Math.atan2(dz,dx);
   item.edge.position.y=.002;item.edge.scale.set(len,.003,diameter);item.floor.position.y=.004;item.floor.scale.set(len,.001,diameter*.82);
  }
  const centers=path.visible?[path.segments[0]?.start,...path.segments.map(s=>s.end)].filter(Boolean):[];
  for(let i=0;i<grooveCaps.length;i++){const c=grooveCaps[i],p=centers[i];c.g.visible=Boolean(p);if(!p)continue;c.g.position.set(p.x,top,p.z);c.edge.position.y=.0036;c.edge.scale.setScalar(diameter/2);c.floor.position.y=.0046;c.floor.scale.setScalar(diameter*.41)}
 }
 const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,u)=>a+(b-a)*u;
 const pose={cover:[[8.6,6.6,11.4],[.25,2.5,0]],axis:[[4.6,1.4,5.8],[0,.77,.1]],wide:[[8.6,6.6,11.4],[.25,2.5,0]],belt:[[3.4,6.8,5.0],[-.35,3.75,.3]],section:[[2.8,4.7,4.0],[0,3.2,.3]],cutClose:[[3.1,2.8,4.2],[0,1.25,.3]]};
 const mix=(a,b,u)=>[a[0].map((v,i)=>lerp(v,b[0][i],u)),a[1].map((v,i)=>lerp(v,b[1][i],u))],move=(t,start,duration,amount)=>amount*Math.sin(Math.PI*smooth((t-start)/duration));
 function videoFrame(t){
  t=Math.max(0,Math.min(42,Number(t)||0));let axis='',x=0,y=0,z=0,motor=0,release=0,groove=0,cut=false,view=pose.cover,stage=6;
  if(t>=3&&t<13){stage=t<5.6?1:t<7.3?2:t<9?3:t<10.7?4:5;view=pose.wide}
  if(t>=13&&t<18.6){axis='x';x=LEAD_MM*smooth((t-14.5)/2.6);view=mix(pose.wide,pose.axis,smooth((t-13)/.7))}
  if(t>=18.6&&t<23){view=mix(pose.axis,pose.wide,smooth((t-18.6)/.65));if(t<20.05){axis='x';x=t<19?LEAD_MM*(1-smooth((t-18.6)/.4)):move(t,19,1.05,35)}else if(t<21.5){axis='y';y=move(t,20.1,1.2,40)}else{axis='z';z=move(t,21.55,1.2,-55)}}
  if(t>=23&&t<29){view=mix(pose.wide,pose.belt,smooth((t-23)/.6));motor=6*Math.PI*smooth((t-23.6)/4.8)}
  if(t>=29&&t<36){view=mix(pose.belt,pose.section,smooth((t-29)/.6));cut=true;release=smooth((t-30)/1.1)*(1-smooth((t-33)/1.1))}
  if(t>=36){const u=clamp((t-36)/6);view=mix(pose.section,pose.wide,smooth((t-36)/.5));if(t>=37.4)view=mix(pose.wide,pose.cutClose,smooth((t-37.4)/.9));const s=machiningState(machiningVideoTime(u*15));x=s.x;y=s.y;z=s.z;motor=60*Math.PI*smooth(u);groove=s.progress}
  const assembling=t>=3&&t<13,showSaddle=!assembling||stage>=2,showTable=!assembling||stage>=3,showColumn=true,showHead=!assembling||stage>=4,showSpindle=!assembling||stage>=5;
  foundation.forEach(o=>o.visible=true);pillar.forEach(o=>o.visible=showColumn);yRails.forEach(o=>o.visible=!assembling||stage>=2);zRails.forEach(o=>o.visible=!assembling||stage>=4);yAxis.base.visible=!assembling||stage>=2;zAxis.base.visible=!assembling||stage>=4;saddle.visible=showSaddle;table.visible=showTable;head.visible=showHead;control.visible=!assembling||stage>=5;
  saddle.position.y=MILL.saddleY+(assembling&&stage===2?(1-smooth((t-5.6)/.9))*.8:0);table.position.y=MILL.tableY-MILL.saddleY+(assembling&&stage===3?(1-smooth((t-7.3)/.9))*.8:0);
  values={x,y,z};updateAxes();if(assembling&&stage===4)head.position.y+=(1-smooth((t-9)/.9))*.9;
  setCutaway(cut);for(const mesh of visual){if(spindleIds.has(mesh.userData.part)&&mesh!==spindleFull)mesh.visible=showSpindle;const keep=!axis||axisMeshes[axis].has(mesh),tableGhost=axis==='x'&&mesh.userData.part==='cnc-table',mat=mesh.material;mat.opacity=keep?1:tableGhost?.48:.15;mat.depthWrite=keep;if(mat.transparent===keep){mat.transparent=!keep;mat.needsUpdate=true;}if(mesh.userData.videoEdge)mesh.userData.videoEdge.visible=keep||tableGhost}
  spindleFull.visible=showSpindle&&!cut;sectionGroup.visible=showSpindle&&cut;work.visible=!(axis==='x'&&t<18.6)&&(!assembling||stage>=5);tool.visible=showSpindle;xDot.visible=axis==='x'&&t<18.6;motorDot.visible=spindleDot.visible=t>=23&&t<29;
  pistonRod.position.y=-.29-.13*release;drawbar.position.y=-.13*release;springStack.scale.y=1-.4*release;holder.position.y=holderSeatedY-MILL.releaseStroke*release;
  const b=beltState(motor*BELT.motorRadius);smallPulley.rotation.y=b.motorRotation;largePulley.rotation.y=b.spindleRotation;motorRotor.rotation.y=b.motorRotation;spindleRotating.rotation.y=b.spindleRotation;for(let i=0;i<beltMarks.length;i++){const p=beltPoint(i*beltSpec.pitch+motor*BELT.motorRadius);beltMarks[i].position.set(p.x,beltY,p.z+beltZ)}

  // Resolve tool and work surface from the actual rendered objects and their current transforms.
  world.updateMatrixWorld(true);const toolWorld=tool.getWorldPosition(new THREE.Vector3()),surfaceWorld=work.localToWorld(new THREE.Vector3(0,MILL.workHeight/2,0)).y,toolLocal=table.worldToLocal(new THREE.Vector3(toolWorld.x,surfaceWorld,toolWorld.z));
  const shape=tool.geometry.parameters,cutBottom=MILL.headY-95*MM_TO_SCENE+MILL.toolBottomOffset,cutTop=cutBottom+shape.height,diameter=cutterDiameterAtSurface(cutTop,cutBottom,surfaceWorld,shape.radiusTop,shape.radiusBottom);
  const path=groovePath(groove,toolLocal,{x,y},CUT_CORNERS,MM_TO_SCENE);showGroove(path,diameter);drawGroove(groove);camera.position.set(...view[0]);controls.target.set(...view[1]);camera.lookAt(controls.target);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(cut){const p=spindleAssembly.getWorldPosition(new THREE.Vector3());sectionGroup.rotation.y=Math.atan2(camera.position.x-p.x,camera.position.z-p.z)}renderer.render(scene,camera);
  let audit=null;if(t>=38&&path.visible){
   table.updateWorldMatrix(true,true);const tip=grooveCaps[Math.min(path.segments.length,4)].g.getWorldPosition(new THREE.Vector3());tip.y=surfaceWorld;const cutter=new THREE.Vector3(toolWorld.x,surfaceWorld,toolWorld.z);
   const rect=renderer.domElement.getBoundingClientRect(),project=p=>{p.project(camera);return {x:rect.left+(p.x+1)*rect.width/2,y:rect.top+(1-p.y)*rect.height/2}};const slot=project(tip.clone()),tool=project(cutter.clone());
   const lastIndex=cutGeometry.drawRange.count-1,legacyWorld=cutLine.localToWorld(new THREE.Vector3(cutBuffer[lastIndex*3],cutBuffer[lastIndex*3+1],cutBuffer[lastIndex*3+2]));const legacy=project(legacyWorld);
   const bottom=project(new THREE.Vector3(toolWorld.x,toolWorld.y-shape.height/2,toolWorld.z));
   audit={slot,tool,pixelDistance:Math.hypot(slot.x-tool.x,slot.y-tool.y),legacy,legacyErrorPx:Math.hypot(legacy.x-tool.x,legacy.y-tool.y),bottom,bottomToProjectionPx:Math.hypot(bottom.x-tool.x,bottom.y-tool.y),diameter,segments:path.segments.length};
  }
  return {time:t,axis,x,y,z,stage,motor,spindle:b.spindleRotation,release,groove,cut,audit};
 }
