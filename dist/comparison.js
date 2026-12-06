import {metrics} from './data/graph.js';
import {esc,link} from './ui.js';
export function comparison(toolId,otherId,root='') {
 const a=metrics(toolId),b=metrics(otherId);
 const fields=[['零件 / 未展开组件类型', 'partTypes','类'],['材料种类','materialTypes','种'],['制作工具种类','makerTypes','种']];
 if(a.longestChain!==b.longestChain) fields.push(['最长制作链','longestChain','步']);
 return `<section class="tool-section"><p class="eyebrow">MODEL COMPARISON</p><h2>和 ${link('tools',otherId,root)} 比</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>本图数据范围内</th><th>${link('tools',toolId,root)}</th><th>${link('tools',otherId,root)}</th></tr></thead><tbody>${fields.map(([label,key,unit])=>`<tr><th>${esc(label)}</th><td>${a[key]} ${unit}</td><td>${b[key]} ${unit}</td></tr>`).join('')}</tbody></table></div><p class="notice">只统计本图已录入的必选模型：组件递归展开后只数末级条目，同种标准件按一类计；电源线插头、轴承和开关等仍作为简化组件，并非单件清单；材料及制作工具按不同 ID 去重，可选材料不计。最长链以工具到材料或制作工具的关联步数计；未录入的步骤不在范围内，不代表真实生产复杂度。</p></section>`;
}
