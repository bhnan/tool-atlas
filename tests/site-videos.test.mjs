import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';

test('reviewed tool introductions are local, responsive native videos and CNC has no empty video block',()=>{
 for(const [id,duration] of [['hand-drill',17],['electric-drill',43]]){
  const html=readFileSync(`dist/tools/${id}/index.html`,'utf8');
  const m=html.match(/<video\b([^>]*)>([\s\S]*?)<\/video>/i);assert.ok(m,`${id}: video missing`);
  const attrs=m[1];assert.match(attrs,/\bcontrols\b/);assert.match(attrs,/\bplaysinline\b/);assert.match(attrs,/preload="metadata"/);assert.doesNotMatch(attrs,/\bautoplay\b/);
  assert.ok(attrs.includes(`poster="../../videos/${id}.jpg"`));assert.ok(m[2].includes(`src="../../videos/${id}.mp4"`));
  assert.ok(html.indexOf('class="intro-video"')<html.indexOf('id="explore"'));assert.ok(html.includes(`${duration} 秒 · 无声`));
  const video=readFileSync(`dist/videos/${id}.mp4`);assert.ok(video.length<8_000_000);assert.ok(video.indexOf(Buffer.from('moov'))<video.indexOf(Buffer.from('mdat')),'faststart');assert.ok(statSync(`dist/videos/${id}.jpg`).size>0);
 }
 assert.doesNotMatch(readFileSync('dist/tools/cnc-mill/index.html','utf8'),/<video\b|class="intro-video"/i);
});
