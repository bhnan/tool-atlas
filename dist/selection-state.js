// The graph already validates cycles, but a standalone traversal also guards them.
export function collectSelectionIds(id, childrenOf) {
  if (!id) return new Set();
  const result = new Set(), visiting = new Set();
  function visit(next) {
    if (visiting.has(next)) throw new Error(`Part cycle: ${next}`);
    if (result.has(next)) return;
    visiting.add(next); result.add(next);
    for (const child of childrenOf(next)) visit(child);
    visiting.delete(next);
  }
  visit(id); return result;
}
export function flashOpacity(elapsed, reducedMotion) {
  if (reducedMotion || elapsed < 0 || elapsed >= 400) return 1;
  return 1 - .48 * Math.sin(Math.PI * elapsed / 400);
}
