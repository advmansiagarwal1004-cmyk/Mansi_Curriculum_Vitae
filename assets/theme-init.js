'use strict';
(() => {
  const root = document.documentElement;
  root.classList.add('js-enabled');
  let theme;
  try { theme = localStorage.getItem('binder'); } catch {}
  root.dataset.theme = theme === 'dark' || theme === 'light' ? theme : 'light';
})();
