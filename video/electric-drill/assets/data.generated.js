// Generated from the electric-drill story and validated atlas graph.
window.ATLAS_DATA = {
  "copy": {
    "brand": {
      "text": "工具图谱 TOOL ATLAS",
      "sourceIds": [
        "motor"
      ]
    },
    "cover": {
      "text": "有线电钻",
      "sourceIds": [
        "motor"
      ]
    },
    "note": {
      "text": "齿数和转速为示意",
      "sourceIds": [
        "gears"
      ]
    },
    "chain": {
      "text": "电机 → 齿轮箱 → 主轴 → 卡盘",
      "sourceIds": [
        "motor",
        "gears"
      ]
    },
    "brush": {
      "text": "碳刷压在换向器上，把电送进转动的电枢",
      "sourceIds": [
        "motor"
      ]
    },
    "gearslow": {
      "text": "小齿轮带大齿轮，转得慢了，劲更大",
      "sourceIds": [
        "gears"
      ]
    },
    "ratio": {
      "text": "两级加起来，卡盘比电机慢 12 倍（示意）",
      "sourceIds": [
        "gears"
      ]
    },
    "stage1": {
      "text": "8 齿 → 32 齿",
      "sourceIds": [
        "gears"
      ]
    },
    "stage2": {
      "text": "10 齿 → 30 齿",
      "sourceIds": [
        "gears"
      ]
    },
    "middleRatio": {
      "text": "中间轴 = 电枢 ÷ 4（反向）",
      "sourceIds": [
        "gears"
      ]
    },
    "outputRatio": {
      "text": "主轴 = 电枢 ÷ 12（同向）",
      "sourceIds": [
        "gears"
      ]
    },
    "axisMotor": {
      "text": "电枢轴",
      "sourceIds": [
        "motor"
      ]
    },
    "axisMiddle": {
      "text": "中间轴",
      "sourceIds": [
        "gears"
      ]
    },
    "axisSpindle": {
      "text": "主轴",
      "sourceIds": [
        "gears"
      ]
    },
    "axisChuck": {
      "text": "卡盘",
      "sourceIds": [
        "gears"
      ]
    },
    "key": {
      "text": "钥匙",
      "sourceIds": [
        "gears"
      ]
    },
    "ring": {
      "text": "齿圈",
      "sourceIds": [
        "gears"
      ]
    },
    "jaw": {
      "text": "三个卡爪",
      "sourceIds": [
        "gears"
      ]
    }
  },
  "values": {
    "tool": {
      "partTypes": 20,
      "majorTypes": 16,
      "materialTypes": 6,
      "makerTypes": 7,
      "longestChain": 3
    }
  },
  "parts": [
    {
      "id": "housing-left",
      "name": "左半外壳",
      "quantity": 1,
      "source": "plastic"
    },
    {
      "id": "housing-right",
      "name": "右半外壳",
      "quantity": 1,
      "source": "plastic"
    },
    {
      "id": "armature-core",
      "name": "电枢铁芯",
      "quantity": 1,
      "source": "laminations"
    },
    {
      "id": "armature-winding",
      "name": "电枢绕组",
      "quantity": 1,
      "source": "motor"
    },
    {
      "id": "commutator",
      "name": "换向器",
      "quantity": 1,
      "source": "motor"
    },
    {
      "id": "field-coil",
      "name": "定子磁场线圈",
      "quantity": 1,
      "source": "laminations"
    },
    {
      "id": "carbon-brush",
      "name": "碳刷",
      "quantity": 2,
      "source": "carbon"
    },
    {
      "id": "brush-holder",
      "name": "刷架",
      "quantity": 2,
      "source": "motor"
    },
    {
      "id": "cooling-fan",
      "name": "冷却风扇",
      "quantity": 1,
      "source": "plastic"
    },
    {
      "id": "trigger-switch",
      "name": "扳机调速开关",
      "quantity": 1,
      "source": "motor"
    },
    {
      "id": "gear-stage-one",
      "name": "一级减速齿轮",
      "quantity": 1,
      "source": "gears"
    },
    {
      "id": "gear-stage-two",
      "name": "二级减速齿轮",
      "quantity": 1,
      "source": "gears"
    },
    {
      "id": "spindle",
      "name": "主轴",
      "quantity": 1,
      "source": "gears"
    },
    {
      "id": "bearing",
      "name": "轴承",
      "quantity": 2,
      "source": "gears"
    },
    {
      "id": "chuck-body",
      "name": "卡盘体",
      "quantity": 1,
      "source": "gears"
    },
    {
      "id": "chuck-jaw",
      "name": "卡盘爪",
      "quantity": 3,
      "source": "gears"
    },
    {
      "id": "chuck-ring",
      "name": "卡盘齿圈",
      "quantity": 1,
      "source": "gears"
    },
    {
      "id": "chuck-key",
      "name": "卡盘钥匙",
      "quantity": 1,
      "source": "gears"
    },
    {
      "id": "power-cord",
      "name": "电源线和插头",
      "quantity": 1,
      "source": "motor"
    },
    {
      "id": "housing-screw",
      "name": "外壳螺丝",
      "quantity": 6,
      "source": "gears"
    }
  ]
};
