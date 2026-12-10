const item=(text,...sourceIds)=>({text,sourceIds});
export const copy={
 brand:item('工具图谱 TOOL ATLAS','motor'),cover:item('有线电钻','motor'),note:item('齿数和转速为示意','gears'),
 chain:item('电机 → 齿轮箱 → 主轴 → 卡盘','motor','gears'),
 brush:item('碳刷压在换向器上，把电送进转动的电枢','motor'),
 gearslow:item('小齿轮带大齿轮，转得慢了，劲更大','gears'),ratio:item('两级加起来，卡盘比电机慢 12 倍（示意）','gears'),
 stage1:item('8 齿 → 32 齿','gears'),stage2:item('10 齿 → 30 齿','gears'),middleRatio:item('中间轴 = 电枢 ÷ 4（反向）','gears'),outputRatio:item('主轴 = 电枢 ÷ 12（同向）','gears'),
 axisMotor:item('电枢轴','motor'),axisMiddle:item('中间轴','gears'),axisSpindle:item('主轴','gears'),axisChuck:item('卡盘','gears'),
 key:item('钥匙','gears'),ring:item('齿圈','gears'),jaw:item('三个卡爪','gears')
};
