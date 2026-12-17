const chip='https://www.ti.com/en-us/about-ti/worldwide-manufacturing/manufacturing-terminology';
const board='https://www.eurocircuits.com/about-us/ec-portfolio/';
const build='https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html';
const licenses={'CC BY-SA 3.0':'licenses/by-sa/3.0','CC BY 3.0':'licenses/by/3.0','CC BY-SA 4.0':'licenses/by-sa/4.0','CC0':'publicdomain/zero/1.0','公有领域':'publicdomain/mark/1.0'};
export const media=(id,name,origin,desc,file,author,license,originSource)=>({
 id,name,origin,desc,era:'现代（材料示例）',img:'images/'+id+'.jpg',author,license,originSource,
 imageUrl:'https://commons.wikimedia.org/wiki/File:'+file,licenseUrl:'https://creativecommons.org/'+licenses[license]+'/',imageNote:'原图等比缩小，仅作材料示意。'
});
export const materials=[
 media('silicon','硅','提纯的硅可制成晶圆。','芯片只按主要半导体材料计，不表示封装全由硅制成。','SiliconCroda.jpg','Enricoros','公有领域',chip),
 media('alloy','铝合金','以铝为基体，加入其他元素形成合金。','用作散热片或外壳。照片是基体金属铝，不代表特定合金牌号。','Aluminium.jpg','Jurii','CC BY 3.0','https://www.aluminum.org/standards'),
 media('pcb','电路板基材','本例为玻璃纤维增强的树脂层压板。','支撑铜线路，照片展示制成电路板后的表面。','Pcb.jpg','Humanoc','CC BY-SA 3.0',board),
 media('solder','焊锡','以锡为主的焊接合金。','在元器件与焊盘间形成连接。图为焊丝，贴装时常用焊膏。','Solder_on_spool.jpeg','Wikideas1','CC0',board),
 media('paste','导热硅脂','由导热填料和膏状基料配制。','填充顶盖和散热器之间的微小间隙。','Thermal_grease.jpg','Audriusa（据文件页推定）','CC BY-SA 3.0',build)
];
export const maker=(id,name,desc,source,icon='it-board',output=desc)=>({id,name,desc,source,output,icon,era:'现代'});
export const makers=[
 maker('chip-fabrication','芯片制造','以高纯硅晶圆制造集成电路。这里只表示这一类制造能力，芯片用封装外形示意。',chip,'it-chip','例如处理器、内存芯片和图形芯片。'),
 maker('pcb-production','电路板制造','将铜线路和绝缘层组合成带有连接焊盘的电路板。',board),
 maker('smt','贴片与回流焊','把元件放在涂有焊膏的焊盘上，加热使焊料熔化，再冷却形成连接。','https://www.eurocircuits.com/technical-guidelines/assembly-manufacturing-technology/reflow-soldering/')
];
const methods={stamp:['steel','stamping-press','钢板冲压折弯','frame'],plastic:['engineering-plastic','injection-molding-machine','注塑成形','keycap'],socket:['engineering-plastic copper','injection-molding-machine stamping-press','注塑绝缘座，装入冲压触点','socket'],chip:['silicon','chip-fabrication','芯片制造，按封装外形示意','chip'],board:['pcb copper solder','pcb-production smt','制板并贴装焊接','board'],fan:['engineering-plastic copper','injection-molding-machine coil-winder','注塑叶轮，绕制电机线圈','impeller'],fin:['alloy','stamping-press','冲制薄片，叠装散热','fins'],screw:['steel','heat-treatment-furnace','冷镦成头、滚丝，按设计要求热处理（本图只收录热处理设备）','fastener'],wire:['copper pvc-insulation','stamping-press','导线包覆绝缘层，压接端子','harness'],shell:['alloy','milling-machine','本例选用铝合金坯料，铣削外形和安装槽','frame'],tube:['copper','','成形铜管，密封工作介质','harness']};
export function inventory(prefix,rows){
 return rows.map(([key,name,quantity,method,desc,unexpanded=false,art])=>{
  const [materials,machines,process,icon]=methods[method]||method;
  return {key,id:prefix+'-'+key,name,quantity,materialIds:materials.split(' '),makerIds:machines?machines.split(' '):[],process:process+(machines?'':'；本图未记录制作设备'),desc,unexpanded,icon:'it-'+(art||icon),era:'现代',childPartIds:[],color:({board:'#397565',chip:'#47546b',wire:'#c47240',fan:'#477f87'})[method]||'#788991',source:'structure',provenance:unexpanded?'结构示意 / 未展开组件':'结构示意'}
 })
}
const glass='https://www.corning.com/gorillaglass/worldwide/en/a-look-behind-corning-gorilla-glass.html';
const cell='https://www.energy.gov/sites/default/files/2023-08/Manufacturing%20Activities%20Panel.pdf#page=12';
materials.push(
 media('glass','盖板玻璃','玻璃基片可以通过离子交换强化表面。','作为屏幕或后盖的保护层。图为破损屏幕示例。','Smartphone_cracked_screen.jpg','Sygmoral','CC BY-SA 4.0',glass),
 media('cell','锂离子电芯材料','正负极材料、隔膜和电解液等封装在一起。','以软包电芯示意电池材料组合，不展开内部。','Lipolybattery.jpg','Kristoferb','CC BY-SA 3.0',cell)
);
makers.push(maker('cell-production','电芯制造','将电极、隔膜等组装成独立储能单元。',cell,'it-cell'),maker('glass-strengthening','玻璃强化','通过表面离子交换形成压应力层。',glass,'it-screen'));
Object.assign(methods,{
 glass:['glass','glass-strengthening','加工外形并强化表面','screen'],
 cell:['cell','cell-production','制成软包电芯','cell'],
 panel:['glass pcb copper','','显示面板专线制造，内部未展开','screen'],
 speaker:['copper engineering-plastic','coil-winder injection-molding-machine','装配音圈与振膜','lens'],
 camera:['glass silicon pcb','smt','装配镜头与传感器','lens'],
 flex:['copper engineering-plastic','pcb-production','制成带绝缘层的柔性线路','harness']
});
materials.push(media('magnet','钕铁硼磁体','以钕、铁、硼等制成的永磁材料。','提供音圈与振动机构所需的磁场。','Big_neodymium_magnet.jpg','Saimon (Researcher)','CC BY-SA 4.0','https://www.tdk.com/en/tech-mag/athletic/001'));
materials.push(media('silicone','硅橡胶','硅橡胶经模压等方式形成弹性部件。','按键下的弹性碗受压变形，松开后提供复位力。','Silicone_rubber_keypad_example_1.jpg','John Peter Hall','公有领域','https://patents.google.com/patent/US20260064228A1/en'));
