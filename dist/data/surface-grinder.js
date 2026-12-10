// Educational model; dimensions and mechanism settings are illustrative.
import parts from './surface-grinder-parts.js';
export default {
 id:'surface-grinder',makerId:'grinding-machine',title:'卧轴矩台平面磨床',subtitle:'砂轮旋转 · 液压往复 · 横向进给',
 summary:'砂轮绕水平主轴旋转；工作台在床鞍上液压往复，换向时床鞍横向进给，将工件表面逐条送到砂轮下。',
 note:'教学模型，不对应具体型号；尺寸、行程、导程与转速均为示意。砂轮和工件是道具，不计入零件。护罩为简化示意，不代表真实机床的安全配置；不得据此操作或维修实际设备。',
 optional:'液压缸内部、动力单元、换向阀、主轴电机、轴承、电磁吸盘和电气控制器按未展开组件统计；同类不同尺寸的进给丝杠和手轮合并计类。',
 power:'电机驱动砂轮；工作台液压往复，横向及垂直丝杠进给',assembly:'床身和立柱支承床鞍及磨头；工作台坐在床鞍导轨上，液压缸随床鞍横移并驱动工作台往复。',
 partIds:parts.map(p=>p.id),optionalMaterialIds:[],
 steps:[
  {title:'砂轮转动',text:'电机同轴驱动主轴、法兰和砂轮转动；砂轮罩为简化示意。'},
  {title:'液压往复',text:'固定在床鞍上的液压缸带动工作台左右移动；挡块触动杠杆，使换向阀改变油流方向。'},
  {title:'横向步进',text:'每次换向时，棘爪示意推动 16 齿棘轮及同轴丝杠转一齿；按 5 mm/转导程，床鞍每次前进 0.3125 mm。齿数与导程均为示意；亮线不代表实际切削。'},
  {title:'吸盘与升降',text:'电磁吸盘通电后示意吸住铁磁工件；垂直手轮、丝杠与磨头同步运动。开关和磁力是教学示意。'}
 ],
 evidence:[
  {type:'专利原文',text:'Norton 的 US2080976A 于 1935 年申请、1937 年授权，描述液压工作台、换向挡块与横向棘轮进给；这不代表平面磨床的发明年代。',source:'patent'},
  {type:'专利原文',text:'CN101961847A 描述液压缸与换向阀安装在床鞍上、活塞杆驱动工作台往复；本模型借用此结构关系，并不复刻完整油路。',source:'hydraulics'},
  {type:'专利原文',text:'US2518226A 描述砂轮主轴及两侧法兰，并记载电机可直接装在磨头。',source:'spindle'},
  {type:'厂商手册',text:'K. O. Lee 的磨床手册印刷第 11 页（PDF 第 4 页）描述换向挡块和磁力吸盘；手册由 LeBlond 网站提供。本模型不是该厂设备复原。',source:'manual'},
  {type:'厂商手册',text:'K. O. Lee 手册印刷第 6 页（PDF 第 11 页）说明棘轮每齿对应一次横进；手册同时写 0.001 英寸或 0.02 mm，但 0.001 英寸严格换算为 0.0254 mm。该手册数值不是本模型设定。',source:'manualRatchet'},
  {type:'原理示意',text:'电磁吸盘通电产生磁力；本模型的拨杆是电气开关示意，非永久磁吸盘的机械换极。实际夹持与断电安全依具体设备设计。',source:'magnet'},
  {type:'安全资料',text:'OSHA 安全资料展示平面磨床的砂轮防护罩；本模型罩体仅用于说明结构，不是安全操作指南。',source:'safety'}
 ],
 sources:{
  manual:{label:'K. O. Lee：液压磨床手册（由 LeBlond 网站提供）',url:'https://leblondusa.com/wp-content/uploads/2013/05/ToolGrindersHydraulicCoolantPartsList.pdf#page=4'},
  manualRatchet:{label:'K. O. Lee：棘轮进给（印刷第 6 页，PDF 第 11 页）',url:'https://leblondusa.com/wp-content/uploads/2013/05/ToolGrindersHydraulicCoolantPartsList.pdf#page=11'},
  patent:{label:'Norton：液压平面磨床专利 US2080976A',url:'https://patents.google.com/patent/US2080976A/en'},
  hydraulics:{label:'液压工作台专利 CN101961847A',url:'https://patents.google.com/patent/CN101961847A/en'},
  spindle:{label:'砂轮安装专利 US2518226A',url:'https://patents.google.com/patent/US2518226A/en'},
  magnet:{label:'电磁吸盘电路专利 JP4805486B2',url:'https://patents.google.com/patent/JP4805486B2/en'},
  safety:{label:'OSHA：设备防护与砂轮安全',url:'https://www.osha.gov/sites/default/files/publications/OSHA3170.pdf'},
  hose:{label:'Parker：692PU 液压软管结构',url:'https://www.parker.com/content/dam/Parker-com/Literature/Polymer-Hose-Division-Europe/Sales-and-Marketing-Bulletins/4400_Rubber-Hydraulic/Rubber-Hose-with-PU-Cover_B4480-B170_UK_0316.pdf#page=9'}
 }
};
