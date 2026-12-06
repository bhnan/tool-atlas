const gears='https://hgears.com/technology-innovation/';
export default [
 {id:'injection-molding-machine',name:'注塑机',output:'将熔融塑料注入模具，形成外壳或绝缘部件。',source:'https://plastics-rubber.basf.com/northamerica/en/performance_polymers/industries/pp_appliances/products/ultraform'},
 {id:'stamping-press',name:'冲床',output:'利用模具冲出铁芯片等板料零件。',source:'https://patents.google.com/patent/GB2420231A/en'},
 {id:'coil-winder',name:'绕线机',output:'把导线按设计绕成电机线圈。',source:'https://www.energy.gov/cmei/vehicles/research-and-development-advanced-motors-and-electric-drives'},
 {id:'gear-hobbing-machine',name:'滚齿机',output:'以滚刀切制齿轮的齿形。',source:gears},
 {id:'lathe',name:'车床',output:'使工件旋转并以刀具加工轴类和圆形配合面。',source:gears},
 {id:'heat-treatment-furnace',name:'热处理炉',output:'按规定温度与时间处理金属，改变其组织和性能。',source:gears},
 {id:'press-and-sinter',name:'压制与烧结设备',output:'将粉末压制并热处理成形；碳刷具体配方及工艺依材料而异。',source:'https://uk.mersen.com/sites/default/files/files_imported/2-ptt-carbon-brush-technical-guide-mersen.pdf'},
].map(item=>({...item,era:'现代（工业设备示意）',icon:'maker',desc:item.output}));
