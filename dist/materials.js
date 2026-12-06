import { tools } from './data/catalog.js';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const completed = tools.filter(tool => tool.status === '已完成' && tool.data);
const details = await Promise.all(completed.map(async tool => ({tool, data:(await import(`./data/${tool.data}.js`)).default})));
const all = new Map();
for (const {tool, data} of details) for (const material of data.materials) {
  if (!all.has(material.id)) all.set(material.id, {...material, uses:[]});
  all.get(material.id).uses.push(`${tool.name} · ${material.usedIn}`);
}
document.getElementById('materials').innerHTML = [...all.values()].map(m => `<article class="material-card"><img src="../${esc(m.img)}" alt="${esc(m.name)}照片"><div class="material-body"><h2>${esc(m.name)}</h2><p>${esc(m.desc)}</p><p class="usage">用于：${esc(m.uses.join('；'))}</p><p class="credit">图片：${esc(m.author)} · <a href="${esc(m.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(m.license)}</a> · <a href="${esc(m.imageUrl)}" target="_blank" rel="noopener noreferrer">原图</a><br>${esc(m.imageNote)}</p></div></article>`).join('');
