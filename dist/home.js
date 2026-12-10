import {graph} from './data/graph.js';
import {top,footer,icon} from './ui.js';
document.getElementById('site-header').innerHTML=top('');document.getElementById('site-footer').innerHTML=footer();
const counts={tools:graph.tools.length,explorableTools:graph.tools.filter(t=>t.status==='已完成').length,parts:graph.parts.length,materials:graph.materials.length,makers:graph.makers.length,evolution:new Set(graph.tools.map(x=>x.lane)).size};
const categories=[
 {id:'tools',name:'工具',count:`${counts.tools} 种 · ${counts.explorableTools} 种可探索`,desc:'从完整工具出发，认识结构与动作。',icon:'tool'},
 {id:'parts',name:'零件',count:`${counts.parts} 种`,desc:'拆开组合，看看每个部件如何制作。',icon:'part'},
 {id:'materials',name:'材料',count:`${counts.materials} 类`,desc:'认识木材、燧石与其他原材料。',icon:'material'},
 {id:'makers',name:'制作工具',count:`${counts.makers} 种`,desc:'发现制造零件时用到的工具。',icon:'maker'},
 {id:'evolution',name:'演化图',count:`${counts.evolution} 条功能线`,desc:'沿时间观察工具的关联与变化。',icon:'evolution'}
];
document.getElementById('stats-bar').innerHTML=`<span>可探索工具 ${counts.explorableTools}</span><span>零件 ${counts.parts}</span><span>材料 ${counts.materials}</span><span>制作工具 ${counts.makers}</span><span>功能线 ${counts.evolution}</span>`;
document.getElementById('categories').innerHTML=categories.map(c=>`<a class="category-card" href="${c.id}/"><span class="category-art">${icon(c.icon)}</span><span class="row-content"><b>${c.name}</b><span class="meta">${c.count}</span><p>${c.desc}</p><span class="kind-tag kind-${c.id}">${c.name}</span></span><span class="row-arrow" aria-hidden="true">↗</span></a>`).join('');
