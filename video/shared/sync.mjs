import {access,cp,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const project=process.argv[2];
if(!project)throw new Error('Usage: node video/shared/sync.mjs <project-directory>');
try { await access(resolve(here,'assets/vendor/gsap.min.js')); } catch { throw new Error('Missing GSAP 3.15.0: see README.md for the npm install and copy step'); }
const out=resolve(project,'assets');await mkdir(out,{recursive:true});
for(const f of ['fonts','vendor','common.js','styles.css'])await cp(resolve(here,'assets',f),resolve(out,f),{recursive:true,force:true});
console.log('Synchronized shared template assets into',project);
