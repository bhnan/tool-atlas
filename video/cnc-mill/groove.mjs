// Groove coordinates belong to the moving work table. Units are scene units.
export function groovePath(progress,toolLocal,axes,corners,mmToScene){
 const p=Math.max(0,Math.min(4,progress)),i=Math.min(3,Math.floor(p));
 const baseX=toolLocal.x+axes.x*mmToScene,baseZ=toolLocal.z+axes.y*mmToScene;
 const points=corners.map(([x,y])=>({x:baseX-x*mmToScene,z:baseZ-y*mmToScene}));
 const segments=[];
 for(let j=0;j<i;j++)segments.push({start:points[j],end:points[j+1]});
 const endpoint=p>=4?points[4]:{x:toolLocal.x,z:toolLocal.z};
 if(p>0&&p<4)segments.push({start:points[i],end:endpoint});
 if(p>=4&&segments.length<4)segments.push({start:points[3],end:points[4]});
 return {points,segments,endpoint,visible:p>0};
}
export function cutterDiameterAtSurface(top,bottom,surface,radiusTop,radiusBottom){
 const t=Math.max(0,Math.min(1,(surface-bottom)/(top-bottom)));
 return 2*(radiusBottom+(radiusTop-radiusBottom)*t);
}
