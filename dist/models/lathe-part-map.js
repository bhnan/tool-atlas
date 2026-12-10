// Working map for the local lathe prototype. A data category may contain
// several individually selectable physical instances; do not collapse the
// 20- and 60-tooth change wheels merely because they share one recipe.
export const LATHE_VISUAL_PARTS = Object.freeze({
  bed:'lathe-bed','bed-support':'lathe-bed-supports',guide:'lathe-ways',headstock:'lathe-headstock',
  'main-motor':'lathe-main-motor','motor-output':'lathe-main-motor',
  'motor-pulley':'lathe-v-pulleys','counter-pulley':'lathe-v-pulleys',
  'counter-shaft':'lathe-countershaft','v-belt':'lathe-v-belt',
  'head-driver':'lathe-head-gears','head-driven':'lathe-head-gears',
  spindle:'lathe-spindle','spindle-bearing':'lathe-spindle-bearing',
  'chuck-body':'lathe-chuck-body','chuck-face':'lathe-chuck-body',
  'chuck-jaw':'lathe-chuck-jaws','chuck-scroll-plate':'lathe-scroll-plate',
  'chuck-scroll-ridge':'lathe-scroll-plate','chuck-scroll-gear':'lathe-scroll-plate',
  'chuck-pinion':'lathe-chuck-pinions','key-crossbar':'lathe-chuck-key','key-shaft':'lathe-chuck-key',
  'transfer-gear':'lathe-transfer-gears','change-shaft':'lathe-change-shaft',
  'change-driver':'lathe-change-gears','change-driven':'lathe-change-gears',
  'feed-gearbox':'lathe-feed-gearbox','lead-core':'lathe-leadscrew',
  'lead-thread':'lathe-leadscrew','lead-rotation-mark':'lathe-leadscrew',
  'lead-shaft-extension':'lathe-leadscrew','feed-rod':'lathe-feed-rod','lead-bearing':'lathe-screw-supports',
  saddle:'lathe-saddle',apron:'lathe-apron','half-nut':'lathe-half-nuts','nut-lever':'lathe-halfnut-lever',
  'cross-slide':'lathe-cross-slide','compound-slide':'lathe-compound-slide',toolpost:'lathe-toolpost',
  tailstock:'lathe-tailstock-body','tail-quill':'lathe-tailstock-quill','tail-centre':'lathe-tailstock-centre',
  'tail-wheel':'lathe-tailstock-wheel','tail-wheel-spoke':'lathe-tailstock-wheel',
  'tail-wheel-handle':'lathe-tailstock-wheel-handle','tail-screw-core':'lathe-tailstock-screw',
  'tail-screw-thread':'lathe-tailstock-screw','operator-box':'lathe-operator-box','electrical-cabinet':'lathe-electrical-cabinet'
});
export const LATHE_VISUAL_PROPS = Object.freeze(['tool-prop','workpiece-prop','belt-marker','motor-mark','counter-mark','chuck-contact-marker']);
const individual = new Set(['guide','spindle-bearing','chuck-jaw','chuck-pinion','transfer-gear','lead-bearing','half-nut']);
const names = {'motor-pulley':'电机带轮','counter-pulley':'中间轴带轮','head-driver':'16 齿主轴箱输入齿轮','head-driven':'32 齿主轴箱输出齿轮','change-driver':'20 齿挂轮','change-driven':'60 齿挂轮'};
// Assign the same instance id to multi-mesh features of one physical part.
// Repeated components are numbered in scene-creation order.
export function classifyLatheVisuals(items) {
  const counts = new Map();
  return items.map(item=>{
    const visual=item.id,partId=LATHE_VISUAL_PARTS[visual];
    if (!partId) {
      if (LATHE_VISUAL_PROPS.includes(visual)) return {...item,partId:null,instanceId:null,label:null};
      throw new Error(`Unknown lathe visual: ${visual}`);
    }
    let instanceId=partId;
    let label=names[visual]||null;
    if(individual.has(visual)) {
      const n=(counts.get(visual)||0)+1;counts.set(visual,n);instanceId+=`:${n}`;if(visual==='transfer-gear')label=`1:1 齿轮 ${n}`;
    } else if(names[visual]) instanceId+=`:${visual}`;
    else if(visual==='bed-support') instanceId+=item.group==='motor-foot'?':1':':2';
    return {...item,partId,instanceId,label};
  });
}
