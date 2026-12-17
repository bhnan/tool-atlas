import {graph,get,partUsers,materialUsers,makerUsers,makerTool,parentParts,path} from './data/graph.js';
import {esc,icon,top,footer,crumb,link,photoCredit} from './ui.js';
const root=document.body.dataset.root, kind=document.body.dataset.kind, id=document.body.dataset.id;
const names={tools:'工具',parts:'零件',materials:'材料',makers:'制作工具'};
if(!names[kind])throw new Error(`Unknown category: ${kind}`);
document.getElementById('site-header').innerHTML=top(root,kind);document.getElementById('site-footer').innerHTML=footer();
const container=document.getElementById('content');
const card=(entity,type)=>{
 const name=entity.name||entity.title, artwork=type==='materials'?`<img src="${esc(root+entity.img)}" alt="${esc(name)}照片">`:type==='tools'?`<svg class="catalog-icon" aria-hidden="true"><use href="${esc(root)}icons/drills.svg#${esc(entity.icon)}"></use></svg>`:icon(entity.icon||({parts:'part',makers:'maker'}[type]),root);
 const summary=entity.desc||entity.note||entity.process||'', label=type==='tools'?(entity.status==='已完成'?'可探索':entity.status==='下一个'?'制作中 · 下一个':'制作中'):(entity.era||'复原示意');
 const meta=type==='tools'?[entity.era,label,entity.detailData?`本模型 ${entity.detailData.partIds.length} 类主要组件`:null].filter(Boolean).join(' · '):label;
 const inner=`<span class="card-art">${artwork}</span><span class="row-content"><strong>${esc(name)}</strong><small>${esc(meta)}</small><p>${esc(summary)}</p><span class="kind-tag kind-${esc(type)}">${esc(names[type])}</span></span>${type==='tools'&&entity.status!=='已完成'?'': '<span class="row-arrow" aria-hidden="true">↗</span>'}`;
 if(type==='tools'&&entity.status!=='已完成')return `<div class="entity-card planned" aria-label="${esc(name)}，${esc(label)}">${inner}</div>`;
 return `<a class="entity-card" href="${esc(path(type,entity.id,root))}">${inner}</a>`;
};
const interleaveByTool=items=>{const buckets=new Map();for(const item of items){const key=partUsers(item.id)[0]?.id||'';if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(item)}const result=[];while([...buckets.values()].some(a=>a.length))for(const a of buckets.values())if(a.length)result.push(a.shift());return result};
const rows=(values,render)=>values.length?values.map(render).join(''):'<tr><td class="muted" colspan="3">当前没有关联条目。</td></tr>';
function list(){
 const items=graph[kind];const title=names[kind];const description={tools:'按功能浏览工具；已完成的条目可进入详情。',parts:'工具由哪些零件组成？从部件出发，了解它们的材料与工艺。',materials:'每一种材料都有自己的来源和用途。',makers:'认识制作零件时使用的工具。'}[kind];
 let content;
 if(kind==='tools') content=[...new Set(items.map(x=>x.lane))].map((lane,i)=>`<div id="${lane==='钻孔'?'drilling':lane==='铣削'?'milling':lane==='车削'?'turning':lane==='磨削'?'grinding':lane==='热处理'?'heat-treatment':lane==='计算与通信'?'computing':'lane-'+i}" class="group-title"><h2>${esc(lane)}</h2></div><div class="entity-grid">${items.filter(x=>x.lane===lane).map(x=>card(x,kind)).join('')}</div>`).join('');
 else content=`<div class="entity-grid">${items.map(x=>card(x,kind)).join('')}</div>`;
 container.innerHTML=crumb([{name:'首页',href:root},{name:title}])+`<section class="listing"><div class="page-heading"><p class="eyebrow">THE TOOL ATLAS / ${esc(title)}</p><h1>${esc(title)}图鉴</h1><p>${esc(description)}</p></div>${content}</section>`;
}
function detail(){
 const item=get(kind,id), title=names[kind];let description=item.desc||item.process||'';
 let art=kind==='materials'?`<img src="${esc(root+item.img)}" alt="${esc(item.name)}照片">`:icon(item.icon||({parts:'part',makers:'maker'}[kind]),root);
 let sections='';
 if(kind==='parts'){
  const materialLinks=item.materialIds.map(x=>link('materials',x,root)).join('、');
  const source=partUsers(id).map(t=>t.detailData.sources[item.source]).find(Boolean);
  const citation=source?`<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)}</a>`:'来源待补';
  const makerLinks=item.makerIds.length?item.makerIds.map(x=>link('makers',x,root)).join('、'):(item.childPartIds?.length?'参见子组件': '未单独列出');
  sections+=`<section><h2>零件配方</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>材料</th><th>工艺</th><th>制作工具</th></tr></thead><tbody><tr><td>${materialLinks}</td><td>${esc(item.process)}</td><td>${makerLinks}</td></tr></tbody></table></div><p class="notice">${esc(item.provenance)}；这是教学示意，不代表唯一做法或某款产品的完整工艺。参考：${citation}</p></section>`;
  sections+=item.childPartIds?.length?`<section><h2>包含的子组件</h2><p>${item.childPartIds.map(x=>link('parts',x,root)+' × '+get('parts',x).quantity).join('、')}</p></section>`:'';
  const usage=parentParts(id).map(p=>`<tr><td>${link('parts',p.id,root)}</td><td>直接组成零件</td></tr>`).concat(partUsers(id).map(t=>`<tr><td>${link('tools',t.id,root)}</td><td>本模型中使用</td></tr>`));
  sections+=`<section><h2>用于</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>组件或工具</th><th>用途</th></tr></thead><tbody>${usage.join('')||'<tr><td colspan="2">暂无</td></tr>'}</tbody></table></div></section>`;
 }
 if(kind==='materials'){
  const users=materialUsers(id);sections+=`<section><h2>来源</h2><p>${esc(item.origin)} ${item.originSource?`<a href="${esc(item.originSource)}" target="_blank" rel="noopener noreferrer">参考资料</a>`:''}</p></section>`;
  let useRows=interleaveByTool(users.parts).map(p=>`<tr><td>${link('parts',p.id,root)}</td><td>零件材料 · ${partUsers(p.id).map(t=>link('tools',t.id,root)).join('、')||'未关联工具'}</td></tr>`).concat(users.optionalTools.map(t=>`<tr><td>${link('tools',t.id,root)}</td><td>可选材料（当前模型未加入）</td></tr>`));
  sections+=`<section><h2>用于</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>零件或工具</th><th>用途</th></tr></thead><tbody>${useRows.length?useRows.join(''):'<tr><td colspan="2" class="muted">当前没有关联条目。</td></tr>'}</tbody></table></div></section>`;
 }
 if(kind==='makers'){
  const tool=makerTool(id);if(tool)sections+=`<section><h2>完整工具页</h2><p>${link('tools',tool.id,root)}：查看完整结构与交互演示。</p></section>`;
  sections+=`<section><h2>做出什么</h2><p>${esc(item.output)}</p><p class="photo-credit">原理示意 · <a href="${esc(item.source)}" target="_blank" rel="noopener noreferrer">参考资料</a></p></section>`;
  sections+=`<section><h2>用于</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>零件</th><th>用途</th></tr></thead><tbody>${rows(interleaveByTool(makerUsers(id)),p=>`<tr><td>${link('parts',p.id,root)}</td><td>制作或修整该零件 · ${partUsers(p.id).map(t=>link('tools',t.id,root)).join('、')||'未关联工具'}</td></tr>`)}</tbody></table></div></section>`;
 }
 container.innerHTML=crumb([{name:'首页',href:root},{name:title,href:root+kind+'/'},{name:item.name}])+`<div class="entity-layout"><article class="entity-main"><p class="eyebrow">${esc(title)} / FIELD GUIDE</p><h1>${esc(item.name)}</h1><p>${esc(description)}</p>${sections}</article><aside class="info-box"><h2>${esc(item.name)}</h2><div class="info-art">${art}</div><dl><dt>类型</dt><dd>${esc(title)}</dd><dt>时代</dt><dd>${esc(item.era||'复原示意')}</dd></dl>${kind==='materials'?photoCredit(item):'<p class="photo-credit">项目原创示意图，不代表实物比例。</p>'}</aside></div>`;
}
if(id){if(kind==='tools')throw new Error('Tool detail uses its own page');detail()}else list();
