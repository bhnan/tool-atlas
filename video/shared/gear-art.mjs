import {gearOutline,TRAIN} from '../../dist/models/gear-geometry.js';
// Same pitch, pressure angle and flank as the live model; the 2D teaching
// illustration has shorter, flatter tips for legibility.
export function gearPath(teeth,module){const p=gearOutline(teeth,module,TRAIN.pressure,10,.02,.5);return p.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(3)},${y.toFixed(3)}`).join(' ')+' Z'}
export function svgGear(id,teeth,module,cx,cy,phase=0,color='#84918b'){
 const r=teeth*module/2;return `<g transform="translate(${cx} ${cy})"><g id="${id}" transform="rotate(${phase})"><path d="${gearPath(teeth,module)}" fill="${color}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle r="${Math.max(6,r*.11)}" fill="#46514b"/><circle cx="${r*.60}" cy="0" r="${Math.max(5,module*.7)}" fill="#d96c00" stroke="#fff" stroke-width="2"/></g></g>`;
}
