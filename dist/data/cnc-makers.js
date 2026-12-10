export default [
 {id:'foundry-equipment',icon:'foundry-machine',name:'铸造设备',output:'在熔炼和浇注设备中制备金属液并浇入铸型，冷却后取出铸件。',source:'https://www.osha.gov/sites/default/files/publications/OSHA3465.pdf'},
 {id:'grinding-machine',icon:'grinder-machine',name:'磨床',output:'用砂轮精加工工件表面，控制尺寸与表面质量。',source:'https://haascnc.com/content/dam/haascnc/assets/hfos/2021_campaigns/new-machines/24_10_ProductFocus_SurfaceGrinder.pdf'},
 {id:'milling-machine',icon:'milling-machine',name:'铣床（制造设备）',output:'用旋转铣刀加工铸件平面、台阶和安装面；具体机型和工序随工件而异。',source:'https://www.haascnc.com/machines/vertical-mills.html'}
].map(x=>({...x,era:'现代（工业设备示意）',icon:x.icon||'maker',desc:x.output}));
