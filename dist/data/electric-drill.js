export default {
  "id": "electric-drill",
  "partIds": [
    "housing-left",
    "housing-right",
    "armature",
    "field-coil",
    "carbon-brush",
    "brush-holder",
    "cooling-fan",
    "trigger-switch",
    "gear-stage-one",
    "gear-stage-two",
    "spindle",
    "bearing",
    "chuck",
    "chuck-key",
    "power-cord",
    "housing-screw"
  ],
  "optionalMaterialIds": [],
  "power": "有线电源，通用电机",
  "assembly": "将电机、两级齿轮、主轴和开关装入两半外壳；合壳后固定螺丝，再装卡盘与电源线。",
  "title": "有线电钻",
  "subtitle": "通用电机 · 减速齿轮 · 三爪卡盘",
  "summary": "扣动扳机，通用电机驱动两级减速齿轮，让卡盘以较低转速转动；钥匙带动三爪夹紧钻头。",
  "note": "通用结构教学示意，不对应具体型号；齿比、速度与外形均为展示假设，不是实测值。钻头为演示道具，不计入本模型零件。",
  "partUnit": "主要组件按类型统计；展开组件时只计最末级零件类型，标准件同种计一类并注明数量。",
  "optional": "本模型以示意组件说明原理，不代表某款产品完整物料清单。",
  "steps": [
    {
      "title": "形成外壳与铁芯",
      "text": "注塑两半外壳；冲制铁芯叠片。"
    },
    {
      "title": "制造电机与传动",
      "text": "绕制线圈、组装电枢；加工并热处理齿轮、主轴。"
    },
    {
      "title": "组装电钻",
      "text": "将电机、齿轮、开关和电源线装入机壳，再安装卡盘。"
    },
    {
      "title": "夹紧与操作",
      "text": "示意中用钥匙收紧三爪，扣扳机带动传动机构。实际操作须遵循产品说明。"
    }
  ],
  "evidence": [
    {
      "type": "历史文献",
      "text": "EBSCO 记载 1889 年 Arnot、Brain 和 Baker 的电动岩钻专利，用于钻岩与采煤；它是大型工业设备，不是手持电钻。",
      "source": "arnot"
    },
    {
      "type": "厂商历史资料",
      "text": "FEIN 称其于 1895 年推出第一台手持电钻。",
      "source": "fein"
    },
    {
      "type": "专利原文",
      "text": "Black & Decker 的便携电动工具专利于 1914 年 12 月 4 日申请、1917 年 11 月 6 日获授权；文中展示手枪式握持与扳机开关，不据此断言其具备本模型的连续调速。",
      "source": "patent"
    },
    {
      "type": "工业原理 / 示意",
      "text": "本页电枢、定子与结构是教学模型，不代表上述任何一项历史专利的原样复原；制造方法与材料随产品不同而变化。",
      "source": "motor"
    }
  ],
  "sources": {
    "patent": {
      "label": "US1245860A：便携电动工具专利原文",
      "url": "https://patents.google.com/patent/US1245860A/en"
    },
    "fein": {
      "label": "FEIN：公司历史",
      "url": "https://fein.com/en/fein/company/history/"
    },
    "arnot": {
      "label": "EBSCO：Arnot、Brain 与 Baker 的电钻史",
      "url": "https://www.ebsco.com/research-starters/history/arthur-james-arnot"
    },
    "motor": {
      "label": "美国能源部：电动机的转子与定子",
      "url": "https://www.energy.gov/cmei/vehicles/research-and-development-advanced-motors-and-electric-drives"
    },
    "plastic": {
      "label": "BASF：注塑与工程塑料",
      "url": "https://plastics-rubber.basf.com/northamerica/en/performance_polymers/industries/pp_appliances/products/ultraform"
    },
    "gears": {
      "label": "hGears：钢制齿轮车削、滚齿与热处理",
      "url": "https://hgears.com/technology-innovation/"
    },
    "laminations": {
      "label": "电枢铁芯冲制工艺专利",
      "url": "https://patents.google.com/patent/GB2420231A/en"
    },
    "carbon": {
      "label": "Mersen：碳刷材料与制造技术指南",
      "url": "https://uk.mersen.com/sites/default/files/files_imported/2-ptt-carbon-brush-technical-guide-mersen.pdf"
    }
  }
};
