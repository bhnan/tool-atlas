// Educational model; not a specific commercial furnace or process recipe.
import parts from './box-furnace-parts.js';
export default {
 id:'box-furnace',makerId:'heat-treatment-furnace',title:'箱式电阻炉',subtitle:'电阻加热 · 保温 · 淬火示意',
 summary:'炉膛中的电阻元件通电发热；温控仪依据测温信号控制加热，开门时安全开关切断加热指令。',
 note:'教学模型，不对应具体型号；温度、时间、位置和尺寸均为示意，不是工艺配方或安全操作手册。门打开只示意切断加热指令，不能视为隔离供电。工件、夹钳和淬火槽为道具，不计入零件。实际淬火介质和防护要求依材料、设备及工艺而异。',
 optional:'保温层、带槽耐火层、炉门隔热层、链式升降器、开关、热电偶、温控仪和接触器按未展开组件统计。',
 power:'电阻元件通电发热；链式升降器作炉门运动示意',assembly:'钢板炉壳内依次设置保温层、带槽耐火层和炉底板；门导轨顶端横梁支承升降器，炉门沿导轨升降，炉内测温与门开关参与加热控制。',
 partIds:parts.map(p=>p.id),optionalMaterialIds:[],
 steps:[
  {title:'炉膛与加热',text:'炉壳内侧依次为保温层和耐火层；电阻元件放在两侧的耐火槽内，通电时发热。'},
  {title:'测温与门锁',text:'热电偶将炉温信号送往温控仪；温控仪和门安全开关共同决定接触器能否接通加热。开门切断加热指令。'},
  {title:'加热与取出',text:'教学演示中工件入炉、关门，加热并保温；升门时加热元件熄暗，再取出工件。温度和时间不代表工艺设定。'},
  {title:'淬火与回火',text:'示意将热工件放入淬火槽；完成淬火后通常还需要回火，以调整硬度、韧性与内应力。实际方案依钢种而定。'}
 ],
 evidence:[
  {type:'厂商手册',text:'Nabertherm 炉说明书列出多层炉衬、炉底板、测温装置、门接触开关和可选升降门；手册第 71 页说明在炉门打开时关闭加热。本页不是该产品复原。',source:'doorSafety'},
  {type:'厂商资料',text:'Kanthal 炉用元件表中对应栏位原文为“Element types: Spiral”“Supports: Grooves”；镍铬合金仅是可用材料之一。',source:'elements'},
  {type:'工艺资料',text:'Bodycote 的热处理资料说明淬火后通常进行回火；钢种、温度、时间和冷却介质须按实际工艺确定。',source:'tempering'},
  {type:'原理示意',text:'本模型的温控、接触器、联锁和淬火过程均为教学示意，不是可直接操作或维修的设备设计。',source:'control'}
 ],
 sources:{
  manual:{label:'Nabertherm：箱式炉结构（PDF 第 13 页）',url:'https://nabertherm.com/sites/default/files/noindex/2023-05/M01.1039_English_2022-01.pdf#page=13'},
  doorSafety:{label:'Nabertherm：炉门开关说明（PDF 第 71 页）',url:'https://nabertherm.com/sites/default/files/noindex/2023-05/M01.1039_English_2022-01.pdf#page=71'},
  elements:{label:'Kanthal：炉用加热元件类型',url:'https://www.kanthal.com/en/knowledge-hub/heating-material-knowledge/element-types/elements-in-furnaces/'},
  control:{label:'Nabertherm：炉门开关、接触器及温控说明',url:'https://nabertherm.com/sites/default/files/noindex/2023-05/M01.1039_English_2022-01.pdf#page=88'},
  tempering:{label:'Bodycote：回火工艺',url:'https://www.bodycote.com/what-we-do/precision-heat-treatment/hardening-and-tempering-atmosphere-vacuum/tempering/'}
 }
};
