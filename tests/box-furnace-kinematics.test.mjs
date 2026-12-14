import test from 'node:test';import assert from 'node:assert/strict';
import {FURNACE as f,furnaceDemoState,furnaceHeater,furnaceChain} from '../dist/models/box-furnace-kinematics.js';
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
test('door interlock disables the heaters at every open position and through the complete demonstration',()=>{
 assert.equal(furnaceHeater(true,0),true);for(let i=1;i<=100;i++)assert.equal(furnaceHeater(true,i/100),false);assert.equal(furnaceHeater(false,0),false);
 for(let t=0;t<=f.end;t+=.003){const s=furnaceDemoState(t);if(s.door>.000001)assert.equal(s.heater,false);if(s.heater){near(s.door,0);assert.ok(s.phase==='heat'||s.phase==='hold')}}
});
test('heating rises to a labelled setpoint, holds, then is off before the hot door opens',()=>{
 near(furnaceDemoState(f.heatStart).temperature,f.ambient);near(furnaceDemoState(f.holdStart).temperature,f.setpoint);
 assert.equal(furnaceDemoState(f.holdStart+.2).heater,true);assert.equal(furnaceDemoState(f.extractOpen).heater,false);
 assert.ok(furnaceDemoState(f.extractOpen+.2).door>0);
});
test('workpiece enters and exits only while the raised door clears it',()=>{
 for(let t=0;t<=f.end;t+=.005){const s=furnaceDemoState(t),w=s.work;if(Math.abs(w.x)<1.0&&w.z>.9&&w.z<1.1){assert.ok(f.doorBottomClosed+s.door*f.doorTravel>w.y+f.workHalfHeight)}}
 const end=furnaceDemoState(f.end);near(end.work.x,f.tankX);near(end.work.z,f.tankZ);assert.ok(end.work.y>=f.tankBottom&&end.work.y<f.tankTop);assert.equal(end.bubbles,false);
});
test('the hoist load and free sides travel equally in opposite directions',()=>{const a=furnaceChain(0);for(let i=0;i<=100;i++){const s=furnaceChain(i/100);near(s.loadEnd-a.loadEnd,-(s.freeEnd-a.freeEnd));near(s.wheelAngle*.16,s.doorOffset);assert.ok(s.freeEnd>=0)} });
test('sequence has no discontinuities at phase boundaries',()=>{for(const t of [f.loadStart,f.closeStart,f.heatStart,f.holdStart,f.extractOpen,f.withdrawStart,f.transferStart,f.quenchStart,f.finalClose]){const a=furnaceDemoState(t-1e-8),b=furnaceDemoState(t);for(const k of ['x','y','z'])near(a.work[k],b.work[k],1e-6);near(a.door,b.door,1e-6);near(a.temperature,b.temperature,1e-4)}});

test('after quenching the door closes without restarting heat',()=>{const s=furnaceDemoState(f.end);near(s.door,0);assert.equal(s.heater,false);assert.equal(s.bubbles,false);assert.equal(furnaceDemoState(f.finalClose+.2).heater,false)});
