import { mkdir, writeFile } from 'node:fs/promises';
import { graph } from '../dist/data/graph.js';
const labels={tools:'工具',parts:'零件',materials:'材料',makers:'制作工具'};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function page(kind,id='') {
  const depth=id?'../../':'../';
  const title=id ? graph[kind].find(x=>x.id===id)?.name : `${labels[kind]}图鉴`;
  if(!title) throw new Error(`missing page id ${kind}/${id}`);
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · 工具图谱</title><link rel="stylesheet" href="${depth}wiki.css"><link rel="stylesheet" href="${depth}theme.css"><script src="${depth}theme.js"></script><script src="${depth}errors.js"></script></head><body data-root="${depth}" data-kind="${kind}"${id?` data-id="${id}"`:''}><div id="site-header" class="site-header"></div><div id="app-error" class="error-banner" hidden></div><main class="page-shell" id="content"></main><footer id="site-footer" class="site-footer"></footer><script type="module" src="${depth}entity.js"></script></body></html>\n`;
}
for(const kind of Object.keys(labels)){
  await mkdir(`dist/${kind}`,{recursive:true});
  await writeFile(`dist/${kind}/index.html`,page(kind));
  if(kind==='tools')continue;
  for(const item of graph[kind]) {await mkdir(`dist/${kind}/${item.id}`,{recursive:true});await writeFile(`dist/${kind}/${item.id}/index.html`,page(kind,item.id));}
}
console.log('Generated category and entity pages.');
