/*
 * Route each side through a common rail outside its anchors. Horizontal
 * anchor-to-rail segments stay in the model area. Ordered rail-to-label
 * segments stay in the gutter: their endpoints have the same vertical order,
 * so they cannot cross. Left and right routes occupy disjoint half-planes.
 */
export function layoutCallouts(points, width, height, ids) {
  if (!(width > 0 && height > 0)) return [];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const groups = {left:[], right:[]};
  for (const id of ids) {
    const point=points[id];
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) throw new Error(`3D model missing part marker: ${id}`);
    const x=clamp(point.x,12,width-12), y=clamp(point.y,12,height-12);
    const side=x<=width/2?'left':'right';
    groups[side].push({id,x,y,side});
  }
  const output=[];
  for(const side of ['left','right']) {
    const rows=groups[side].sort((a,b)=>a.y-b.y || a.x-b.x || a.id.localeCompare(b.id));
    if(!rows.length) continue;
    const rail=side==='left'?Math.min(...rows.map(p=>p.x)):Math.max(...rows.map(p=>p.x));
    const port=side==='left'?Math.max(4,Math.min(110,rail-3)):Math.min(width-4,Math.max(width-110,rail+3));
    const top=65,bottom=Math.max(top,height-65);
    for(let i=0;i<rows.length;i++){
      const p=rows[i];
      // One label stays close to its anchor. Multiple labels are evenly spread
      // in the original anchor order and remain inside the view's safe area.
      const labelY=rows.length===1?clamp(p.y,top,bottom):top+i*(bottom-top)/(rows.length-1);
      output.push({...p,rail,port,labelY,textX:side==='left'?port-5:port+5,textAnchor:side==='left'?'end':'start',textSpace:side==='left'?Math.max(1,port-10):Math.max(1,width-port-10),path:`M ${p.x} ${p.y} H ${rail} L ${port} ${labelY-4}`});
    }
  }
  return output;
}
