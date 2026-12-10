// Shared markup and list behaviours for individual tool pages. The caller
// supplies tool-specific fallbacks so each existing page keeps its wording.
import {get,path} from './data/graph.js';
import {esc,link} from './ui.js';

export function makeSourceLink(data,id,missingMessage='Missing source'){
 const s=data.sources[id];if(!s)throw new Error(`${missingMessage}: ${id}`);
 return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`;
}
export function makeMakerLinks(part,root,empty='未单独列出'){
 return part.makerIds.length?part.makerIds.map(id=>link('makers',id,root)).join('、'):empty;
}
export function materialPreviews(part,root){
 return part.materialIds.map(id=>get('materials',id)).map(m=>`<div class="material-preview"><a href="${esc(path('materials',m.id,root))}"><img src="${esc(root+m.img)}" alt="${esc(m.name)}"></a><div><span class="photo-credit">材料</span><br>${link('materials',m.id,root)}</div></div>`).join('');
}
export function evidenceMarkup(items,sourceLink){
 return items.map(e=>`<article><span>${esc(e.type)}</span><p>${esc(e.text)}</p>${sourceLink(e.source)}</article>`).join('');
}
export function revealListRow(list,button){
 if(!button)return;const a=button.getBoundingClientRect(),b=list.getBoundingClientRect();
 if(a.top<b.top)list.scrollTop+=a.top-b.top;else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;
}
