import {makeSourceLink,makeMakerLinks,materialPreviews,evidenceMarkup,revealListRow} from './tool-page-shared.js';
import {get,path,descendantParts,metrics} from './data/graph.js';
import {esc,top,footer,crumb,link} from './ui.js';
import {layoutCallouts} from './callout-layout.js';
const root='../../',tool=get('tools','cnc-mill'),data=tool.detailData,parts=data.partIds.map(id=>get('parts',id)),allParts=descendantParts(tool.id),partIds=new Set(allParts.map(p=>p.id));
const $=id=>document.getElementById(id),materials=p=>p.materialIds.map(id=>get('materials',id));
const makerLinks=p=>makeMakerLinks(p,root);
const sourceLink=id=>makeSourceLink(data,id,'Missing CNC source');
$('site-header').innerHTML=top(root,'tools');$('site-footer').innerHTML=footer();
$('breadcrumbs').innerHTML=crumb([{name:'首页',href:root},{name:'工具',href:root+'tools/'},{name:'铣削',href:root+'tools/#milling'},{name:data.title}]);
$('summary').textContent=data.summary;$('part-count').textContent=`本模型 ${metrics(tool.id).partTypes} 类零件或未展开组件`;$('model-note').textContent=data.note;$('optional').textContent=data.optional;
const materialIds=[...new Set(allParts.flatMap(p=>p.materialIds))];
$('parts-shortcut').textContent=`查看本模型 ${metrics(tool.id).partTypes} 类零件配方 →`;
$('tool-info').innerHTML=`<h2>基础属性</h2><div class="info-art"><svg class="catalog-icon" aria-hidden="true"><use href="${root}icons/drills.svg#cnc"></use></svg></div><dl><dt>类型</dt><dd>铣削工具</dd><dt>时代</dt><dd>现代 / 结构示意</dd><dt>动力</dt><dd>${esc(data.power)}</dd><dt>零件</dt><dd>本模型 ${metrics(tool.id).partTypes} 类零件或未展开组件</dd><dt>主要材料</dt><dd>${materialIds.map(id=>link('materials',id,root)).join('、')}</dd><dt>泳道</dt><dd>铣削；暂无已录入的前后代关系</dd></dl><p class="photo-credit">原创示意图，不代表具体机型。</p>`;
$('part-list').innerHTML=parts.map((p,i)=>`<button data-part="${esc(p.id)}" aria-pressed="false"><i class="dot" style="background:${esc(p.color)}"></i><span><b>${esc(p.name)}</b><small>${esc(materials(p).map(m=>m.name).join('、'))}</small></span><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
$('tool-recipe').innerHTML=`<tr><td>${link('tools',tool.id,root)}</td><td><a href="#part-recipes-section">本模型 ${metrics(tool.id).partTypes} 类，查看配方 →</a></td><td>${esc(data.assembly)}</td></tr>`;
const initialRecipes=6;
$('part-recipes').innerHTML=allParts.map((p,i)=>`<tr${i>=initialRecipes?' hidden':''}><td>${link('parts',p.id,root)} × ${p.quantity}</td><td>${p.materialIds.map(id=>link('materials',id,root)).join('、')}</td><td>${esc(p.process)}</td><td>${makerLinks(p)}</td></tr>`).join('');
const recipesToggle=$('recipes-toggle');recipesToggle.hidden=allParts.length<=initialRecipes;
function updateRecipes(expanded){[...$('part-recipes').rows].forEach((row,i)=>{row.hidden=!expanded&&i>=initialRecipes});recipesToggle.setAttribute('aria-expanded',String(expanded));recipesToggle.textContent=expanded?'收起零件配方':`展开全部 ${allParts.length} 项`}
recipesToggle.addEventListener('click',()=>updateRecipes(recipesToggle.getAttribute('aria-expanded')!=='true'));updateRecipes(false);
$('steps').innerHTML=data.steps.map((p,i)=>`<article class="step-card"><span>${String(i+1).padStart(2,'0')} / 原理示意</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('');
$('evidence-list').innerHTML=evidenceMarkup(data.evidence,sourceLink);

let model,selected=null,hovered=null,showAll=false,expanded=false,cutaway=false,released=false;
function reveal(button){revealListRow($('part-list'),button)}
function choose(id){if(id!==null&&!partIds.has(id))throw new Error(`Part not in tool: ${id}`);selected=id;document.querySelectorAll('[data-part]').forEach(b=>{const yes=b.dataset.part===id;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))});if(id===null){hovered=null;model?.hover(null);$('part-detail').innerHTML='<p class="muted">点击零件查看详情；点击空白处或按 Esc 取消选择。</p>';model?.select(null);return}
 const p=get('parts',id),previews=materialPreviews(p,root);
 $('part-detail').innerHTML=`<p class="eyebrow">${esc(p.provenance)} · 数量 ${p.quantity}</p><h3>${esc(p.name)}</h3><p class="field">${esc(p.desc)}</p>${previews}<p class="field"><b>怎么做：</b>${esc(p.process)}</p><p class="field"><b>制作工具：</b>${makerLinks(p)}</p><p class="field">${link('parts',p.id,root)} · ${sourceLink(p.source)}</p>`;model?.select(id);reveal(document.querySelector(`[data-part="${id}"]`));
}
document.querySelectorAll('[data-part]').forEach(b=>{b.addEventListener('click',()=>choose(b.dataset.part));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=b.dataset.part;model?.hover(hovered)}});b.addEventListener('pointerleave',()=>{hovered=null;model?.hover(null)})});
const svg=$('callouts'),ns='http://www.w3.org/2000/svg',nodes={};for(const p of allParts){const group=document.createElementNS(ns,'g'),line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle'),text=document.createElementNS(ns,'text');text.textContent=p.name;group.dataset.partId=p.id;group.style.display='none';group.append(line,dot,text);svg.append(group);nodes[p.id]={group,line,dot,text}}
function markers(points,w,h){if(!w||!h)return;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);Object.values(nodes).forEach(n=>n.group.style.display='none');const current=hovered||selected,ids=showAll?parts.map(p=>p.id):(current?[current]:[]);for(const id of ids)if(!points[id])throw new Error(`3D model missing part marker: ${id}`);for(const p of layoutCallouts(points,w,h,ids,{safeMargins:true})){const n=nodes[p.id];n.group.style.display='';n.line.setAttribute('d',p.path);n.dot.setAttribute('cx',p.x);n.dot.setAttribute('cy',p.y);n.dot.setAttribute('r','2.5');n.text.setAttribute('x',p.textX);n.text.setAttribute('y',p.labelY);n.text.setAttribute('text-anchor',p.textAnchor);n.text.removeAttribute('textLength');n.text.removeAttribute('lengthAdjust');if(n.text.textContent.length*13>p.textSpace){n.text.setAttribute('textLength',p.textSpace);n.text.setAttribute('lengthAdjust','spacingAndGlyphs')}}}
$('toggle-callouts').addEventListener('click',()=>{showAll=!showAll;$('toggle-callouts').textContent=showAll?'仅显示当前标注':'显示全部标注';$('toggle-callouts').setAttribute('aria-pressed',String(showAll));$('toggle-callouts').classList.toggle('active',showAll)});
try{const {mountModel}=await import('./models/cnc-mill.js');model=mountModel({viewport:$('viewport'),onSelect:choose,onHover:id=>{hovered=id;model?.hover(id)},onMarkers:markers});window.__cncModel=model}catch(e){console.error('三维模型不可用',e);$('fallback').hidden=false}
choose(null);
function status(msg,error=false){$('cnc-status').textContent=msg;$('cnc-status').classList.toggle('error',error)}
$('explode').onclick=()=>{try{model?.explode(!expanded);expanded=!expanded;$('explode').textContent=expanded?'装回':'拆开';$('explode').setAttribute('aria-pressed',String(expanded));status(expanded?'已拆开：可观察内部机构。':'已装回。')}catch(e){status(e.message,true)}};
$('spindle-run').onclick=()=>{try{const running=!model?.getState().spindleRunning;model?.setSpindleRunning(running);status(running?'主轴旋转示意：同步带带动主轴。':'主轴已停止。')}catch(e){status(e.message,true)}};
$('cutaway').onclick=()=>{cutaway=!cutaway;model?.setCutaway(cutaway);$('cutaway').textContent=cutaway?'关闭剖切':'剖切主轴';$('cutaway').setAttribute('aria-pressed',String(cutaway))};
$('tool-release').onclick=()=>{try{model?.setReleased(!released);released=!released;$('tool-release').textContent=released?'装刀':'松刀';status(released?'松刀示意：拉杆下降并压缩碟簧。':'装刀示意：碟簧提供夹紧力。')}catch(e){status(e.message,true)}};
$('start').onclick=()=>{try{model?.begin();status('正在演示：Z 下降，X / Y 走矩形；槽迹仅为线条示意。')}catch(e){status(e.message,true)}};
function focus(id,action){document.querySelectorAll('.cnc-button-group [id^="focus-"]').forEach(b=>b.setAttribute('aria-pressed',String(b.id===id)));action()}
$('focus-x').onclick=()=>focus('focus-x',()=>{choose('cnc-ball-screw');model?.focusX()});$('focus-y').onclick=()=>focus('focus-y',()=>model?.focusY());$('focus-z').onclick=()=>focus('focus-z',()=>model?.focusZ());$('focus-spindle').onclick=()=>focus('focus-spindle',()=>model?.focusSpindle());
$('reset-view').onclick=()=>{document.querySelectorAll('.cnc-button-group [id^="focus-"]').forEach(b=>b.setAttribute('aria-pressed','false'));choose(null);model?.resetView()};document.addEventListener('keydown',e=>{if(e.key==='Escape')choose(null)});
for(const axis of ['x','y','z'])$(`${axis}-axis`).oninput=e=>{model?.stop();const requested=Number(e.target.value);model?.setAxis(axis,requested);status(axis==='z'&&model?.getState().z!==requested?'松刀或装刀过程中，Z 轴受安全限位。':'手动进给：丝杠与电机按 10 mm/转同步。')};
function tick(){if(model){const s=model.getState();for(const a of ['x','y','z']){$(`${a}-axis`).value=s[a];$(`${a}-text`).textContent=`${s[a].toFixed(1)} mm`}$('start').textContent=s.machining?'加工中':'开始加工';$('spindle-run').textContent=s.spindleRunning?'停止主轴':'启动主轴';$('spindle-run').setAttribute('aria-pressed',String(s.spindleRunning));$('spindle-run').disabled=s.machining}requestAnimationFrame(tick)}tick();
if(!model)for(const id of ['explode','spindle-run','cutaway','tool-release','start','x-axis','y-axis','z-axis','toggle-callouts','reset-view','focus-x','focus-y','focus-z','focus-spindle'])$(id).disabled=true;
