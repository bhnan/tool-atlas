import {writeFile} from 'node:fs/promises';
import {metrics} from '../../../dist/data/graph.js';
import hand from '../../../dist/data/hand-drill.js';
import {copy} from '../story.mjs';
for (const [id,item] of Object.entries(copy)) {
 if(!item.sourceIds?.length || item.sourceIds.some(source=>!hand.sources[source])) throw new Error(`Missing hand-drill source id for ${id}`);
}
const values={hand:metrics('hand-drill')};
const json=JSON.stringify({copy,values},null,2).replace(/</g,'\\u003c');
await writeFile(new URL('../assets/data.generated.js',import.meta.url),`// Generated from story.mjs and the atlas graph. Do not edit.\nwindow.ATLAS_DATA = ${json};\n`);
console.log(`Updated copy and computed hand-drill count: ${values.hand.partTypes}`);
