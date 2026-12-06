import {graph,get,path} from './data/graph.js';
import {comparison} from './comparison.js';
import {esc,icon,top,footer,crumb,link} from './ui.js';
const root='../../';
const tool=get('tools','hand-drill'), data=tool.detailData;
const parts=data.partIds.map(id=>get('parts',id));
const byId=id=>document.getElementById(id);
byId('comparison').innerHTML=comparison('hand-drill','electric-drill',root);
const materialOf=p=>p.materialIds.map(id=>get('materials',id));
const sourceLink=id=>{const source=data.sources[id];return `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)}</a>`};
const makerLinks=p=>p.makerIds.length?p.makerIds.map(id=>link('makers',id,root)).join('、'):'徒手（复原示意）';
const toolLinks=items=>items.map(item=>item.status==='已完成'?link('tools',item.id,root):`<span class="muted">${esc(item.name)}（制作中）</span>`).join('、');
byId('site-header').innerHTML=top(root,'tools');byId('site-footer').innerHTML=footer();
byId('breadcrumbs').innerHTML=crumb([{name:'首页',href:root},{name:'工具',href:root+'tools/'},{name:'钻孔',href:root+'tools/#drilling'},{name:data.title}]);
byId('summary').textContent=data.summary;byId('tool-title').textContent='认识'+data.title;byId('part-count').textContent=`本模型 ${parts.length} 个零件`;byId('model-note').textContent=data.note;byId('optional').textContent=data.optional;
const materialIds=[...new Set(parts.flatMap(p=>p.materialIds))];
const previous=tool.from?[get('tools',tool.from)]:[];
const next=graph.tools.filter(t=>t.from===tool.id);
byId('overview-parts').innerHTML=parts.map(p=>`<a href="${esc(path('parts',p.id,root))}">${icon(p.icon,root,'overview-icon')}<span>${esc(p.name)}</span></a>`).join('');
byId('tool-info').innerHTML=`<h2>${esc(data.title)}</h2><div class="info-art">${icon('tool',root)}</div><dl><dt>类型</dt><dd>${esc(tool.lane)}工具</dd><dt>时代</dt><dd>${esc(tool.era)}（复原示意）</dd><dt>动力</dt><dd>${esc(data.power)}</dd><dt>零件</dt><dd>本模型 ${parts.length} 件</dd><dt>主要材料</dt><dd>${materialIds.map(id=>link('materials',id,root)).join('、')}</dd><dt>前代</dt><dd>${previous.length?toolLinks(previous):'<span class="muted">单件石钻（未建页）</span>'}</dd><dt>后代</dt><dd>${next.length?toolLinks(next):'<span class="muted">暂无</span>'}</dd></dl><p class="photo-credit">项目原创示意图，关系不代表已证实的直接继承。</p>`;
byId('part-list').innerHTML=parts.map((p,i)=>`<button data-part="${esc(p.id)}"><i class="dot" style="background:${esc(p.color)}"></i><span><b>${esc(p.name)}</b><small>${esc(materialOf(p).map(m=>m.name).join('、'))}</small></span><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
byId('tool-recipe').innerHTML=`<tr><td>${icon('tool',root,'inline-icon')}${link('tools',tool.id,root)}</td><td>${parts.map(p=>`<div>${icon(p.icon,root,'inline-icon')}${link('parts',p.id,root)} × ${p.quantity}</div>`).join('')}</td><td>${esc(data.assembly)}</td></tr>`;
byId('part-recipes').innerHTML=parts.map(p=>`<tr><td>${icon(p.icon,root,'inline-icon')}${link('parts',p.id,root)}</td><td>${p.materialIds.map(id=>link('materials',id,root)).join('、')}</td><td>${esc(p.process)}</td><td>${makerLinks(p)}</td></tr>`).join('');
byId('steps').innerHTML=data.steps.map((p,i)=>`<article class="step-card"><span>${String(i+1).padStart(2,'0')} / 复原示意</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('');
byId('evidence-list').innerHTML=data.evidence.map(e=>`<article><span>${esc(e.type)}</span><p>${esc(e.text)}</p>${sourceLink(e.source)}</article>`).join('');
byId('evolution-strip').innerHTML=graph.tools.filter(t=>t.lane===tool.lane).sort((a,b)=>graph.eras.indexOf(a.era)-graph.eras.indexOf(b.era)||a.slot-b.slot).map(t=>t.status==='已完成'?`<a href="${esc(path('tools',t.id,root))}">${esc(t.name)}</a>`:`<span class="planned">${esc(t.name)} · 制作中</span>`).join('');
let model, showLabels=true, selectedId=null;
function revealRow(button){if(!button)return;const list=byId('part-list'),a=button.getBoundingClientRect(),b=list.getBoundingClientRect();if(a.top<b.top)list.scrollTop+=a.top-b.top;else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom}
function choose(id){
 if(id!==null&&!data.partIds.includes(id))throw new Error(`Part not in tool: ${id}`);
 selectedId=id;document.querySelectorAll('[data-part]').forEach(b=>{const yes=b.dataset.part===id;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))});
 if(id===null){model?.hover(null);byId('part-detail').innerHTML='<p class="muted">点击零件查看详情；点击空白处或按 Esc 取消选择。</p>';model?.select(null);return}
 const p=get('parts',id),previews=materialOf(p).map(m=>`<div class="material-preview"><a href="${esc(path('materials',m.id,root))}"><img src="${esc(root+m.img)}" alt="${esc(m.name)}"></a><div><span class="photo-credit">材料</span><br>${link('materials',m.id,root)}</div></div>`).join('');
 byId('part-detail').innerHTML=`<p class="eyebrow">${esc(p.provenance)}</p><h3>${esc(p.name)}</h3>${previews}<p class="field"><b>怎么做：</b>${esc(p.process)}</p><p class="field"><b>使用工具：</b>${makerLinks(p)}</p><p class="field"><a href="${esc(path('parts',p.id,root))}">查看${esc(p.name)}零件页</a> · ${sourceLink(p.source)}</p>`;
 model?.select(id);revealRow([...document.querySelectorAll('[data-part]')].find(b=>b.dataset.part===id));
}
document.querySelectorAll('[data-part]').forEach(b=>{
 b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>choose(b.dataset.part));
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')model?.hover(b.dataset.part)});
 b.addEventListener('pointerleave',()=>model?.hover(null));
});
const svg=byId('callouts'),ns='http://www.w3.org/2000/svg',calloutNodes={};
for(const p of parts){const group=document.createElementNS(ns,'g'),line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle'),text=document.createElementNS(ns,'text');text.textContent=p.name;group.append(line,dot,text);svg.appendChild(group);calloutNodes[p.id]={line,dot,text};}
function markers(points,w,h){if(!showLabels||!w||!h)return;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);const positions={shaft:.25,binding:.56,tip:.77};for(const p of parts){const point=points[p.id];if(!point)throw new Error(`3D model missing part marker: ${p.id}`);const node=calloutNodes[p.id],x=Math.max(8,Math.min(w-8,point.x)),y=Math.max(8,Math.min(h-8,point.y)),labelY=h*(positions[p.id]??.5);node.line.setAttribute('d',`M 55 ${labelY-4} L 72 ${labelY-4} L ${x} ${y}`);node.dot.setAttribute('cx',x);node.dot.setAttribute('cy',y);node.dot.setAttribute('r','3');node.text.setAttribute('x','12');node.text.setAttribute('y',labelY);}}
byId('toggle-callouts').addEventListener('click',()=>{showLabels=!showLabels;svg.style.display=showLabels?'':'none';byId('toggle-callouts').textContent=showLabels?'隐藏零件标注':'显示零件标注';byId('toggle-callouts').setAttribute('aria-pressed',String(showLabels));byId('toggle-callouts').classList.toggle('active',showLabels)});
try{
 const {mountModel}=await import('./models/hand-drill.js');
 model=mountModel({viewport:byId('viewport'),onSelect:choose,onHover:id=>model?.hover(id),onMarkers:markers,onAssemblyState:state=>{byId('assembly-hint').hidden=!state;byId('assembly-hint').textContent=state||'装回后才能捻动'},onDepth:(depth,cycles)=>{const pct=Math.round(depth*100);byId('depth-text').textContent=`往复 ${cycles} 次 · 孔深 ${pct}%（示意）`;byId('hole').setAttribute('d',`M53 15 L67 15 L60 ${15+depth*48}Z`);byId('rub').setAttribute('aria-valuenow',pct)}});
}catch(error){console.error('三维模型不可用',error);byId('fallback').hidden=false;}
choose(null);
if(!model){byId('explode').disabled=true;byId('reset-view').disabled=true;byId('toggle-callouts').disabled=true;byId('rub').setAttribute('aria-disabled','true')}
let expanded=false;byId('explode').addEventListener('click',()=>{expanded=!expanded;byId('explode').textContent=expanded?'装回':'拆开';byId('assembly-hint').textContent=expanded?'拆解中：先松开绑扎':'装回中：先插入钻头';byId('assembly-hint').hidden=false;model?.explode(expanded)});byId('reset-view').addEventListener('click',()=>{choose(null);model?.resetView()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')choose(null)});byId('reset-drill').addEventListener('click',()=>model?.resetDepth());
const rub=byId('rub');let lastX=null;function move(dx){if(!dx||!model)return;if(!model.rub(dx)){byId('assembly-hint').hidden=false;return}byId('assembly-hint').hidden=true;byId('direction').textContent=dx>0?'向右捻动':'向左捻动';byId('rotation-arrow').innerHTML=dx>0?'<span aria-hidden="true">↺</span><small>俯视逆时针</small>':'<span aria-hidden="true">↻</span><small>俯视顺时针</small>'}rub.addEventListener('pointerdown',e=>{lastX=e.clientX;rub.setPointerCapture(e.pointerId)});rub.addEventListener('pointermove',e=>{if(lastX===null)return;const dx=e.clientX-lastX;lastX=e.clientX;move(dx)});function end(){lastX=null;byId('direction').textContent='左右拖动'}rub.addEventListener('pointerup',end);rub.addEventListener('pointercancel',end);rub.addEventListener('lostpointercapture',end);rub.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-16:16)}});rub.addEventListener('keyup',end);
