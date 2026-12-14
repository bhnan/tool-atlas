import {writeFile} from 'node:fs/promises';
import {createTemplate} from '../../shared/template.mjs';
const durations=[3,10,10,6,7,6],{scene}=createTemplate(durations,['','','','','',''],{chapterCards:false});
const note='<div class="cnc-note" data-copy="note"></div>';
const copy=(tag,cls,id)=>`<${tag} class="${cls}" data-copy="${id}"></${tag}>`;
const scenes=[];
scenes.push(scene(0,`<div class="cnc-copy">${copy('p','tag','coverTag')}${copy('h1','title','cover')}</div>${note}`,`ATLAS.pop(tl,scene.querySelector('.cnc-copy'),.15,.55);`));
const stepTimes=[0,2.6,4.3,6,7.7];let labels='';let anim='';for(let i=0;i<5;i++){labels+=i===0?`<div class="cnc-label" id="assembly-0"><span data-copy="part1"></span><br><span data-copy="part1detail"></span></div>`:`<div class="cnc-label" id="assembly-${i}" data-copy="part${i+1}"></div>`;anim+=`tl.fromTo('#assembly-${i}',{opacity:0,y:20,scale:.9},{opacity:1,y:0,scale:1,duration:.35,ease:'back.inOut(1.4)'},${stepTimes[i]+.1});`;if(i<4)anim+=`tl.to('#assembly-${i}',{opacity:0,duration:.2},${stepTimes[i+1]-.2});`}
scenes.push(scene(1,`<div class="cnc-step">1 / 5</div><div class="cnc-copy">${copy('h2','title','assembly')}</div>${labels}${note}`,anim));
scenes.push(scene(2,`<div class="cnc-step">2 / 5</div><div class="cnc-copy">${copy('h2','title','axis')}${copy('p','cnc-line','axisChain')}${copy('p','cnc-caption','axisCaption')}</div><div class="cnc-axis-label" id="axis-x" data-copy="axisX"></div><div class="cnc-axis-label" id="axis-y" data-copy="axisY"></div><div class="cnc-axis-label" id="axis-z" data-copy="axisZ"></div>${note}`,`ATLAS.pop(tl,scene.querySelector('.cnc-copy'),.1,.5);for(const [id,t] of [['axis-x',5.7],['axis-y',7.1],['axis-z',8.55]]){tl.fromTo('#'+id,{opacity:0},{opacity:1,duration:.2},t);tl.to('#'+id,{opacity:0,duration:.2},t+1.1)}`));
scenes.push(scene(3,`<div class="cnc-step">3 / 5</div><div class="cnc-copy">${copy('h2','title','spindle')}${copy('p','cnc-line','beltChain')}${copy('p','cnc-caption','beltCaption')}</div>${note}`,`ATLAS.pop(tl,scene.querySelector('.cnc-copy'),.1,.55);`));
scenes.push(scene(4,`<div class="cnc-step">4 / 5</div><div class="cnc-copy">${copy('h2','title','release')}</div><div class="cnc-state" id="state-open" data-copy="unclamp"></div><div class="cnc-state" id="state-close" data-copy="clamp"></div>${note}`,`ATLAS.pop(tl,scene.querySelector('.cnc-copy'),.1,.5);tl.fromTo('#state-open',{opacity:0},{opacity:1,duration:.25},.7);tl.to('#state-open',{opacity:0,duration:.25},3.5);tl.fromTo('#state-close',{opacity:0},{opacity:1,duration:.25},4);`));
scenes.push(scene(5,`<div class="cnc-step">5 / 5</div><div class="cnc-copy">${copy('h2','title','machining')}</div>${note}`,`ATLAS.pop(tl,scene.querySelector('.cnc-copy'),.1,.5);`));
for(let i=0;i<scenes.length;i++)await writeFile(new URL(`../compositions/chapter-${String(i).padStart(2,'0')}.html`,import.meta.url),scenes[i]);
console.log('Generated six CNC scenes with a 42-second timeline.');
