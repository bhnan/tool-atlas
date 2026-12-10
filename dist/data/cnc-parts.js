const P=(id,name,quantity,materialIds,makerIds,source,process,desc,color='#789388')=>({id,name,quantity,materialIds,makerIds,source,process,desc,color,childPartIds:[],icon:'part',era:'现代（教学示意）',provenance:'工业原理 / 示意'});
const parts = [
 P('cnc-frame','一体式 C 形床身',1,['gray-cast-iron'],['foundry-equipment','milling-machine','grinding-machine'],'cast','铸造成形，铣削并磨削导轨安装面。','本模型把底座与立柱画成一体铸件；它们固定不动，为三轴和主轴提供支承。具体机床可采用不同结构。','#4d806b'),
 P('cnc-saddle','床鞍',1,['gray-cast-iron'],['foundry-equipment','milling-machine','grinding-machine'],'cast','铸造毛坯，精加工导轨与螺母安装面。','床鞍沿底座上的 Y 方向导轨前后移动，上面承载工作台和 X 轴导轨。'),
 P('cnc-table','工作台',1,['gray-cast-iron'],['foundry-equipment','milling-machine','grinding-machine'],'cast','铸造后铣削台面及安装槽，并精加工导向面。','工作台坐在床鞍导轨滑块上沿 X 左右移动，承载工件。'),
 P('cnc-head','主轴箱',1,['gray-cast-iron'],['foundry-equipment','milling-machine','grinding-machine'],'cast','铸造壳体并精加工主轴及导轨配合面。','主轴箱沿立柱上的 Z 导轨上下移动，支撑主轴、轴承及主轴驱动机构。'),
 P('cnc-linear-rail','直线导轨',6,['steel'],['grinding-machine','heat-treatment-furnace'],'guide','成形、热处理并磨削导向面。','三轴各用两根导轨；它们为滑块提供直线导向，不靠丝杠承担全部侧向载荷。','#465a54'),
 P('cnc-linear-block','导轨滑块',12,['steel'],['milling-machine','grinding-machine','heat-treatment-furnace'],'guide','加工、热处理并磨削滑块配合面，再组装滚动元件。','三轴各以四个滑块示意支承；滑块与移动件相连，在对应导轨上运动。'),
 P('cnc-ball-screw','滚珠丝杠',3,['steel'],['lathe','grinding-machine','heat-treatment-furnace'],'ball','车削毛坯、加工滚道并热处理；精密丝杠可再磨削。','X、Y、Z 各一根；伺服电机经联轴器带动丝杠转动，丝杠和螺母把转动转换成直线位移。模型导程为示意值 10 mm/转。','#8c9991'),
 P('cnc-ball-nut','丝杠螺母',3,['steel'],['lathe','grinding-machine','heat-treatment-furnace'],'ball','加工螺母滚道并装入循环滚珠。','每根丝杠配一个螺母；螺母固定在对应的工作台、床鞍或主轴箱上，随移动件平移。','#d0a55c'),
 P('cnc-screw-support','丝杠轴承座',6,['steel'],['lathe','milling-machine'],'support','加工座体与轴承配合面，再安装支承轴承。','三根丝杠两端各用一个支承座示意；支承方式、预紧与轴承配置随设计变化。'),
 P('cnc-coupling','联轴器',3,['steel'],['lathe','milling-machine'],'support','车削并加工连接孔与装配特征。','每轴一件，连接伺服电机输出轴和丝杠端部，让两者一起转。','#d0a55c'),
 P('cnc-servo-motor','进给伺服电机',3,['copper','silicon-steel','steel','engineering-plastic'],['coil-winder','stamping-press','lathe'],'servo','冲制铁芯片、绕制线圈并组装转子和机壳。','三轴各有一台电机；控制系统根据程序命令分别控制各轴的进给运动。','#46514b'),
 P('cnc-spindle','主轴',1,['steel'],['lathe','grinding-machine','heat-treatment-furnace'],'spindle','车削、热处理并磨削轴颈及锥孔等配合面。','主轴由轴承支承并由带轮驱动；下端锥孔与刀柄锥面配合。','#84918b'),
 P('cnc-spindle-bearing','主轴轴承',2,['steel'],['grinding-machine','heat-treatment-furnace'],'spindle','加工并热处理轴承套圈，磨削滚道后组装。','模型用两处轴承示意支承旋转主轴；真实机床的轴承数量与布置依设计而异。','#46514b'),
 P('cnc-spindle-motor','主轴电机',1,['copper','silicon-steel','steel','engineering-plastic'],['coil-winder','stamping-press','lathe'],'motor','冲片、绕线并组装电机；本图不展开内部子件。','单独驱动同步带与主轴，与三台进给伺服电机分别计类。','#46514b'),
 P('cnc-timing-belt','同步带',1,['polyurethane','steel'],[],'belt','带体和增强层成形为带齿闭环；本图未记录具体制造设备。','带齿同步带包住两个带轮，传递主轴电机的转动；示意带体以 TPU 和钢丝增强表示。','#263532'),
 P('cnc-pulley','同步带轮',2,['steel'],['lathe','milling-machine'],'belt','车削轮坯并加工带轮齿形。','电机带轮 18 齿、主轴带轮 27 齿为模型示意；同一条带的线速度一致，主轴转速为电机的 2/3。'),
 P('cnc-drawbar','拉杆',1,['steel'],['lathe','heat-treatment-furnace'],'drawbar','车削并热处理；拉紧机构按示意组装。','拉杆在主轴内部，通过夹持结构作用于刀柄拉钉；碟簧提供夹紧力，松刀时气缸向下推动拉杆。','#d0a55c'),
 P('cnc-disc-spring','碟簧',8,['steel'],['stamping-press','heat-treatment-furnace'],'drawbar','冲制或成形弹簧片并热处理，叠装成弹簧组。','示意叠装的碟形弹簧；夹刀时提供拉紧力，松刀时被气缸机构压缩。','#b87546'),
 P('cnc-release-cylinder','松刀气缸',1,['steel'],['lathe','milling-machine'],'release','加工缸体与活塞并组装；本图不展开密封件。','气压推动活塞向下顶拉杆，克服碟簧力并释放刀柄；实际互锁和安全步骤因机型而异。','#46514b'),
 P('cnc-tool-holder','刀柄',1,['steel'],['lathe','grinding-machine','heat-treatment-furnace'],'drawbar','加工、热处理并磨削锥面等配合部位。','刀柄锥面坐入主轴锥孔，下端装示意立铣刀；刀具本身是道具，不计入零件。'),
 P('cnc-pull-stud','拉钉',1,['steel'],['lathe','heat-treatment-furnace'],'drawbar','车削并热处理拉钉。','拉钉连接刀柄并由主轴内的拉紧机构夹持；本模型把具体夹爪细节简化。','#d0a55c'),
 P('cnc-control','数控系统（柜与面板）',1,['steel','copper','engineering-plastic'],['injection-molding-machine'],'servo','面板的塑料零件可经注塑成形，再与柜体和电子元件组装；其他制作设备未在本图列出。','程序命令由控制系统转换为主轴与各进给轴的运动；柜与面板在本模型合并为一个未展开组件。','#4d806b')
];

const icons={ 'cnc-frame':'cnc-frame','cnc-saddle':'cnc-saddle','cnc-table':'cnc-table','cnc-head':'cnc-head','cnc-linear-rail':'electric-shaft','cnc-linear-block':'electric-fastener','cnc-ball-screw':'electric-shaft','cnc-ball-nut':'electric-fastener','cnc-screw-support':'electric-fastener','cnc-coupling':'electric-shaft','cnc-servo-motor':'electric-motor','cnc-spindle':'electric-shaft','cnc-spindle-bearing':'electric-shaft','cnc-spindle-motor':'electric-motor','cnc-timing-belt':'cnc-belt','cnc-pulley':'cnc-pulley','cnc-drawbar':'electric-shaft','cnc-disc-spring':'electric-fastener','cnc-release-cylinder':'electric-motor','cnc-tool-holder':'cnc-holder','cnc-pull-stud':'electric-fastener','cnc-control':'electric-electrical' };
export default parts.map(p=>({...p,icon:icons[p.id]}));
