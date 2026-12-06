export default {
  id:'hand-drill', title:'手捻钻', subtitle:'木杆 · 燧石钻尖 · 绑扎',
  summary:'双手掌相对搓动钻杆，让嵌在杆端的燧石钻尖来回旋转，在珠坯上形成孔。',
  note:'模型与绑扎方式是复原示意，不对应某件已确认出土的完整钻具。孔深和操作速度为教学动画，不代表真实加工时间或效率。',
  partUnit:'单独制造且装配时可分开的一件；标准件按种类计，并标明数量。以下只计算当前示意模型。',
  parts:[
    {id:'shaft',color:'#a77749',name:'钻杆', material:'木材', process:'选取直树枝，剥皮、刮削并修圆；一端劈开或开槽，夹住钻尖。',tools:'石片', provenance:'复原示意', source:'experiment', quantity:1},
    {id:'tip',color:'#777f74',name:'钻头', material:'燧石', process:'以石锤敲下石片，再用鹿角压制器压剥，修整尖端。',tools:'石锤、鹿角压制器',provenance:'复原示意', source:'experiment', quantity:1},
    {id:'binding',color:'#c9ad6e',name:'绑扎',material:'动物筋或植物纤维',process:'将纤维缠绕杆端以固定钻头；使用动物筋时可先浸软，干燥后收缩。',tools:'手',provenance:'复原示意',source:'experiment',quantity:1}
  ],
  optional:'桦树焦油可由桦树皮在限制氧气的条件下加热制取，可作为额外粘合材料；本模型未添加，因此不计入模型零件。用它固定此钻头是复原设想，不是对此模型的出土证明。',
  materials:[
    {id:'flint', usedIn:'钻头', name:'燧石', desc:'可经打制和压剥形成尖锐的钻头。',img:'images/flint.jpg', author:'Andreas Trepte, www.avi-fauna.info', license:'CC BY-SA 2.5', licenseUrl:'https://creativecommons.org/licenses/by-sa/2.5/', imageUrl:'https://commons.wikimedia.org/wiki/File:Flintstone.jpg', imageNote:'缩小及展示裁切'},
    {id:'wood', usedIn:'钻杆', name:'木材', desc:'可加工成供双手握持、带动钻尖的钻杆。',img:'images/wood.jpg', author:'佚名；耶鲁大学美术馆', license:'CC0 1.0', licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/', imageUrl:'https://commons.wikimedia.org/wiki/File:Wooden_Stick_with_Inscription_-_YDEA_-_51811.jpg', imageNote:'耶鲁馆藏单根木棒；展示裁切，仅为材料示例'},
    {id:'fiber', usedIn:'绑扎', name:'动物筋 / 植物纤维', desc:'可用于缠绕固定相连的部件。',img:'images/fiber.jpg', author:'Aamiri77', license:'CC BY-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/', imageUrl:'https://commons.wikimedia.org/wiki/File:Flax_fibers.JPG', imageNote:'缩小及展示裁切，照片示例为亚麻纤维'},
    {id:'birch', usedIn:'可选胶（当前模型未加入）', name:'桦树皮', desc:'可用于制取桦树焦油；本模型未加入胶。',img:'images/birch.jpg', author:'WiseMan42', license:'CC0 1.0', licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/', imageUrl:'https://commons.wikimedia.org/wiki/File:Birch_bark_from_Denmark.jpg', imageNote:'缩小及展示裁切'}
  ],
  steps:[{title:'制作钻杆',text:'取直树枝，去皮刮削，一端劈开或开槽。'},{title:'修整钻尖',text:'用石锤取得燧石片，用鹿角压制器修出尖头。'},{title:'组装固定',text:'把钻尖嵌入杆端，用筋或植物纤维绑紧；若用动物筋，可先泡软再缠绕，干燥后会收缩。'},{title:'往复钻孔',text:'把钻尖对准珠坯，双手相对搓杆并施加下压力。'}],
  evidence:[
   {type:'出土证据',text:'旧石器时代晚期的牙、骨与贝壳等饰物已有穿孔实例；这些发现不必然证明本页的具体组合结构。',source:'pennOrigins'},
   {type:'实验考古 / 作者推断',text:'Bednarik 对印度旧石器时代晚期三枚珠子的分析认为，它们由交替旋转的钻具扩孔；他指出这种加工通常会产生略长圆的孔。此推断针对该批样本；类似孔形也可能由其他工艺产生，判断应结合孔壁磨痕及实验等证据。',source:'bednarik'},
   {type:'出土证据',text:'考古发现过燧石钻具；文献提到土耳其 Çayönü 等新石器时代遗址的钻具和制珠作坊。',source:'pennDrills'},
   {type:'实验考古',text:'研究者使用石质微钻具，实验钻制贝壳、骨及不同矿物，以比较加工过程与痕迹。',source:'experiment'},
   {type:'出土证据',text:'尼安德特人使用过桦树焦油；Königsaue 样品的比较分析支持在限制氧气的地下环境中制取。',source:'tar'},
   {type:'复原示意',text:'本页木杆、绑扎、装配与操作为教学复原，不能等同于特定器物的出土证明。焦油固定钻头也是一种可能设想。',source:'experiment'}
  ],
  sources:{
   bednarik:{label:'Bednarik（2015）：早期珠饰与制作实验',url:'https://www.scirp.org/journal/paperinformation?paperid=54515'},
   pennOrigins:{label:'Penn Museum：穿孔饰品与石珠',url:'https://www.penn.museum/sites/expedition/the-origin-and-development-of-the-ancient-near-eastern-cylinder-seal/'},
   pennDrills:{label:'Penn Museum：石钻与制珠作坊',url:'https://www.penn.museum/sites/expedition/14411/'},
   experiment:{label:'Gurova 等：实验钻孔与制珠',url:'https://www.researchgate.net/publication/270508113_Approaching_prehistoric_skills_experimental_drilling_in_the_context_of_bead_manufacturing'},
   tar:{label:'Schmidt 等（2023）：Königsaue 桦树焦油',url:'https://link.springer.com/article/10.1007/s12520-023-01789-2'}
  },
  evolution:{before:'更简单的石钻可直接以手转动；它在此仅作为演化背景，不单独建页。',nextTitle:'有线电钻',nextText:'通用电机 · 扳机 · 带钥匙三爪卡盘',nextStatus:'制作中'}
};
