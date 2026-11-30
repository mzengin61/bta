/* © Bordo Tasarım Ambalaj - btambalaj.com | btambalajcom-7f3a */
/* Header yüksekliği → CSS değişkeni */
(function(){
  const header = document.querySelector('.core-header');
  if (!header) return;
  function syncHeader(){
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (height > 0) document.documentElement.style.setProperty('--bta-header-offset', height + 'px');
  }
  syncHeader();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeader).observe(header);
  window.addEventListener('resize', syncHeader, {passive:true});
  window.addEventListener('load', syncHeader, {once:true});
})();
