import {makeSourceLink,makeMakerLinks,materialPreviews,evidenceMarkup,revealListRow} from './tool-page-shared.js';
import {get,descendantParts,metrics} from './data/graph.js';
import {esc,top,footer,crumb,link} from './ui.js';
const root='../../',tool=get('tools',document.body.dataset.device),data=tool.detailData,parts=descendantParts(tool.id),partIds=new Set(parts.map(p=>p.id));
const $=id=>document.getElementById(id),materials=p=>p.materialIds.map(id=>get('materials',id));
const makerLinks=p=>makeMakerLinks(p,root),sourceLink=id=>makeSourceLink(data,id,'Missing device source');
$('site-header').innerHTML=top(root,'tools');$('site-footer').innerHTML=footer();
$('breadcrumbs').innerHTML=crumb([{name:'首页',href:root},{name:'工具',href:root+'tools/'},{name:'计算与通信',href:root+'tools/#computing'},{name:data.title}]);
$('summary').textContent=data.summary;$('part-count').textContent=`本模型 ${metrics(tool.id).partTypes} 类`;$('model-note').textContent=data.note;$('optional').textContent=data.optional;$('parts-shortcut').textContent=`查看本模型 ${metrics(tool.id).partTypes} 类零件配方 →`;
const materialIds=[...new Set(parts.flatMap(p=>p.materialIds))];
$('tool-info').innerHTML=`<h2>基础属性</h2><div class="info-art"><svg class="catalog-icon" aria-hidden="true"><use href="${root}icons/drills.svg#${tool.id}"></use></svg></div><dl><dt>类型</dt><dd>计算与通信工具</dd><dt>时代</dt><dd>现代 / 结构示意</dd><dt>动力</dt><dd>${esc(data.power)}</dd><dt>零件</dt><dd>本模型 ${metrics(tool.id).partTypes} 类零件或未展开组件</dd><dt>主要材料</dt><dd>${materialIds.map(id=>link('materials',id,root)).join('、')}</dd><dt>泳道</dt><dd>计算与通信；暂无已录入的前后代关系</dd></dl><p class="photo-credit">原创示意图，不代表具体机型。</p>`;
$('part-list').innerHTML=parts.map((p,i)=>`<button data-part="${esc(p.id)}" aria-pressed="false"><i class="dot" style="background:${esc(p.color)}"></i><span><b>${esc(p.name)}</b><small>${esc(materials(p).map(m=>m.name).join('、'))}</small></span><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
$('tool-recipe').innerHTML=`<tr><td>${link('tools',tool.id,root)}</td><td><a href="#part-recipes-section">本模型 ${metrics(tool.id).partTypes} 类，查看配方 →</a></td><td>${esc(data.assembly)}</td></tr>`;
const initial=6;$('part-recipes').innerHTML=parts.map((p,i)=>`<tr${i>=initial?' hidden':''}><td>${link('parts',p.id,root)} × ${p.quantity}</td><td>${p.materialIds.map(id=>link('materials',id,root)).join('、')}</td><td>${esc(p.process)}</td><td>${makerLinks(p)}</td></tr>`).join('');
const toggle=$('recipes-toggle');function updateRecipes(expanded){[...$('part-recipes').rows].forEach((row,i)=>row.hidden=!expanded&&i>=initial);toggle.setAttribute('aria-expanded',String(expanded));toggle.textContent=expanded?'收起零件配方':`展开全部 ${parts.length} 项`};toggle.hidden=parts.length<=initial;toggle.addEventListener('click',()=>updateRecipes(toggle.getAttribute('aria-expanded')!=='true'));updateRecipes(false);
$('steps').innerHTML=data.steps.map((p,i)=>`<article class="step-card"><span>${String(i+1).padStart(2,'0')} / 原理示意</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join('');$('evidence-list').innerHTML=evidenceMarkup(data.evidence,sourceLink);

function selected(choice){const id=choice?.partId||null;if(id&&!partIds.has(id))throw Error(`Part not in device: ${id}`);document.querySelectorAll('[data-part]').forEach(b=>{const active=b.dataset.part===id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});if(!id){$('part-detail').innerHTML='<p class="muted">点击零件查看详情；点击空白处或按 Esc 取消选择。</p>';return}const p=get('parts',id);$('part-detail').innerHTML=`<p class="eyebrow">${esc(p.provenance)} · 数量 ${p.quantity}</p><h3>${esc(p.name)}</h3><p class="field">${esc(p.desc)}</p>${materialPreviews(p,root)}<p class="field"><b>怎么做：</b>${esc(p.process)}</p><p class="field"><b>制作工具：</b>${makerLinks(p)}</p><p class="field">${link('parts',p.id,root)} · ${sourceLink(p.source)}</p>`;revealListRow($('part-list'),document.querySelector(`[data-part="${id}"]`))}
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createSelectionController} from './models/selection.js';
import {kit} from './models/device-kit.js';
const host=$('viewport'), scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.02,140);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);
controls.minDistance=.7;controls.maxDistance=34;controls.enablePan=false;
const sun=new T.DirectionalLight(0xfff3df,2.05);sun.position.set(4,8,6);
const rim=new T.DirectionalLight(0xc6ebff,1.3);rim.position.set(-4,3,-4);
scene.add(new T.HemisphereLight(0xffffff,0xc1cfce,1.85),sun,rim);
const k=kit(T,scene,parts);
const m=(await import('./models/'+tool.id+'.js')).build(k);
const sel=createSelectionController({meshes:k.meshes,camera,controls});
let labels=false,hover=null,down;
function select(id){sel.select(id);selected(id?{partId:id}:null)}
function over(id){hover=id;sel.hover(id)}
function view(v,now=false){
 select(null);const [p,t=[0,0,0]]=v,aim=new T.Vector3(...t),eye=new T.Vector3(...p);
 // Fit the complete silhouette between the fixed heading and the bottom controls.
 const mobile=host.clientWidth<=480;
 const fit=mobile&&v===m.home?({desktop:1.39,laptop:1.31,smartphone:1.34})[tool.id]:mobile?1.15:1;
 eye.sub(aim).multiplyScalar(Math.max(1,.93/camera.aspect)*fit).add(aim);
 if(mobile&&v===m.home){const shift=tool.id==='desktop'?.26:.09;eye.y-=shift;aim.y-=shift}
 if(now){camera.position.copy(eye);controls.target.copy(aim)}else sel.returnTo(eye,aim)
}
new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);view(m.home,true)}).observe(host);
view(m.home,true);
const ray=new T.Raycaster();
function hit(e){
 const r=host.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
 return ray.intersectObjects(k.meshes,false).find(({object:o})=>{for(let n=o;n;n=n.parent)if(!n.visible)return false;return true})?.object.userData.part||null
}
host.onpointerdown=e=>down=[e.clientX,e.clientY];
host.onpointerup=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){const id=hit(e),v=m.tap?.(id);if(v)view(v);else select(id)}down=null};
host.onpointermove=e=>{if(!e.buttons&&e.pointerType==='mouse')over(hit(e))};
host.onpointerleave=()=>over(null);
document.addEventListener('keydown',e=>{if(e.key==='Escape')select(null)});
for(const b of document.querySelectorAll('[data-part]')){
 b.onclick=()=>select(b.dataset.part);b.onmouseenter=()=>over(b.dataset.part);b.onmouseleave=()=>over(null)
}
function button(parent,text,fn){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;$(parent).append(b);return b
}
for(const [name,v] of Object.entries(m.views))button('views',name,()=>{m.focus?.(name);view(v)});
$('reset-view').onclick=()=>{m.focus?.('整体');view(m.home)};
$('toggle-callouts').onclick=e=>{labels=!labels;e.target.setAttribute('aria-pressed',String(labels));e.target.textContent=labels?'仅显示当前标注':'显示主要标注'};
const actions=m.actions.map(a=>[a,button('actions',a[0],()=>{if(a[2]?.())return;select(null);const target=a[1]();if(Array.isArray(target))view(target)})]);
if(tool.id==='smartphone'){
 const css=document.createElement('style');
 css.textContent='@media(max-width:480px){body[data-device="smartphone"] #actions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));flex:1;gap:4px}body[data-device="smartphone"] #actions button{padding:6px 1px;font-size:11px}}';
 document.head.append(css)
}
const sliders=(m.sliders||[]).map(([name,max,read,set,disabled,suffix,min=0])=>{
 const row=document.createElement('div'),l=document.createElement('label'),i=document.createElement('input'),v=document.createElement('output');
 row.className='cnc-axis';row.style.cssText='width:100%;grid-column:1/-1';
 l.textContent=name;i.id='device-range';l.htmlFor=i.id;v.htmlFor.add(i.id);
 i.type='range';i.min=min;i.max=max;i.oninput=()=>set(+i.value);row.append(l,i,v);$('actions').append(row);
 return ()=>{i.disabled=!!disabled();i.value=read();v.textContent=Math.round(read())+suffix}
});
function annotate(){
 const w=host.clientWidth,h=host.clientHeight;
 const ids=sel.selected?[sel.selected]:hover?[hover]:(m.callouts?.length?m.callouts:labels?m.labels:[]).map(key=>k.id(key));
 const sorted=ids.map(id=>{const obj=k.meshes.find(x=>x.userData.part===id&&x.visible)||k.meshes.find(x=>x.userData.part===id);return {p:(obj.userData.line?obj.localToWorld(obj.userData.line.getPoint(.5)):obj.getWorldPosition(new T.Vector3())).project(camera),name:get('parts',id).name.split('（')[0]}}).sort((a,b)=>b.p.y-a.p.y);
 const svg=$('callouts');svg.setAttribute('viewBox','0 0 '+w+' '+h);
 svg.innerHTML=sorted.map(({p,name},i)=>{
  const x=(p.x+1)*w/2,y=(1-p.y)*h/2,left=x<w/2,a=left?10:w-10,b=58+(h-120)*(i+1)/(ids.length+1);
  if(p.z>1||x<0||x>w||y<0||y>h)return '';
  return '<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="#d96c00"/><text x="'+a+'" y="'+(b-4)+'" style="font:600 13px sans-serif;paint-order:stroke;stroke:#f6f6ef;stroke-width:4;fill:#171410;text-anchor:'+(left?'start':'end')+'">'+esc(name)+'</text>'
 }).join('')
}
let last=performance.now();
function draw(t){
 m.tick(Math.min(.18,(t-last)/1000));last=t;
 for(const [a,b] of actions){b.disabled=!!a[2]?.();const name=a[3]?.()||a[0];if(b.textContent!==name)b.textContent=name}
 sliders.forEach(fn=>fn());const msg=m.status();if($('motion-stats').textContent!==msg)$('motion-stats').textContent=msg;
 sel.update(t);controls.update();renderer.render(scene,camera);annotate();requestAnimationFrame(draw)
}
selected(null);requestAnimationFrame(draw)
