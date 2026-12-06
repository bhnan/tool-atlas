// Data/schema failures should be visible instead of leaving an apparently empty page.
function showPageError(message) {
  const banner=document.getElementById('app-error');
  if(!banner)return;
  banner.hidden=false;
  banner.textContent=`页面数据加载失败：${message || '未知错误'}。请联系维护者检查数据引用。`;
}
window.addEventListener('error',event=>{if(event.error)showPageError(event.error.message)});
window.addEventListener('unhandledrejection',event=>showPageError(event.reason?.message || String(event.reason)));
