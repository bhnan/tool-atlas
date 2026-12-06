export default [
  {
    "id": "housing-left",
    "name": "左半外壳",
    "materialIds": [
      "engineering-plastic"
    ],
    "makerIds": [
      "injection-molding-machine"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#638c79",
    "process": "注塑形成半壳，并预留安装与散热位置。",
    "provenance": "工业原理 / 示意",
    "source": "plastic",
    "quantity": 1,
    "desc": "与右半外壳合拢包住电机和齿轮，并形成手枪式握把；壳内筋位固定电机、齿轮及开关，壳上格栅供冷却空气进出。"
  },
  {
    "id": "housing-right",
    "name": "右半外壳",
    "materialIds": [
      "engineering-plastic"
    ],
    "makerIds": [
      "injection-molding-machine"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd865c",
    "process": "注塑形成另一半外壳，合拢包住内部机构。",
    "provenance": "工业原理 / 示意",
    "source": "plastic",
    "quantity": 1,
    "desc": "与左半外壳合拢包住电机和齿轮，并形成手枪式握把；壳内筋位固定电机、齿轮及开关，壳上格栅供冷却空气进出。"
  },
  {
    "id": "armature",
    "name": "电枢组件",
    "materialIds": [
      "silicon-steel",
      "copper"
    ],
    "makerIds": [],
    "childPartIds": [
      "armature-core",
      "armature-winding",
      "commutator"
    ],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#6e7c82",
    "process": "将铁芯、绕组和换向器组装到轴上。",
    "provenance": "工业原理 / 示意",
    "source": "motor",
    "quantity": 1,
    "desc": "电机中旋转的组件：电流经换向器流过绕组，绕组在定子磁场中受力，带动电枢高速转动；轴上一端带风扇，另一端的小齿轮驱动减速齿轮。"
  },
  {
    "id": "field-coil",
    "name": "定子磁场线圈",
    "materialIds": [
      "copper",
      "silicon-steel"
    ],
    "makerIds": [
      "coil-winder",
      "stamping-press"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd9b68",
    "process": "冲制叠片铁芯，绕制并装入绝缘铜线圈。",
    "provenance": "工业原理 / 示意",
    "source": "laminations",
    "quantity": 1,
    "desc": "固定在外壳中的线圈，通电后产生磁场。通用电机的磁场线圈与电枢串联，可由交流电或直流电驱动。"
  },
  {
    "id": "carbon-brush",
    "name": "碳刷",
    "materialIds": [
      "graphite"
    ],
    "makerIds": [
      "press-and-sinter"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#638c79",
    "process": "粉料压制、热处理成形，再加工接触面。",
    "provenance": "工业原理 / 示意",
    "source": "carbon",
    "quantity": 2,
    "desc": "由弹簧压在换向器上的含石墨碳刷，将电流从固定导线送入旋转电枢；碳刷会逐渐磨损，需要定期检查更换。"
  },
  {
    "id": "brush-holder",
    "name": "刷架",
    "materialIds": [
      "engineering-plastic",
      "copper"
    ],
    "makerIds": [
      "injection-molding-machine"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd865c",
    "process": "形成绝缘支架并装入金属接触件，支承碳刷。",
    "provenance": "工业原理 / 示意",
    "source": "motor",
    "quantity": 2,
    "desc": "固定并引导碳刷，利用弹簧使其压紧换向器，同时让碳刷与外壳保持绝缘。"
  },
  {
    "id": "cooling-fan",
    "name": "冷却风扇",
    "materialIds": [
      "engineering-plastic"
    ],
    "makerIds": [
      "injection-molding-machine"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#6e7c82",
    "process": "注塑叶轮，安装在电机轴上。",
    "provenance": "工业原理 / 示意",
    "source": "plastic",
    "quantity": 1,
    "desc": "装在电枢轴上并随轴转动，经外壳格栅引入空气，让气流经过电机带走热量。"
  },
  {
    "id": "trigger-switch",
    "name": "扳机调速开关",
    "materialIds": [
      "engineering-plastic",
      "copper"
    ],
    "makerIds": [
      "injection-molding-machine"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd9b68",
    "process": "将开关、调速电子元件和扳机封装在绝缘壳内。",
    "provenance": "工业原理 / 示意",
    "source": "motor",
    "quantity": 1,
    "desc": "扣下扳机接通电源；扣得越深，调速电路通常向电机提供越多有效电能，使电机转速提高。"
  },
  {
    "id": "gear-stage-one",
    "name": "一级减速齿轮",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "gear-hobbing-machine",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#638c79",
    "process": "切制齿形，热处理后检验啮合。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "电枢轴上的小齿轮驱动一级减速齿轮，第一次降低转速并增大输出扭矩。"
  },
  {
    "id": "gear-stage-two",
    "name": "二级减速齿轮",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "gear-hobbing-machine",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd865c",
    "process": "切制第二级齿轮并热处理，进一步降低输出转速。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "第二级齿轮进一步降低转速并放大扭矩，然后将转动传给主轴；具体转速和齿比依产品设计而异。"
  },
  {
    "id": "spindle",
    "name": "主轴",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "lathe",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#6e7c82",
    "process": "车削轴身和配合面，并按设计热处理。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "承接减速齿轮的转动并传向前端，卡盘通常通过螺纹或锥面安装在主轴上。"
  },
  {
    "id": "bearing",
    "name": "轴承",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "lathe",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd9b68",
    "process": "加工并热处理轴承零件，再装配为轴承。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 2,
    "desc": "支撑电枢轴和主轴，让轴旋转更顺畅，并限制轴的晃动。"
  },
  {
    "id": "chuck",
    "name": "三爪卡盘组件",
    "materialIds": [
      "steel"
    ],
    "makerIds": [],
    "childPartIds": [
      "chuck-body",
      "chuck-jaw",
      "chuck-ring"
    ],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#638c79",
    "process": "组装卡盘体、三爪与齿圈，用钥匙转动齿圈带动三爪。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "三爪卡盘用来夹住钻头；转动齿圈时，三个卡爪沿斜向导孔同步伸出收拢或退回张开，使钻头居中。"
  },
  {
    "id": "chuck-key",
    "name": "卡盘钥匙",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "lathe",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd865c",
    "process": "加工钥匙齿轮与手柄，并进行热处理。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "头部的小伞齿轮插入卡盘侧孔后与齿圈啮合，转动钥匙即可转动齿圈，通常比徒手拧紧更有力。"
  },
  {
    "id": "power-cord",
    "name": "电源线和插头",
    "materialIds": [
      "copper",
      "pvc-insulation"
    ],
    "makerIds": [],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#6e7c82",
    "process": "将导体包覆绝缘护套，接入绝缘插头；本图按一个线缆组件记录。",
    "provenance": "工业原理 / 示意",
    "source": "motor",
    "quantity": 1,
    "desc": "电源线和插头将市电送入电钻；铜芯导电，外层绝缘护套有助于防止人员接触带电导体。"
  },
  {
    "id": "housing-screw",
    "name": "外壳螺丝",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd9b68",
    "process": "制造螺纹紧固件并按设计热处理；同种螺丝按一类计。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 6,
    "desc": "将两半外壳合拢固定；拆开机壳查看内部时，须先取下相应的外壳螺丝。"
  },
  {
    "id": "armature-core",
    "name": "电枢铁芯",
    "materialIds": [
      "silicon-steel"
    ],
    "makerIds": [
      "stamping-press"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#638c79",
    "process": "冲制硅钢片并叠成铁芯。",
    "provenance": "工业原理 / 示意",
    "source": "laminations",
    "quantity": 1,
    "desc": "许多薄硅钢片叠成铁芯，槽中嵌入绕组。采用互相绝缘的叠片而非整块铁，可减少铁芯中的涡流损耗与发热。"
  },
  {
    "id": "armature-winding",
    "name": "电枢绕组",
    "materialIds": [
      "copper"
    ],
    "makerIds": [
      "coil-winder"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd865c",
    "process": "将绝缘铜线绕入电枢槽内，并连接换向器。",
    "provenance": "工业原理 / 示意",
    "source": "motor",
    "quantity": 1,
    "desc": "嵌在铁芯槽中的漆包铜线，线头连接换向器铜片；通电后在磁场中受力，产生使电枢转动的转矩。"
  },
  {
    "id": "commutator",
    "name": "换向器",
    "materialIds": [
      "copper",
      "engineering-plastic"
    ],
    "makerIds": [
      "lathe"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#6e7c82",
    "process": "制作互相绝缘的铜片，装配并精加工接触面。",
    "provenance": "工业原理 / 示意",
    "source": "motor",
    "quantity": 1,
    "desc": "电枢轴上一圈相互绝缘的铜片；转动时碳刷依次接触不同铜片，切换绕组电流方向，使电枢持续朝同一方向转动。"
  },
  {
    "id": "chuck-body",
    "name": "卡盘体",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "lathe",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd9b68",
    "process": "车削卡盘体并加工三爪导向结构。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "卡盘的主体，内部有三条斜向导孔，三个卡爪分别沿导孔滑动。"
  },
  {
    "id": "chuck-jaw",
    "name": "卡盘爪",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "lathe",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#638c79",
    "process": "加工三个卡爪并热处理，沿导向槽移动。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 3,
    "desc": "卡爪背面带螺纹，与齿圈内部的螺母啮合；齿圈转动时，三个卡爪同步前进收拢或后退张开。"
  },
  {
    "id": "chuck-ring",
    "name": "卡盘齿圈",
    "materialIds": [
      "steel"
    ],
    "makerIds": [
      "gear-hobbing-machine",
      "heat-treatment-furnace"
    ],
    "childPartIds": [],
    "icon": "part",
    "era": "现代（示意）",
    "color": "#bd865c",
    "process": "加工齿圈并热处理，以驱动卡爪同步移动。",
    "provenance": "工业原理 / 示意",
    "source": "gears",
    "quantity": 1,
    "desc": "套在卡盘体外的齿圈，外缘有伞齿，内部带螺母；钥匙驱动齿圈转动，进而带动三爪。"
  }
];
