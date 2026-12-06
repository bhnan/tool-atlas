import {graph} from './data/graph.js';
import {top,footer,icon} from './ui.js';
document.getElementById('site-header').innerHTML=top('');document.getElementById('site-footer').innerHTML=footer();
const categories=[
 {id:'tools',name:'工具',count:`${graph.tools.length} 种 · ${graph.tools.filter(t=>t.status==='已完成').length} 种可探索`,desc:'从完整工具出发，认识结构与动作。',icon:'tool'},
 {id:'parts',name:'零件',count:`${graph.parts.length} 种`,desc:'拆开组合，看看每个部件如何制作。',icon:'part'},
 {id:'materials',name:'材料',count:`${graph.materials.length} 类`,desc:'认识木材、燧石与其他原材料。',icon:'material'},
 {id:'makers',name:'制作工具',count:`${graph.makers.length} 种`,desc:'发现制造零件时用到的工具。',icon:'maker'},
 {id:'evolution',name:'演化图',count:`${new Set(graph.tools.map(x=>x.lane)).size} 条功能线`,desc:'沿时间观察工具的关联与变化。',icon:'evolution'}
];
document.getElementById('categories').innerHTML=categories.map(c=>`<a class="category-card" href="${c.id}/"><span class="category-art">${icon(c.icon)}</span><b>${c.name}</b><span class="meta">${c.count}</span><p>${c.desc}</p></a>`).join('');
