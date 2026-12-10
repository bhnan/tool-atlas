import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {graph} from '../dist/data/graph.js';
import {electricPartIcons} from '../dist/part-icons.js';

const root='dist';
function symbols(file){
 const svg=readFileSync(join(root,'icons',file),'utf8'),out=new Set();
 const open=[...svg.matchAll(/<symbol\b([^>]*)>/g)];
 assert.equal(open.length,[...svg.matchAll(/<\/symbol\s*>/g)].length,`${file}: unbalanced symbol elements`);
 for(const m of open){const id=m[1].match(/\bid\s*=\s*["']([^"']+)["']/)?.[1];assert.ok(id,`${file}: symbol without id`);assert.ok(!out.has(id),`${file}: duplicate symbol ${id}`);out.add(id)}
 return out;
}
const sprites={drills:symbols('drills.svg'),encyclopedia:symbols('encyclopedia.svg')};
function assertIcon(sprite,id,where){assert.ok(typeof id==='string'&&id.length,`${where}: missing icon id`);assert.ok(sprites[sprite]?.has(id),`${where}: ${sprite}.svg has no symbol #${id}`)}
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const f=join(dir,e.name);return e.isDirectory()?files(f):/\.(?:js|html)$/.test(e.name)?[f]:[]})}

test('every data-driven icon resolves in the sprite used by its renderer',()=>{
 for(const t of graph.tools)assertIcon('drills',t.icon,`tools/${t.id}`);
 for(const kind of ['parts','makers'])for(const x of graph[kind])assertIcon('encyclopedia',x.icon||({parts:'part',makers:'maker'}[kind]),`${kind}/${x.id}`);
 for(const [id,icon] of Object.entries(electricPartIcons))assertIcon('encyclopedia',icon,`electric overview/${id}`);
 const home=readFileSync(join(root,'home.js'),'utf8');for(const m of home.matchAll(/\bicon\s*:\s*['"]([\w-]+)['"]/g))assertIcon('encyclopedia',m[1],'home category');
 for(const id of ['part','maker'])assertIcon('encyclopedia',id,'entity fallback');
});

test('literal page sprite references and icon helper arguments point to symbols in the specified sprite',()=>{
 let references=0;
 for(const file of files(root)){
  const source=readFileSync(file,'utf8');
  for(const m of source.matchAll(/icons\/(drills|encyclopedia)\.svg#([\w-]+)/g)){assertIcon(m[1],m[2],file);references++}
  for(const m of source.matchAll(/\bicon\(\s*['"]([\w-]+)['"]/g)){assertIcon('encyclopedia',m[1],file);references++}
 }
 assert.ok(references>=7,`only ${references} literal references checked`);
});

test('sprite checks reject missing ids and ids found only in a different file',()=>{
 assert.throws(()=>assertIcon('drills','shaft','wrong sprite'),/drills\.svg has no symbol #shaft/);
 assert.throws(()=>assertIcon('encyclopedia','hand','wrong sprite'),/encyclopedia\.svg has no symbol #hand/);
 assert.throws(()=>assertIcon('drills','missing-icon','missing'),/no symbol #missing-icon/);
});
