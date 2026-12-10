import { graph } from './data/graph.js';
import { top, footer } from './ui.js';
const {eras,tools}=graph;
const root=document.body.dataset.root || '';
document.getElementById('site-header').innerHTML=top(root,'evolution');
document.getElementById('site-footer').innerHTML=footer();
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.getElementById('catalog-count').textContent = `${new Set(tools.map(t => t.lane)).size} 条功能泳道 · ${tools.length} 种工具`;
const erasEl = document.getElementById('eras');
erasEl.innerHTML = eras.map(era => `<div><span>${escapeHTML(era)}</span></div>`).join('');
const board = document.getElementById('board');
const edgeSVG = document.getElementById('edges');
const lanes = [...new Set(tools.map(t => t.lane))];
document.getElementById('lane-summary').textContent = lanes.join(' · ');
const laneHeight = 545;
board.style.height = `${lanes.length * laneHeight}px`;
edgeSVG.style.height = `${lanes.length * laneHeight}px`;
edgeSVG.setAttribute('viewBox', `0 0 1800 ${lanes.length * laneHeight}`);
lanes.forEach((lane, index) => {
  const row = document.createElement('div');
  row.className = 'lane-row'; row.style.top = `${index * laneHeight}px`; board.appendChild(row);
  const label = document.createElement('div');
  label.className = 'lane-heading'; label.style.top = `${index * laneHeight + 12}px`;
  label.innerHTML = `<span>功能泳道</span><b>${escapeHTML(lane)}</b>`; board.appendChild(label);
});
const positions = new Map();
for (const tool of tools) {
  const era = eras.indexOf(tool.era);
  if (era < 0) throw new Error(`Unknown era: ${tool.era}`);
  const lane = lanes.indexOf(tool.lane);
  const x = era * 300 + 40, y = lane * laneHeight + tool.slot * 160 + 48;
  positions.set(tool.id, { x, y });
  const card = document.createElement(tool.status === '已完成' ? 'a' : 'div');
  card.className = `tool-card ${tool.status === '已完成' ? 'available' : 'planned'}${tool.status === '下一个' ? ' next' : ''}`;
  card.id = tool.id;
  card.style.left = `${x}px`;
  card.style.top = `${y}px`;
  if (tool.status === '已完成') card.href = root + tool.detail;
  else card.setAttribute('aria-label', `${tool.name}，${tool.era}，制作中${tool.status === '下一个' ? '，下一个' : ''}`);
  card.innerHTML = `<div class="card-top"><svg class="tool-icon" aria-hidden="true"><use href="${escapeHTML(root)}icons/drills.svg#${escapeHTML(tool.icon)}"></use></svg><span class="state">${tool.status === '已完成' ? '可探索' : '制作中'}</span></div><b>${escapeHTML(tool.name)}</b><div class="card-bottom"><span>${escapeHTML(tool.era)}</span>${tool.status === '下一个' ? '<span class="next-label">下一个</span>' : ''}</div>`;
  board.appendChild(card);
}
for (const tool of tools) {
  if (!tool.from) continue;
  const from = positions.get(tool.from), to = positions.get(tool.id);
  if (!['documented','inferred'].includes(tool.relationType)) throw new Error(`Missing relation type: ${tool.id}`);
  if (tool.relationType === 'documented' && (!tool.relationSource?.url || !tool.relationSource?.label)) throw new Error(`Missing direct relation source: ${tool.id}`);
  if (!from) throw new Error(`Missing predecessor: ${tool.from}`);
  let d;
  if (tool.id === 'drill-press') {
    const sx = from.x + 220, sy = from.y + 70, ex = to.x + 220, ey = to.y + 70;
    d = `M ${sx} ${sy} C ${sx+38} ${sy}, ${ex+38} ${ey}, ${ex} ${ey}`;
  } else if (to.x === from.x) {
    d = `M ${from.x+110} ${from.y+140} L ${to.x+110} ${to.y}`;
  } else {
    const sx = from.x+220, sy = from.y+70, ex = to.x, ey = to.y+70, half = (ex-sx)/2;
    d = `M ${sx} ${sy} C ${sx+half} ${sy}, ${ex-half} ${ey}, ${ex} ${ey}`;
  }
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d); path.setAttribute('class', `edge ${tool.relationType}`); path.setAttribute('data-from', tool.from); path.setAttribute('data-to', tool.id); path.setAttribute('marker-end', 'url(#arrow)'); edgeSVG.appendChild(path);
}
document.getElementById('sources').innerHTML = tools.map(t => `<li><strong>${escapeHTML(t.name)}</strong>：${escapeHTML(t.note)}。 <a href="${escapeHTML(t.source)}" target="_blank" rel="noopener noreferrer">${escapeHTML(t.sourceLabel)}</a>${t.relationType === 'documented' ? `；连线依据：<a href="${escapeHTML(t.relationSource.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(t.relationSource.label)}</a>` : t.from ? '；连线为推测关系，非已证实的直接继承' : ''}</li>`).join('');
// Fragment navigation from a tool page scrolls the relevant non-link card into view.
function revealHash() { if (!location.hash) return; const card = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (card?.classList.contains('tool-card')) card.scrollIntoView({block:'nearest',inline:'center'}); }
window.addEventListener('hashchange', revealHash);
revealHash();
// Keep each lane name visible while the timeline scrolls horizontally.
const laneScroller=document.getElementById('map-scroll');
function syncLaneHeadings(){for(const heading of board.querySelectorAll('.lane-heading'))heading.style.transform=`translateX(${laneScroller.scrollLeft}px)`}
laneScroller.addEventListener('scroll',syncLaneHeadings,{passive:true});syncLaneHeadings();
