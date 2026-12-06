import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('dist/theme.js','utf8');
function setup({systemDark=false,preference=null}={}){
 let value=preference;const handlers={},mediaHandlers={},windowHandlers={},events=[];
 const button={textContent:'',setAttribute(key,v){this[key]=v}};
 const media={matches:systemDark,addEventListener(name,fn){mediaHandlers[name]=fn}};
 const document={documentElement:{dataset:{},style:{}},querySelector:()=>button,addEventListener(name,fn){handlers[name]=fn}};
 const localStorage={getItem:()=>value,setItem:(key,v)=>{value=v}};
 const window={matchMedia:()=>media,addEventListener(name,fn){windowHandlers[name]=fn},dispatchEvent(e){events.push(e)}};
 class CustomEvent{constructor(type,detail){this.type=type;this.detail=detail.detail}}
 vm.runInNewContext(source,{window,document,localStorage,CustomEvent});
 return {document,button,handlers,media,mediaHandlers,windowHandlers,events,read:()=>value};
}
test('theme follows system until a user choice is saved',()=>{
 const t=setup({systemDark:true});assert.equal(t.document.documentElement.dataset.theme,'dark');assert.equal(t.read(),null);
 t.media.matches=false;t.mediaHandlers.change();assert.equal(t.document.documentElement.dataset.theme,'light');
 t.handlers.click({target:{closest:()=>true}});assert.equal(t.document.documentElement.dataset.theme,'dark');assert.equal(t.read(),'dark');
 t.media.matches=false;t.mediaHandlers.change();assert.equal(t.document.documentElement.dataset.theme,'dark');
 assert.equal(t.button.textContent,'[亮色_]');assert(t.events.some(e=>e.type==='atlas-theme-change'));
});
test('stored choice overrides system on a later page',()=>{
 const t=setup({systemDark:true,preference:'light'});assert.equal(t.document.documentElement.dataset.theme,'light');
 assert.equal(t.document.documentElement.style.colorScheme,'light');
});
