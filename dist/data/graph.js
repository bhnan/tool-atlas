import { tools as catalog, eras } from './catalog.js';
import hand from './hand-drill.js';
import electric from './electric-drill.js';
import electricParts from './electric-parts.js';
import makers from './makers.js';
import electricMakers from './electric-makers.js';
import parts from './parts.js';
import materials from './materials.js';
import electricMaterials from './electric-materials.js';
import cnc from './cnc-mill.js';
import cncParts from './cnc-parts.js';
import cncMaterials from './cnc-materials.js';
import cncMakers from './cnc-makers.js';
import lathe from './manual-lathe.js';
import latheParts from './manual-lathe-parts.js';
import latheMaterials from './lathe-materials.js';
import grinder from './surface-grinder.js';
import grinderParts from './surface-grinder-parts.js';
import grinderMaterials from './grinder-materials.js';
import furnace from './box-furnace.js';
import furnaceParts from './box-furnace-parts.js';
import furnaceMaterials from './furnace-materials.js';

import {materials as electronicMaterials,makers as electronicMakers} from './electronics.js';
import desktop,{parts as desktopParts} from './desktop.js';
import laptop,{parts as laptopParts} from './laptop.js';
import smartphone,{parts as smartphoneParts} from './smartphone.js';
const details = { 'smartphone':smartphone, 'laptop':laptop, 'desktop':desktop, 'hand-drill': hand, 'electric-drill': electric, 'cnc-mill': cnc, 'manual-lathe': lathe, 'surface-grinder': grinder, 'box-furnace': furnace };
const collections = {
  tools: catalog.map(tool => ({...tool, detailData: details[tool.id] || null})),
  parts: [...parts, ...electricParts, ...cncParts, ...latheParts, ...grinderParts, ...desktopParts,...laptopParts,...smartphoneParts,...furnaceParts],
  materials: [...materials, ...electricMaterials, ...cncMaterials, ...latheMaterials, ...grinderMaterials, ...furnaceMaterials,...electronicMaterials],
  makers: [...makers, ...electricMakers, ...cncMakers,...electronicMakers]
};
const safeId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function validateGraph(data) {
  const maps = {};
  for (const kind of ['tools','parts','materials','makers']) {
    if (!Array.isArray(data[kind])) throw new Error(`Missing collection: ${kind}`);
    maps[kind] = new Map();
    for (const item of data[kind]) {
      if (!safeId.test(item.id) || maps[kind].has(item.id)) throw new Error(`Invalid or duplicate ${kind} id: ${item.id}`);
      maps[kind].set(item.id,item);
    }
  }
  const requireId = (kind,id,context) => { if (!maps[kind].has(id)) throw new Error(`${context}: missing ${kind} id ${id}`); };
  const linkedMakers = new Map();
  for (const tool of data.tools) {
    if (!eras.includes(tool.era)) throw new Error(`${tool.id}: unknown era ${tool.era}`);
    if (!['已完成','下一个','计划中'].includes(tool.status)) throw new Error(`${tool.id}: unknown status`);
    if (tool.from) {
      requireId('tools',tool.from,tool.id);
      if (!['documented','inferred'].includes(tool.relationType)) throw new Error(`${tool.id}: missing relation type`);
      if (tool.relationType==='documented' && (!tool.relationSource?.url || !tool.relationSource?.label)) throw new Error(`${tool.id}: missing relation source`);
    }
    if (tool.status === '已完成' && !tool.detailData) throw new Error(`${tool.id}: completed tool has no details`);
    if (!tool.detailData) continue;
    if (tool.detailData.id !== tool.id) throw new Error(`${tool.id}: detail id mismatch`);
    if (tool.detailData.makerId !== undefined) {
      const makerId=tool.detailData.makerId; requireId('makers',makerId,tool.id);
      if (linkedMakers.has(makerId)) throw new Error(`${tool.id}: maker already linked by ${linkedMakers.get(makerId)}`);
      linkedMakers.set(makerId,tool.id);
    }
    if (!Array.isArray(tool.detailData.partIds) || !Array.isArray(tool.detailData.optionalMaterialIds)) throw new Error(`${tool.id}: missing reference arrays`);
    for (const id of tool.detailData.partIds) { requireId('parts',id,tool.id); const part=maps.parts.get(id); if (!tool.detailData.sources[part.source]) throw new Error(`${tool.id}: missing part source ${part.source}`); }
    for (const id of tool.detailData.optionalMaterialIds) requireId('materials',id,tool.id);
    for (const e of tool.detailData.evidence) if (!tool.detailData.sources[e.source]) throw new Error(`${tool.id}: missing evidence ${e.source}`);
  }
  for (const part of data.parts) {
    if (!Array.isArray(part.materialIds) || !Array.isArray(part.makerIds)) throw new Error(`${part.id}: missing references`);
    if (!part.materialIds.length || !Number.isInteger(part.quantity) || part.quantity<1) throw new Error(`${part.id}: invalid materials or quantity`);
    for (const id of part.materialIds) requireId('materials',id,part.id);
    for (const id of part.makerIds) requireId('makers',id,part.id);
    if (part.childPartIds !== undefined && !Array.isArray(part.childPartIds)) throw new Error(`${part.id}: invalid child references`);
    for (const id of part.childPartIds || []) requireId('parts',id,part.id);
  }
  const visiting = new Set(), done = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error(`Part cycle: ${id}`);
    if (done.has(id)) return;
    visiting.add(id);
    for (const child of maps.parts.get(id).childPartIds || []) visit(child);
    visiting.delete(id); done.add(id);
  }
  for (const part of data.parts) visit(part.id);
  for (const tool of data.tools) if (tool.detailData) {
    const seen=new Set();
    function checkSource(id) { if(seen.has(id)) return;seen.add(id);const part=maps.parts.get(id);if(!tool.detailData.sources[part.source])throw new Error(`${tool.id}: missing part source ${part.source}`);for(const child of part.childPartIds||[])checkSource(child); }
    tool.detailData.partIds.forEach(checkSource);
  }
  return maps;
}
const maps = validateGraph(collections);
export const graph = {...collections, eras};
export function get(kind,id) {
  const result = maps[kind]?.get(id);
  if (!result) throw new Error(`Missing ${kind} id ${id}`);
  return result;
}
export function descendantParts(toolId) {
  const tool=get('tools',toolId); if(!tool.detailData) throw new Error(`No details for ${toolId}`);
  const seen=new Set();
  function visit(id){if(seen.has(id))return;seen.add(id);for(const child of get('parts',id).childPartIds||[])visit(child)}
  tool.detailData.partIds.forEach(visit); return [...seen].map(id=>get('parts',id));
}
export function parentParts(id) {get('parts',id);return graph.parts.filter(p=>(p.childPartIds||[]).includes(id));}
export function partUsers(id) {get('parts',id);return graph.tools.filter(t=>t.detailData && descendantParts(t.id).some(p=>p.id===id));}
export function metrics(toolId) {
  const tool=get('tools',toolId), parts=descendantParts(toolId);
  const leaves=parts.filter(p=>!(p.childPartIds||[]).length);
  const materialIds=new Set(parts.flatMap(p=>p.materialIds));
  const makerIds=new Set(parts.flatMap(p=>p.makerIds));
  function depth(id){const p=get('parts',id);return Math.max(p.materialIds.length||p.makerIds.length?1:0,...(p.childPartIds||[]).map(child=>1+depth(child)))}
  return {partTypes:leaves.length, majorTypes:tool.detailData.partIds.length, materialTypes:materialIds.size, makerTypes:makerIds.size, longestChain:Math.max(...tool.detailData.partIds.map(id=>1+depth(id)))};
}
export function materialUsers(id) {
  get('materials',id);
  return {parts:graph.parts.filter(p=>p.materialIds.includes(id)),optionalTools:graph.tools.filter(t=>t.detailData?.optionalMaterialIds.includes(id))};
}
export function makerUsers(id) { get('makers',id); return graph.parts.filter(p=>p.makerIds.includes(id)); }
export function makerTool(id) { get('makers',id); return graph.tools.find(t=>t.detailData?.makerId===id)||null; }
export function path(kind,id,root='') {
  get(kind,id);
  return `${root}${kind}/${id}/`;
}
