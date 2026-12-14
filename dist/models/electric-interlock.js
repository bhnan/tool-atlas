// Educational interlock: one source of truth for spindle and chuck-key states.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export const initialElectricState=()=>({phase:'run',speed:0,inputAngle:0,keyInsertion:0,elapsed:0,alignFrom:0,alignTo:0});
export function electricSetSpeed(s,value){if(s.phase!=='run')throw Error('请先拔出钥匙再启动电钻');if(!Number.isFinite(value))throw TypeError('invalid speed');return {...s,speed:clamp(value,0,1)}}
export function electricToggleKey(s){
 if(s.phase==='run'){if(s.speed>0)throw Error('请先松开开关，让卡盘停止');const period=24*Math.PI,target=Math.round(s.inputAngle/period)*period;return {...s,phase:'aligning',elapsed:0,alignFrom:s.inputAngle,alignTo:target}}
 if(s.phase==='clamp')return {...s,phase:'removing',elapsed:0};
 throw Error('钥匙正在移动，请稍候');
}
export function electricAdvance(s,dt){
 if(!Number.isFinite(dt)||dt<0)throw TypeError('invalid dt');let n={...s};
 if(n.phase==='run')n.inputAngle+=dt*n.speed*12;
 else if(n.phase==='aligning'){n.elapsed=Math.min(.4,n.elapsed+dt);n.inputAngle=n.alignFrom+(n.alignTo-n.alignFrom)*ease(n.elapsed/.4);if(n.elapsed>=.4){n.inputAngle=n.alignTo;n.phase='inserting';n.elapsed=0}}
 else if(n.phase==='inserting'){n.elapsed=Math.min(.6,n.elapsed+dt);n.keyInsertion=ease(n.elapsed/.6);if(n.elapsed>=.6){n.keyInsertion=1;n.phase='clamp';n.elapsed=0}}
 else if(n.phase==='removing'){n.elapsed=Math.min(.6,n.elapsed+dt);n.keyInsertion=1-ease(n.elapsed/.6);if(n.elapsed>=.6){n.keyInsertion=0;n.phase='run';n.elapsed=0}}
 return n;
}
export function electricSetGrip(s,value){if(s.phase!=='clamp'||s.keyInsertion<.999)throw Error('请先停止主轴，并将钥匙插入卡盘');if(!Number.isFinite(value))throw TypeError('invalid grip');return clamp(value,0,1)}
export function hasAncestor(node,ancestor){for(let p=node?.parent;p;p=p.parent)if(p===ancestor)return true;return false}
