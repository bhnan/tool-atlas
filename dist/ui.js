import {get,path} from './data/graph.js';
export const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function icon(id,root='',className='art-icon') { return `<svg class="${esc(className)}" aria-hidden="true"><use href="${esc(root)}icons/encyclopedia.svg#${esc(id)}"></use></svg>`; }
export function link(kind,id,root='') { const v=get(kind,id);return `<a href="${esc(path(kind,id,root))}">${esc(v.name || v.title)}</a>`; }
export function top(root='',active='') {
 const entries=[['tools','工具'],['parts','零件'],['materials','材料'],['makers','制作工具'],['evolution','演化图']];
 return `<div class="top-inner"><a class="site-brand" href="${esc(root)}"><span class="brand-symbol">✳</span><span><b>工具图谱</b><small>THE TOOL ATLAS</small></span></a><nav class="site-nav" aria-label="主要导航">${entries.map(([id,label])=>`<a ${active===id?'aria-current="page"':''} href="${esc(root+id+'/')}">${esc(label)}</a>`).join('')}</nav><span class="top-edition">钻孔篇 · 展示样品</span></div>`;
}
export function footer(){return '<div><b>工具图谱</b><p>从一件工具，理解制造的世界。</p></div><span>所有复原示意均需结合来源阅读</span>';}
export function crumb(items) { return `<nav class="crumb" aria-label="面包屑"><ol>${items.map((x,i)=>`<li>${x.href?`<a href="${esc(x.href)}">${esc(x.name)}</a>`:`<span ${i===items.length-1?'aria-current="page"':''}>${esc(x.name)}</span>`}</li>`).join('')}</ol></nav>`; }
export function photoCredit(m){return `<p class="photo-credit">图片：${esc(m.author)} · <a href="${esc(m.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(m.license)}</a> · <a href="${esc(m.imageUrl)}" target="_blank" rel="noopener noreferrer">原图</a><br>${esc(m.imageNote)}</p>`;}
