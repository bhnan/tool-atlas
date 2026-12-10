// Work in progress: educational manufactured categories; props are excluded.
const P=(id,name,quantity,materialIds,makerIds,source,process,desc,icon='furnace-part',color='#809a8b',unexpanded=false)=>({id,name,quantity,materialIds,makerIds,source,process,desc,icon,color,era:'现代（教学示意）',provenance:unexpanded?'工业原理 / 未展开组件':'工业原理 / 示意',unexpanded,childPartIds:[]});
export default [
 P('bf-shell','钢板炉壳',1,['steel'],[],'manual','裁切、成形并连接钢板；本图未记录具体制作设备。','支承炉衬和门导轨，并保护炉体外层；不同炉型结构不同。','furnace-shell','#687f74'),
 P('bf-insulation','保温层',1,['ceramic-fibre'],[],'manual','将绝热纤维材料制成适合炉体的板或毯；本图未记录具体制作设备。','布置在炉壳与耐火层之间，减缓炉体向外散热；按未展开的保温层组件计数。','furnace-layer','#dad5c5',true),
 P('bf-refractory','带槽耐火层',1,['refractory-brick'],['press-and-sinter'],'elements','耐火原料成形、烧成并加工出槽；设备只列本图已记录的类别。','面向炉膛，侧壁槽承托电热元件；按未展开的炉衬组件计数，几何分块不代表实际砖块数量。','furnace-brick','#c8ad85',true),
 P('bf-hearth','炉底板',1,['refractory-brick'],['press-and-sinter'],'manual','耐火原料成形并烧成。','支承工件并保护炉膛底部；材料为教学示例，厂家可用其他耐火材料。','furnace-brick','#c8ad85'),
 P('bf-heater','电阻加热元件',8,['nickel-chromium'],[],'elements','耐热电阻丝绕成螺旋并连接端子；本图未记录专用制作设备。','两侧各四条电阻丝在耐火槽中通电发热；端子连接及发光强度仅为示意。','furnace-coil','#c97c51'),
 P('bf-door-shell','炉门壳',1,['steel'],[],'manual','裁切、成形并连接钢板；本图未记录具体制作设备。','升降门的外壳，关门时覆盖炉口。','furnace-door','#687f74'),
 P('bf-door-lining','炉门隔热层',1,['refractory-brick','ceramic-fibre'],[],'manual','加工耐火及保温材料并装入门壳；本图未记录全部设备。','门内侧的耐火层和保温材料按未细分组件示意。','furnace-layer','#d2c1a2',true),
 P('bf-rails','升降门导轨',2,['steel'],['milling-machine','grinding-machine'],'manual','加工导向与安装面。','固定在炉口两侧，限制炉门沿竖直方向运动。','lathe-rail','#84918b'),
 P('bf-crossbeam','升降横梁',1,['steel'],['milling-machine'],'manual','加工钢梁与连接部位并固定在门导轨顶部。','连接两根升降门导轨并支承链式升降器；梁与连接方式为教学示意。','lathe-rail','#84918b'),
 P('bf-hoist','链式升降器',1,['steel'],['lathe','milling-machine'],'manual','加工外壳及机械件并组装；内部齿轮和制动未展开。','支承并牵引炉门；本模型只示意链轮与载荷链，未复刻厂家起重器内部。','furnace-hoist','#46514b',true),
 P('bf-chain','升降载荷链',1,['steel'],[],'manual','将金属链节成形并连接；本图未记录具体制作设备。','跨过升降器链轮并连接炉门；链长与运动关系是教学示意。','furnace-chain','#84918b'),
 P('bf-interlock','炉门安全开关',1,['steel','engineering-plastic'],['injection-molding-machine'],'manual','制造外壳并组装触点；塑料件可注塑，本图未记录全部设备。','门离开关闭位置就切断加热指令；安全开关本身不替代隔离电源。','furnace-switch','#d0a55c',true),
 P('bf-thermocouple','热电偶测温组件',1,['steel','nickel-chromium'],[],'manual','将热电偶和保护管组装；本图仅记录部分材料，未记录制作设备。','将炉温信号送往温控器；感温接点及不同合金导线内部未展开。','lathe-shaft','#84918b',true),
 P('bf-cabinet','控制柜',1,['steel'],[],'manual','裁切和连接钢板；本图未记录具体制作设备。','固定在炉体侧面，安装温控仪和加热接触器；前部打开以显示内部。','furnace-control','#687f74'),
 P('bf-controller','温控仪',1,['engineering-plastic','copper','steel'],['injection-molding-machine'],'manual','制造外壳并组装电子控制件；本图未记录全部设备。','显示示意温度和设定值，并向执行元件发送加热指令；电路未展开。','furnace-control','#5e7486',true),
 P('bf-contactor','加热接触器',1,['copper','steel','engineering-plastic'],['coil-winder','injection-molding-machine'],'control','绕制线圈，制造外壳并组装触点；本图未记录全部设备。','在安全回路允许时接通加热元件；内部触点与线圈未展开。','furnace-switch','#786294',true),
 P('bf-wiring','控制与电源导线',4,['copper','pvc-insulation'],[],'control','制备导体及绝缘护套并连接端子；本图未记录具体设备。','示意连接温控器、安全开关、接触器和加热元件，不是实际接线图。','furnace-wire','#b87546')
];
