import {graph,get,path,descendantParts,metrics} from './data/graph.js';
import {esc,icon,top,footer,crumb,link} from './ui.js';
import {comparison} from './comparison.js';
import {layoutCallouts} from './callout-layout.js';
const root='../../',tool=get('tools','electric-drill'),data=tool.detailData,parts=data.partIds.map(id=>get('parts',id));
const byId=id=>document.getElementById(id);
const materialOf=p=>p.materialIds.map(id=>get('materials',id));
const makerLinks=p=>p.makerIds.length?p.makerIds.map(id=>link('makers',id,root)).join('、'):(p.childPartIds?.length?'参见子组件':'未单独列出');
const sourceLink=id=>{const s=data.sources[id];return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`};
const toolLinks=items=>items.map(t=>t.status==='已完成'?link('tools',t.id,root):`<span class="muted">${esc(t.name)}（制作中）</span>`).join('、');
byId('site-header').innerHTML=top(root,'tools');byId('site-footer').innerHTML=footer();
byId('breadcrumbs').innerHTML=crumb([{name:'首页',href:root},{name:'工具',href:root+'tools/'},{name:'钻孔',href:root+'tools/#drilling'},{name:data.title}]);
byId('summary').textContent=data.summary;byId('tool-title').textContent='认识'+data.title;byId('part-count').textContent=`本模型 ${parts.length} 类主要组件`;byId('model-note').textContent=data.note;byId('optional').textContent=data.optional;
byId('comparison').innerHTML=comparison(tool.id,'hand-drill',root);
const materials=[...new Set(descendantParts(tool.id).flatMap(p=>p.materialIds))];
byId('overview-parts').innerHTML=parts.map(p=>`<a href="${esc(path('parts',p.id,root))}">${icon('component',root,'overview-icon')}<span>${esc(p.name)}</span></a>`).join('');
byId('tool-info').innerHTML=`<h2>${esc(data.title)}</h2><div class="info-art"><svg class="catalog-icon" aria-hidden="true"><use href="${root}icons/drills.svg#electric"></use></svg></div><dl><dt>类型</dt><dd>钻孔工具</dd><dt>时代</dt><dd>近代 / 现代结构示意</dd><dt>动力</dt><dd>${esc(data.power)}</dd><dt>零件</dt><dd>本模型 ${parts.length} 类主要组件，展开后 ${metrics(tool.id).partTypes} 类末级零件或未展开组件</dd><dt>主要材料</dt><dd>${materials.map(id=>link('materials',id,root)).join('、')}</dd><dt>前代</dt><dd>${toolLinks([get('tools',tool.from)])}</dd><dt>后代</dt><dd>${toolLinks(graph.tools.filter(t=>t.from===tool.id))}</dd></dl><p class="photo-credit">原创示意图；演化关系是推测，不代表已证实的直接继承。</p>`;
byId('part-list').innerHTML=parts.map((p,i)=>`<button data-part="${esc(p.id)}"><i class="dot" style="background:${esc(p.color)}"></i><span><b>${esc(p.name)}</b><small>${esc(materialOf(p).map(m=>m.name).join('、'))}</small></span><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
byId('tool-recipe').innerHTML=`<tr><td>${link('tools',tool.id,root)}</td><td>${parts.map(p=>`<div>${link('parts',p.id,root)} × ${p.quantity}</div>`).join('')}</td><td>${esc(data.assembly)}</td></tr>`;
byId('part-recipes').innerHTML=descendantParts(tool.id).map(p=>`<tr><td>${link('parts',p.id,root)}${p.childPartIds?.length?`<br><small>包含：${p.childPartIds.map(id=>link('parts',id,root)).join('、')}</small>`:''}</td><td>${p.materialIds.map(id=>link('materials',id,root)).join('、')}</td><td>${esc(p.process)}</td><td>${makerLinks(p)}</td></tr>`).join('');
byId('steps').innerHTML=data.steps.map((p,i)=>`<article class="step-card"><span>${String(i+1).padStart(2,'0')} / 原理示意</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('');
byId('evidence-list').innerHTML=data.evidence.map(e=>`<article><span>${esc(e.type)}</span><p>${esc(e.text)}</p>${sourceLink(e.source)}</article>`).join('');
byId('evolution-strip').innerHTML=graph.tools.filter(t=>t.lane===tool.lane).sort((a,b)=>graph.eras.indexOf(a.era)-graph.eras.indexOf(b.era)||a.slot-b.slot).map(t=>t.status==='已完成'?`<a href="${esc(path('tools',t.id,root))}">${esc(t.name)}</a>`:`<span class="planned">${esc(t.name)} · 制作中</span>`).join('');
let model,showAll=false,selectedId=parts[0].id,hoveredId=null;
function choose(id){selectedId=id;const p=get('parts',id);if(!data.partIds.includes(id))throw new Error(`Part not in tool: ${id}`);document.querySelectorAll('[data-part]').forEach(b=>{const yes=b.dataset.part===id;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))});const previews=materialOf(p).map(m=>`<div class="material-preview"><a href="${esc(path('materials',m.id,root))}"><img src="${esc(root+m.img)}" alt="${esc(m.name)}"></a><div><span class="photo-credit">材料</span><br>${link('materials',m.id,root)}</div></div>`).join('');byId('part-detail').innerHTML=`<p class="eyebrow">${esc(p.provenance)} · 数量 ${p.quantity}</p><h3>${esc(p.name)}</h3><p class="field">${esc(p.desc)}</p>${previews}<p class="field"><b>怎么做：</b>${esc(p.process)}</p><p class="field"><b>制作工具：</b>${makerLinks(p)}</p>${p.childPartIds?.length?`<p class="field"><b>子组件：</b>${p.childPartIds.map(id=>link('parts',id,root)).join('、')}</p>`:''}<p class="field">${link('parts',p.id,root)} · ${sourceLink(p.source)}</p>`;model?.select(id)}
document.querySelectorAll('[data-part]').forEach(b=>{b.addEventListener('click',()=>choose(b.dataset.part));b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hoveredId=b.dataset.part});b.addEventListener('pointerleave',()=>{hoveredId=null});b.addEventListener('focus',()=>{hoveredId=b.dataset.part});b.addEventListener('blur',()=>{hoveredId=null})});
const svg=byId('callouts'),ns='http://www.w3.org/2000/svg',nodes={};
for(const p of parts){const group=document.createElementNS(ns,'g'),line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle'),text=document.createElementNS(ns,'text');text.textContent=p.name;group.dataset.partId=p.id;group.style.display='none';group.append(line,dot,text);svg.appendChild(group);nodes[p.id]={group,line,dot,text}}
function markers(points,w,h){
 if(!w||!h)return;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const ids=showAll?parts.map(p=>p.id):[hoveredId||selectedId];
 for(const p of parts)nodes[p.id].group.style.display='none';
 for(const p of layoutCallouts(points,w,h,ids)){
  const n=nodes[p.id];n.group.style.display='';n.line.setAttribute('d',p.path);n.dot.setAttribute('cx',p.x);n.dot.setAttribute('cy',p.y);n.dot.setAttribute('r','2.5');n.text.setAttribute('x',p.textX);n.text.setAttribute('y',p.labelY);n.text.setAttribute('text-anchor',p.textAnchor);n.text.removeAttribute('textLength');n.text.removeAttribute('lengthAdjust');if(n.text.textContent.length*13>p.textSpace){n.text.setAttribute('textLength',p.textSpace);n.text.setAttribute('lengthAdjust','spacingAndGlyphs')}
 }
}
byId('toggle-callouts').textContent='显示全部标注';byId('toggle-callouts').setAttribute('aria-pressed','false');byId('toggle-callouts').classList.remove('active');
byId('toggle-callouts').addEventListener('click',()=>{showAll=!showAll;model?.setCalloutMode(showAll);byId('toggle-callouts').textContent=showAll?'仅显示当前标注':'显示全部标注';byId('toggle-callouts').setAttribute('aria-pressed',String(showAll));byId('toggle-callouts').classList.toggle('active',showAll)});
try{const {mountModel}=await import('./models/electric-drill.js');model=mountModel({viewport:byId('viewport'),onSelect:choose,onHover:id=>{hoveredId=id},onMarkers:markers})}catch(e){console.error('三维模型不可用',e);byId('fallback').hidden=false}
choose(parts[0].id);
let expanded=false;byId('explode').addEventListener('click',()=>{expanded=!expanded;byId('explode').textContent=expanded?'装回':'拆开';model?.explode(expanded)});byId('reset-view').addEventListener('click',()=>model?.resetView());
byId('trigger').addEventListener('input',e=>{const n=Number(e.target.value);model?.setSpeed(n/100);byId('speed-text').textContent=`电机 ${n} · 卡盘 ${(n/4).toFixed(1)}（相对转速示意，4∶1）`});
byId('key').addEventListener('input',e=>{const n=Number(e.target.value);model?.setGrip(n/100);byId('key-text').textContent=n===100?'三爪夹紧（示意）':`三爪收拢 ${n}%`});
if(!model)for(const id of ['explode','reset-view','trigger','key','toggle-callouts'])byId(id).disabled=true;
