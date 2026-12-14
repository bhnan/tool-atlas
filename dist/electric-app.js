import {makeSourceLink,makeMakerLinks,materialPreviews,evidenceMarkup,revealListRow} from './tool-page-shared.js';
import {graph,get,path,descendantParts,metrics} from './data/graph.js';
import {esc,icon,top,footer,crumb,link} from './ui.js';
import {comparison} from './comparison.js';
import {layoutCallouts} from './callout-layout.js';
import {electricPartIcons} from './part-icons.js';
const root='../../',tool=get('tools','electric-drill'),data=tool.detailData,parts=data.partIds.map(id=>get('parts',id));
const allParts=descendantParts(tool.id),partIds=new Set(allParts.map(p=>p.id));
for(const p of parts)if(!electricPartIcons[p.id])throw new Error(`Missing overview icon: ${p.id}`);
const byId=id=>document.getElementById(id);
const materialOf=p=>p.materialIds.map(id=>get('materials',id));
const makerLinks=p=>makeMakerLinks(p,root,p.childPartIds?.length?'参见子组件':'未单独列出');
const sourceLink=id=>makeSourceLink(data,id);
const toolLinks=items=>items.map(t=>t.status==='已完成'?link('tools',t.id,root):`<span class="muted">${esc(t.name)}（制作中）</span>`).join('、');
byId('site-header').innerHTML=top(root,'tools');byId('site-footer').innerHTML=footer();
byId('breadcrumbs').innerHTML=crumb([{name:'首页',href:root},{name:'工具',href:root+'tools/'},{name:'钻孔',href:root+'tools/#drilling'},{name:data.title}]);
byId('summary').textContent=data.summary;byId('tool-title').textContent='认识'+data.title;byId('part-count').textContent=`本模型 ${parts.length} 类主要组件`;byId('model-note').textContent=data.note;byId('optional').textContent=data.optional;
byId('comparison').innerHTML=comparison(tool.id,'hand-drill',root);
const materials=[...new Set(descendantParts(tool.id).flatMap(p=>p.materialIds))];
byId('overview-parts').innerHTML=parts.map(p=>`<a href="${esc(path('parts',p.id,root))}">${icon(electricPartIcons[p.id],root,'overview-icon')}<span>${esc(p.name)}</span></a>`).join('');
byId('tool-info').innerHTML=`<h2>${esc(data.title)}</h2><div class="info-art"><svg class="catalog-icon" aria-hidden="true"><use href="${root}icons/drills.svg#electric"></use></svg></div><dl><dt>类型</dt><dd>钻孔工具</dd><dt>时代</dt><dd>近代 / 现代结构示意</dd><dt>动力</dt><dd>${esc(data.power)}</dd><dt>零件</dt><dd>本模型 ${parts.length} 类主要组件，展开后 ${metrics(tool.id).partTypes} 类末级零件或未展开组件</dd><dt>主要材料</dt><dd>${materials.map(id=>link('materials',id,root)).join('、')}</dd><dt>前代</dt><dd>${toolLinks([get('tools',tool.from)])}</dd><dt>后代</dt><dd>${toolLinks(graph.tools.filter(t=>t.from===tool.id))}</dd></dl><p class="photo-credit">原创示意图；演化关系是推测，不代表已证实的直接继承。</p>`;
function flatten(id,level=0){const p=get('parts',id);return [{p,level},...(p.childPartIds||[]).flatMap(child=>flatten(child,level+1))]}
const listParts=data.partIds.flatMap(id=>flatten(id));let majorNumber=0;
byId('part-list').innerHTML=listParts.map(({p,level})=>`<button data-part="${esc(p.id)}" class="${level?'subpart':''}" aria-pressed="false"><i class="dot" style="background:${esc(p.color)}"></i><span><b>${level?'↳ ':''}${esc(p.name)}</b><small>${esc(materialOf(p).map(m=>m.name).join('、'))}</small></span><span>${level?'子件':String(++majorNumber).padStart(2,'0')}</span></button>`).join('');
byId('tool-recipe').innerHTML=`<tr><td>${link('tools',tool.id,root)}</td><td>${parts.map(p=>`<div>${link('parts',p.id,root)} × ${p.quantity}</div>`).join('')}</td><td>${esc(data.assembly)}</td></tr>`;
byId('part-recipes').innerHTML=descendantParts(tool.id).map(p=>`<tr><td>${link('parts',p.id,root)}${p.childPartIds?.length?`<br><small>包含：${p.childPartIds.map(id=>link('parts',id,root)).join('、')}</small>`:''}</td><td>${p.materialIds.map(id=>link('materials',id,root)).join('、')}</td><td>${esc(p.process)}</td><td>${makerLinks(p)}</td></tr>`).join('');
byId('steps').innerHTML=data.steps.map((p,i)=>`<article class="step-card"><span>${String(i+1).padStart(2,'0')} / 原理示意</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('');
byId('evidence-list').innerHTML=evidenceMarkup(data.evidence,sourceLink);
byId('evolution-strip').innerHTML=graph.tools.filter(t=>t.lane===tool.lane).sort((a,b)=>graph.eras.indexOf(a.era)-graph.eras.indexOf(b.era)||a.slot-b.slot).map(t=>t.status==='已完成'?`<a href="${esc(path('tools',t.id,root))}">${esc(t.name)}</a>`:`<span class="planned">${esc(t.name)} · 制作中</span>`).join('');
let model,showAll=false,selectedId=null,hoveredId=null,lastKeyPhase=null;
function revealRow(button){revealListRow(byId('part-list'),button)}
function choose(id){
 if(id!==null && !partIds.has(id))throw new Error(`Part not in tool: ${id}`);
 selectedId=id;document.querySelectorAll('[data-part]').forEach(b=>{const yes=b.dataset.part===id;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))});
 if(id===null){hoveredId=null;model?.hover(null);byId('part-detail').innerHTML='<p class="muted">点击零件查看详情；点击空白处或按 Esc 取消选择。</p>';model?.select(null);return}
 const p=get('parts',id),previews=materialPreviews(p,root);
 byId('part-detail').innerHTML=`<p class="eyebrow">${esc(p.provenance)} · 数量 ${p.quantity}</p><h3>${esc(p.name)}</h3><p class="field">${esc(p.desc)}</p>${previews}<p class="field"><b>怎么做：</b>${esc(p.process)}</p><p class="field"><b>制作工具：</b>${makerLinks(p)}</p>${p.childPartIds?.length?`<p class="field"><b>子组件：</b>${p.childPartIds.map(id=>link('parts',id,root)).join('、')}</p>`:''}<p class="field">${link('parts',p.id,root)} · ${sourceLink(p.source)}</p>`;
 model?.select(id);revealRow([...document.querySelectorAll('[data-part]')].find(b=>b.dataset.part===id));
}
document.querySelectorAll('[data-part]').forEach(b=>{
 b.addEventListener('click',()=>choose(b.dataset.part));
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hoveredId=b.dataset.part;model?.hover(hoveredId)}});
 b.addEventListener('pointerleave',()=>{hoveredId=null;model?.hover(null)});
});
const svg=byId('callouts'),ns='http://www.w3.org/2000/svg',nodes={};
for(const p of allParts){const group=document.createElementNS(ns,'g'),line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle'),text=document.createElementNS(ns,'text');text.textContent=p.name;group.dataset.partId=p.id;group.style.display='none';group.append(line,dot,text);svg.appendChild(group);nodes[p.id]={group,line,dot,text}}
function markers(points,w,h){
 if(!w||!h)return;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const current=hoveredId||selectedId;const ids=showAll?[...parts.map(p=>p.id),...(current&&!data.partIds.includes(current)?[current]:[])]:(current?[current]:[]);
 for(const p of allParts)nodes[p.id].group.style.display='none';
 for(const p of layoutCallouts(points,w,h,ids)){
  const n=nodes[p.id];n.group.style.display='';n.line.setAttribute('d',p.path);n.dot.setAttribute('cx',p.x);n.dot.setAttribute('cy',p.y);n.dot.setAttribute('r','2.5');n.text.setAttribute('x',p.textX);n.text.setAttribute('y',p.labelY);n.text.setAttribute('text-anchor',p.textAnchor);n.text.removeAttribute('textLength');n.text.removeAttribute('lengthAdjust');if(n.text.textContent.length*13>p.textSpace){n.text.setAttribute('textLength',p.textSpace);n.text.setAttribute('lengthAdjust','spacingAndGlyphs')}
 }
}
byId('toggle-callouts').textContent='显示全部标注';byId('toggle-callouts').setAttribute('aria-pressed','false');byId('toggle-callouts').classList.remove('active');
byId('toggle-callouts').addEventListener('click',()=>{showAll=!showAll;model?.setCalloutMode(showAll);byId('toggle-callouts').textContent=showAll?'仅显示当前标注':'显示全部标注';byId('toggle-callouts').setAttribute('aria-pressed',String(showAll));byId('toggle-callouts').classList.toggle('active',showAll)});
try{const {mountModel}=await import('./models/electric-drill.js');model=mountModel({viewport:byId('viewport'),onSelect:choose,onHover:id=>{hoveredId=id;model?.hover(id)},onMarkers:markers,onState:s=>{if(s.phase!==lastKeyPhase){lastKeyPhase=s.phase;byId('key-status').textContent=s.phase==='clamp'?'钥匙已插入；请拔出后运转。':s.phase==='run'?'钥匙已拔出，可运转。':'钥匙正在移动（示意）。'}const moving=['aligning','inserting','removing'].includes(s.phase);byId('trigger').disabled=s.phase!=='run';byId('key').disabled=s.phase!=='clamp'||s.keyInsertion<.999;byId('key-toggle').disabled=moving;byId('key-toggle').textContent=s.phase==='clamp'?'拔出钥匙':s.phase==='removing'?'拔出中…':s.phase==='aligning'?'对准中…':s.phase==='inserting'?'插入中…':'插入钥匙';byId('key-toggle').setAttribute('aria-pressed',String(s.phase==='clamp'))}});window.__electricDrillModel=model}catch(e){console.error('三维模型不可用',e);byId('fallback').hidden=false}
choose(null);
let expanded=false;byId('explode').addEventListener('click',()=>{expanded=!expanded;byId('explode').textContent=expanded?'装回':'拆开';model?.explode(expanded)});byId('reset-view').addEventListener('click',()=>{choose(null);model?.resetView()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')choose(null)});
byId('trigger').addEventListener('input',e=>{const n=Number(e.target.value);try{model?.setSpeed(n/100);byId('key-status').textContent=n?'运转中，请先松开开关再插入钥匙。':'插入钥匙后才能夹紧。'}catch(error){byId('key-status').textContent=error.message;return}byId('speed-text').textContent=`电机 ${n} · 中间轴 ${(n/4).toFixed(1)} · 卡盘 ${(n/12).toFixed(1)}（齿数 8/32、10/30，转速和齿数均为示意）`});
byId('key-toggle').addEventListener('click',()=>{try{model?.toggleKey();byId('key-status').textContent='钥匙正在移动（示意）。'}catch(error){byId('key-status').textContent=error.message}});
byId('key').addEventListener('input',e=>{const n=Number(e.target.value);try{model?.setGrip(n/100);byId('key-status').textContent='钥匙已插入；请拔出后运转。'}catch(error){byId('key-status').textContent=error.message;return}byId('key-text').textContent=n===100?'三爪夹紧（示意）':`三爪收拢 ${n}%`});
if(!model)for(const id of ['explode','reset-view','trigger','key','key-toggle','toggle-callouts'])byId(id).disabled=true;
