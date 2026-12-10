import {writeFile} from 'node:fs/promises';
import {copy} from '../story.mjs';
import {MILL,LEAD_MM,BELT} from '../../../dist/models/cnc-kinematics.js';
const gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(BELT.motorTeeth,BELT.spindleTeeth);
const payload={...copy,axisCaption:`丝杠转一圈，工作台走 ${LEAD_MM} mm（示意）`,beltCaption:`电机转 ${BELT.spindleTeeth/g} 圈，主轴转 ${BELT.motorTeeth/g} 圈（示意）`};
const values=Object.fromEntries(Object.entries(payload).map(([k,text])=>[k,{text}]));
await writeFile(new URL('../assets/data.generated.js',import.meta.url),`window.ATLAS_DATA=${JSON.stringify({copy:values,values:{}})};\n`);
console.log('Computed lead and belt ratio:',LEAD_MM,BELT.motorTeeth,BELT.spindleTeeth,'Z limits:',MILL.zMin,MILL.zMax);
