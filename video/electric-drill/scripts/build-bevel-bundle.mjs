// Bundle local three.js with the site's geometry. Three's unused scheduler is
// deliberately disabled so only hf-seek can drive the illustration; UUID and
// utility randomness are reproducibly seeded. Set ESBUILD_BIN to local esbuild.
import {spawnSync} from 'node:child_process';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
const executable=process.env.ESBUILD_BIN;if(!executable)throw Error('Set ESBUILD_BIN to a local esbuild executable');
const raw=join(tmpdir(),`atlas-bevel-build-${process.pid}.js`);
const child=spawnSync(executable,[resolve('scripts/three-views.mjs'),'--bundle','--format=iife','--minify',`--outfile=${raw}`],{stdio:'inherit'});
if(child.status!==0)throw Error('esbuild failed');
try{
 let code=await readFile(raw,'utf8');
 for(const [before,after] of [['Math.random','atlasSeededRandom'],['.requestAnimationFrame','.atlasFrameLoopDisabled'],['.cancelAnimationFrame','.atlasFrameLoopCancelDisabled']]){
  if(!code.includes(before))throw Error(`Unexpected Three.js build: missing ${before}`);code=code.replaceAll(before,after);
 }
 const head='// Seeded setup; seek events drive rendering; frame loops are disabled.\nvar atlasSeed=0x4a7c159e;function atlasSeededRandom(){atlasSeed=(1664525*atlasSeed+1013904223)>>>0;return atlasSeed/4294967296}\n';
 await writeFile('assets/bevel-view.bundle.js',head+code);
}finally{await unlink(raw)}
