// Educational model; not a specific commercial lathe.
import latheParts from './manual-lathe-parts.js';
export default {
 id:'manual-lathe',makerId:'lathe',title:'卧式普通车床',subtitle:'主轴旋转 · 挂轮传动 · 丝杠进给',
 summary:'电机通过 V 带和主轴箱齿轮带动工件旋转；车螺纹时，主轴经挂轮和进给箱带动丝杠，合上的开合螺母驱动床鞍。',
 note:'教学模型，不对应具体型号；尺寸、带轮比、齿数、导程及运动速度均为示意。实际车床通常带防护罩，本模型为显示机构而省略；不得据此操作或维修真实机床。车刀与工件是道具，不计入零件。',
 optional:'主电机、进给箱、溜板箱（不含单独展示的开合螺母）、主轴轴承、电气箱和操作箱按未展开组件统计；相同类别不同尺寸的带轮和不同齿数的同功能齿轮分别按类计数并注明数量。',
 power:'电机驱动主轴；进给和尾座机构手动控制',assembly:'床身与导轨支承主轴箱、床鞍和尾座；电机经 V 带与齿轮驱动主轴，挂轮经进给箱把转动传给丝杠。',
 partIds:latheParts.map(p=>p.id),optionalMaterialIds:[],
 steps:[
  {title:'主轴传动',text:'主电机经 V 带带动中间轴，经主轴箱齿轮减速并带动主轴和卡盘旋转；带轮及齿数为示意。'},
  {title:'车螺纹',text:'主轴经箱内 1:1 齿轮传到挂轮轴；20:60 挂轮使丝杠以主轴转速的三分之一旋转；开合螺母合上后，6 mm 导程丝杠使床鞍每主轴转一圈移动 2 mm。'},
  {title:'装夹工件',text:'卡盘扳手转动小伞齿轮，小伞齿轮带动平面螺纹盘，三个卡爪同步径向移动；橙点表示接触位置，背面齿形未细画。工件是演示道具。'},
  {title:'尾座和光杠',text:'尾座可沿导轨在本模型所设行程内移动；转动手轮使尾座丝杠带动套筒伸缩。光杠用于一般机动进给；本模型只演示丝杠车螺纹，不展开光杠传动。'}
 ],
 evidence:[
  {type:'馆藏记录',text:'Science Museum Group 藏有 Maudslay 约 1800 年的手动螺纹车床；其丝杠经挂轮与主轴相连。本页是电机驱动的教学示意，不是该藏品的复原。',source:'museum'},
  {type:'厂商手册',text:'Grizzly 车床手册说明，车螺纹时开合螺母将床鞍与丝杠接合，使刀具沿工件移动；另有光杠用于机动进给。',source:'manual'},
  {type:'厂商资料',text:'INDEXA 的卡盘零件图列出卡盘体、平面螺纹盘、小齿轮和卡爪。本页按其机构原理做示意，不对应具体型号。',source:'chuck'},
  {type:'原理示意',text:'本模型用 20:60 挂轮和 6 mm/转丝杠导程示意 2 mm 螺距；主轴传动及全部尺寸均非实测。',source:'manual'}
 ],
 sources:{
  museum:{label:'Science Museum Group：Maudslay 螺纹车床藏品',url:'https://collection.sciencemuseumgroup.org.uk/objects/co46284/'},
  manual:{label:'Grizzly：G9249 卧式车床手册',url:'https://cdn0.grizzly.com/manuals/g9249_m.pdf'},
  chuck:{label:'INDEXA：车床卡盘零件图',url:'https://static-content.cromwell.co.uk/pdfs/s/Medusa_Attachments/IND/475/IND-475_Lathe_Chuck_Spare_parts.pdf'},
  belt:{label:'Gates：Delta 工业 V 带材料与结构',url:'https://www.gates.com/content/dam/documents-library/brochures/gates-emea-delta-range-brochure-en.pdf'},
  motor:{label:'美国能源部：电动机研究',url:'https://www.energy.gov/cmei/vehicles/research-and-development-advanced-motors-and-electric-drives'}
 }
};
