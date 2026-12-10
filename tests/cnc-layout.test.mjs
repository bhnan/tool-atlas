import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {get,descendantParts,metrics} from '../dist/data/graph.js';

const html=readFileSync('dist/tools/cnc-mill/index.html','utf8');
const app=readFileSync('dist/cnc-app.js','utf8');
const model=readFileSync('dist/models/cnc-mill.js','utf8');

test('CNC overview and reference sections follow the reading hierarchy',()=>{
 const pos=id=>html.indexOf(`id="${id}"`);
 assert.ok(pos('tool-info')<pos('explore'));
 assert.ok(pos('explore')<pos('how-it-works'));
 assert.ok(pos('how-it-works')<pos('assembly-recipe'));
 assert.ok(pos('assembly-recipe')<pos('part-recipes-section'));
 assert.ok(pos('part-recipes-section')<pos('evidence'));
 assert.doesNotMatch(html,/id="overview-parts"|id="evolution-strip"/);
 assert.match(html,/id="recipes-toggle"[^>]*aria-expanded="false"/);
 assert.match(app,/const initialRecipes=6/);
 assert.match(app,/row\.hidden=!expanded&&i>=initialRecipes/);
 assert.equal(descendantParts('cnc-mill').length,metrics('cnc-mill').partTypes);
 assert.equal(get('tools','cnc-mill').detailData.steps.length,4);
});

test('CNC compact controls retain model features and provide an independent spindle',()=>{
 for(const id of ['focus-x','focus-y','focus-z','focus-spindle','explode','spindle-run','cutaway','tool-release','start','x-axis','y-axis','z-axis','part-list','part-detail']){
  assert.equal((html.match(new RegExp(`id="${id}"`,'g'))||[]).length,1,`${id} must exist once`);
 }
 assert.match(model,/function setSpindleRunning\(v\)/);
 assert.match(model,/请先停止主轴再松刀/);
 assert.match(model,/请先停止主轴再拆开/);
 assert.match(model,/else if\(spindleRunning\)\{phase\+=dt\*4\*BELT\.motorRadius\}/);
});
