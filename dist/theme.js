/* Theme preference is independent of the atlas data and shared by all pages. */
(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'tool-atlas-theme';
  const stored = () => { try { const value = localStorage.getItem(key); return value === 'light' || value === 'dark' ? value : null; } catch { return null; } };
  function apply() {
    const mode = stored() || (media.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
    const button = document.querySelector('[data-theme-toggle]');
    if (button) { button.textContent = mode === 'dark' ? '[亮色_]' : '[暗色_]'; button.setAttribute('aria-label', mode === 'dark' ? '切换到亮色模式' : '切换到暗色模式'); }
    window.dispatchEvent(new CustomEvent('atlas-theme-change', {detail: {mode}}));
  }
  apply();
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-theme-toggle]')) return;
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, next); } catch { /* Session-only if storage is unavailable. */ }
    if (!stored()) { document.documentElement.dataset.theme = next; document.documentElement.style.colorScheme = next; window.dispatchEvent(new CustomEvent('atlas-theme-change', {detail: {mode: next}})); const b=document.querySelector('[data-theme-toggle]'); if(b){b.textContent=next==='dark'?'[亮色_]':'[暗色_]';b.setAttribute('aria-label',next==='dark'?'切换到亮色模式':'切换到暗色模式')} }
    else apply();
  });
  media.addEventListener('change', () => { if (!stored()) apply(); });
  window.addEventListener('storage', event => { if (event.key === key) apply(); });
})();
