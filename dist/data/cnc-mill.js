export default {
 id:'cnc-mill',title:'立式数控铣床',subtitle:'十字滑台 · 滚珠丝杠 · 带传动主轴',
 summary:'程序控制三台进给伺服电机，经滚珠丝杠分别移动工作台、床鞍与主轴箱；主轴电机通过同步带驱动立铣刀旋转。',
 note:'教学模型，不对应具体型号；尺寸、导程和带轮比均为示意。实际机床通常带防护罩，为看清机构本模型省略。立铣刀与工件是演示道具，不计入零件。示意槽深上限 20 mm；松刀与装刀过程中 Z 轴额外限位，仅为动画防穿插，不代表真实机床安全控制。',
 optional:'本模型不带刀库；数控系统的柜与操作面板作为一个未展开组件，其他零件按模型类型和数量统计，不代表真实机床完整物料清单。',
 power:'电力驱动；三轴伺服进给，独立主轴电机',
 assembly:'将导轨、滑块和三套丝杠传动安装到一体式床身、床鞍、工作台与主轴箱，再安装主轴、带传动、松刀机构和控制系统。',
 partIds:['cnc-frame','cnc-saddle','cnc-table','cnc-head','cnc-linear-rail','cnc-linear-block','cnc-ball-screw','cnc-ball-nut','cnc-screw-support','cnc-coupling','cnc-servo-motor','cnc-spindle','cnc-spindle-bearing','cnc-spindle-motor','cnc-timing-belt','cnc-pulley','cnc-drawbar','cnc-disc-spring','cnc-release-cylinder','cnc-tool-holder','cnc-pull-stud','cnc-control'],
 optionalMaterialIds:[],
 steps:[
  {title:'三轴进给',text:'X 工作台沿床鞍左右，Y 床鞍沿底座前后，Z 主轴箱沿立柱上下。各轴示意由伺服电机、联轴器、滚珠丝杠和固定在移动件上的螺母驱动。'},
  {title:'主轴旋转',text:'主轴电机通过包绕两只带轮的同步带带动主轴；本模型用 18:27 齿数示意主轴转速是电机的 2/3。'},
  {title:'夹刀与松刀',text:'刀柄锥面坐入主轴锥孔，拉杆和碟簧提供夹紧力；松刀气缸向下推动拉杆并压缩弹簧。剖切为教学示意，夹持细节被简化。'},
  {title:'加工演示',text:'按“开始加工”，主轴旋转，Z 轴下降，X 与 Y 按矩形轨迹移动；工件表面只用线示意槽迹，不进行真实切削模拟。'}
 ],
 evidence:[
  {type:'历史文献',text:'MIT 1952 年新闻稿记载，伺服机构研究实验室研制的数控铣床已投入运行，项目受赖特—帕特森空军基地航空物资司令部合同支持；新闻稿称其“据信”为当时首台此类设备。它是早期数控（NC）实例，不等同于本页现代 CNC 模型。',source:'mit'},
  {type:'专利原文',text:'John T. Parsons 与 Frank L. Stulen 的机床定位控制专利 US2820187A 于 1952 年 5 月 5 日申请、1958 年 1 月 14 日授权；专利讨论由存储指令控制机床运动和位置比较。',source:'patent'},
  {type:'厂商资料',text:'HIWIN 的资料描述滚珠丝杠、螺母与支承轴承的安装和对中。本页仅借其原理，不复原某一具体型号。',source:'ball'},
  {type:'厂商资料',text:'Haas 的维修手册说明松刀活塞向下推动拉杆、压缩弹簧组并释放拉钉；本页只作原理示意。',source:'release'},
  {type:'原理示意',text:'本页尺寸、10 mm/转导程、18:27 带轮齿数、三轴行程和轨迹为教学示例；防护罩及诸多工业机床部件被省略，不可据此操作真实机床。',source:'guide'}
 ],
 sources:{
  mit:{label:'MIT 1952 年新闻稿（档案原文）',url:'https://cdn.libraries.mit.edu/dissemination/diponline/AC0069_NewReleases/NewsRelease_1950/AC0069_1952/AC0069_195208_005.pdf'},
  patent:{label:'US2820187A：Parsons 与 Stulen 机床定位专利',url:'https://patents.google.com/patent/US2820187A/en'},
  cast:{label:'OSHA：铸造过程概述',url:'https://www.osha.gov/sites/default/files/publications/OSHA3465.pdf'},
  guide:{label:'HIWIN：直线导轨与滚珠丝杠',url:'https://hiwin.com/products/mechanical-components/'},
  ball:{label:'HIWIN：滚珠丝杠安装与对中指南',url:'https://hiwin.com/wp-content/uploads/2026/08/ballscrew_installation-1.pdf'},
  support:{label:'HIWIN：滚珠丝杠支承座目录',url:'https://hiwin.com/wp-content/uploads/2026/08/HIWIN-Ballscrew-Supports-Catalog-1.pdf'},
  servo:{label:'HIWIN：伺服电机与驱动资料',url:'https://hiwin.com/resources/catalogs/'},
  motor:{label:'美国能源部：电动机研究',url:'https://www.energy.gov/cmei/vehicles/research-and-development-advanced-motors-and-electric-drives'},
  spindle:{label:'Haas：皮带驱动主轴维修资料',url:'https://haascnc.com/service/online-manuals/mm-super-mm---service-manual/mm-super-mm---spindle.html.html'},
  belt:{label:'Gates：聚氨酯同步带与钢丝增强',url:'https://www.gates.com/content/dam/documents-library/operating-manuals/preventive-maintenance-manual-en.pdf'},
  drawbar:{label:'Haas：带传动主轴拉杆资料',url:'https://haascnc.com/service/troubleshooting-and-how-to/how-to/40-taper---spindle---belt-drive---drawbar-assembly---replacement---ad0278.alarm%3Dngc_000-0000.html'},
  release:{label:'Haas VF 系列维修手册：松刀活塞与拉杆',url:'https://haascnc.com/content/dam/haascnc/en/service/manual/service/english---vf-series-service-manual---2002.pdf'},
  grinding:{label:'Haas：平面磨床说明',url:'https://haascnc.com/content/dam/haascnc/assets/hfos/2021_campaigns/new-machines/24_10_ProductFocus_SurfaceGrinder.pdf'}
 }
};
