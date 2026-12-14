window.__timelines=window.__timelines||{};
window.ATLAS_READY=Promise.all([
 document.fonts.load('900 72px AtlasSans','手捻钻燧石珠子钻头绑扎工具图谱'),
 document.fonts.load('400 28px AtlasSans','Çayönü Bednarik'),
 document.fonts.load('700 28px AtlasMono','CHAPTER 0123456789')
]).then(()=>document.fonts.ready).then(()=>{
 if(!document.fonts.check('900 72px AtlasSans','手捻钻')||!document.fonts.check('700 28px AtlasMono','CHAPTER 06'))throw new Error('Required local video fonts did not load');
 window.ATLAS_FONTS_READY=true;
});
window.ATLAS={
 text(id){const item=window.ATLAS_DATA.copy[id];if(!item)throw new Error('Missing storyboard text: '+id);const d=window.ATLAS_DATA.values;return item.text.replaceAll('{hand.parts}',d.hand?.partTypes ?? '').replaceAll('{tool.parts}',d.tool?.partTypes ?? '').replaceAll('{tool.materials}',d.tool?.materialTypes ?? '').replaceAll('{tool.makers}',d.tool?.makerTypes ?? '')},
 fill(root){root.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=this.text(el.dataset.copy)})},
 pop(tl,selector,at,duration=.55){tl.fromTo(selector,{opacity:0,scale:.8,y:24},{opacity:1,scale:1,y:0,duration,ease:'back.inOut(1.7)'},at)},
 line(tl,selector,at,duration=.55){tl.fromTo(selector,{scaleX:0},{scaleX:1,duration,ease:'power2.inOut'},at)},
 arrow(tl,selector,at){tl.fromTo(selector,{strokeDashoffset:100},{strokeDashoffset:0,duration:.45,ease:'power1.inOut'},at)},
};
// Every motion uses only the paused timeline, with a finite repeat count.
window.ATLAS.sceneMotion=(tl,root,number,duration)=>{
 const stage=root.querySelector('.stage');
 tl.fromTo(stage,{x:number?220:0,scale:1},{x:0,duration:.48,ease:'power2.inOut'},0);
 tl.to(stage,{scale:1.03,duration:duration,ease:'sine.inOut'},0);
 if(number<root.querySelectorAll('.progress .dot').length-1){const titles=root.querySelectorAll('.title,.chapter');if(titles.length)tl.to(titles,{y:-42,opacity:0,duration:.25,ease:'power2.inOut'},duration-.25)}
 root.querySelectorAll('.sticker').forEach((node,i)=>{tl.fromTo(node,{y:-4},{y:4,duration:1.7+(i%3)*.15,repeat:Math.ceil(duration/1.7),yoyo:true,ease:'sine.inOut'},0)});
 const bar=root.querySelector('.progress'),dots=[...bar.querySelectorAll('.dot')],runner=bar.querySelector('.progress-runner');
 const x=i=>i*72;tl.set(runner,{x:x(number?number-1:0)},0);
 if(number){tl.set(dots[number-1],{color:'#a64b00'},0);tl.set(dots[number],{color:'#706b62'},0);tl.to(runner,{x:x(number),duration:.48,ease:'power2.inOut'},0);tl.set(dots[number-1],{color:'#706b62'},.48);tl.set(dots[number],{color:'#a64b00'},.48)}
};
window.ATLAS.emphasize=(tl,selectors,start,step)=>{
 selectors.forEach((sel,i)=>{const t=start+i*step;selectors.forEach((other,j)=>{tl.to(other,{scale:i===j?1.03:1,opacity:i===j?1:.78,borderColor:i===j?'#d96c00':'rgba(23,20,16,.08)',duration:.2,ease:'sine.inOut'},t)});});
};
// v2 SVG arrows use a longer path than v1.
window.ATLAS.arrow=(tl,selector,at)=>tl.fromTo(selector,{strokeDashoffset:200},{strokeDashoffset:0,duration:.4,ease:'power1.inOut'},at);
// A deliberate chapter card bridges the cut without using wall-clock timers.
window.ATLAS.chapterIntro=(tl,root)=>{
 const intro=root.querySelector('.chapter-intro');
 tl.fromTo(intro,{x:220,opacity:1},{x:0,duration:.35,ease:'power2.inOut'},0);
 tl.to(intro,{opacity:0,duration:.15,ease:'sine.inOut'},.65);
};
