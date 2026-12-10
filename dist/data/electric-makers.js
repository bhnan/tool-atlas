const gears='https://hgears.com/technology-innovation/';
export default [
 {id:'injection-molding-machine',name:'注塑机',output:'将熔融塑料注入模具，经冷却形成塑料零件。',source:'https://plastics-rubber.basf.com/northamerica/en/performance_polymers/industries/pp_appliances/products/ultraform'},
 {id:'stamping-press',name:'冲床',output:'利用模具使板料分离或成形，制成规定形状。',source:'https://patents.google.com/patent/GB2420231A/en'},
 {id:'coil-winder',name:'绕线机',output:'按设定的形状和匝数将导线绕成线圈。',source:'https://www.energy.gov/cmei/vehicles/research-and-development-advanced-motors-and-electric-drives'},
 {id:'gear-hobbing-machine',name:'滚齿机',output:'以滚刀切制齿轮的齿形。',source:gears},
 {id:'lathe',name:'车床',output:'使工件旋转并以刀具加工外圆、端面、孔等表面。',source:'https://cdn0.grizzly.com/manuals/g9249_m.pdf',icon:'lathe-machine'},
 {id:'heat-treatment-furnace',icon:'furnace-machine',name:'热处理炉',output:'按照规定的温度、时间和冷却方式处理材料，以改变其组织和性能。',source:gears},
 {id:'press-and-sinter',name:'压制与烧结设备',output:'将粉末原料压制成形并加热烧结；原料、设备和工艺随制品而异。',source:'https://uk.mersen.com/sites/default/files/files_imported/2-ptt-carbon-brush-technical-guide-mersen.pdf'},
].map(item=>({...item,era:'现代（工业设备示意）',icon:item.icon||'maker',desc:item.output}));
