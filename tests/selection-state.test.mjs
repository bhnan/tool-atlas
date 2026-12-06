import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {collectSelectionIds,flashOpacity} from '../dist/selection-state.js';
import {graph,get} from '../dist/data/graph.js';
import {electricPartIcons} from '../dist/part-icons.js';
test('parent selection expands children; selecting a child remains local',()=>{
 const children=id=>get('parts',id).childPartIds||[];
 assert.deepEqual([...collectSelectionIds('armature',children)],['armature','armature-core','armature-winding','commutator']);
 assert.deepEqual([...collectSelectionIds('chuck',children)],['chuck','chuck-body','chuck-jaw','chuck-ring']);
 assert.deepEqual([...collectSelectionIds('chuck-jaw',children)],['chuck-jaw']);assert.equal(collectSelectionIds(null,children).size,0);
 assert.throws(()=>collectSelectionIds('a',id=>id==='a'?['b']:['a']),/cycle/);
});
test('selection flashes once and reduced motion disables the flash',()=>{
 assert.equal(flashOpacity(0,false),1);assert(flashOpacity(200,false)<1);assert.equal(flashOpacity(400,false),1);assert.equal(flashOpacity(200,true),1);
});
test('every electric main part has its category icon',()=>{
 const names=graph.tools.find(t=>t.id==='electric-drill').detailData.partIds;
 const svg=readFileSync('dist/icons/encyclopedia.svg','utf8');
 for(const id of names){assert(electricPartIcons[id],id);assert(svg.includes(`id="${electricPartIcons[id]}"`),id)}
 assert.equal(new Set(names.map(id=>electricPartIcons[id])).size,7);
});
