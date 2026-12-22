'use strict';
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => Array.from(root.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = $('#theme');
  const updateTheme = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  };
  updateTheme();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('binder', root.dataset.theme); } catch {}
    updateTheme();
    if (!reduce.matches) {
      theme.classList.remove('pulling');
      requestAnimationFrame(() => theme.classList.add('pulling'));
      setTimeout(() => theme.classList.remove('pulling'), 610);
    }
  });
  const menu = $('.site-menu');
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      $('summary', menu).focus();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
  // A scrollable, keyboard-operable deck. No hover-driven navigation.
  for (const deck of all('.deck')) {
    const cards = Array.from(deck.children);
    const [prev, next] = all('.controls button', deck.parentElement);
    const out = $('.controls output', deck.parentElement);
    if (!prev || !next || !out || !cards.length) continue;
    let index = 0, requested = null;
    const centered = deck.closest('#areas') !== null;
    const pos = card => {
      const d = deck.getBoundingClientRect(), c = card.getBoundingClientRect();
      return deck.scrollLeft + c.left - d.left - (centered ? (d.width - c.width) / 2 : 0);
    };
    function track() {
      index = cards.reduce((best, card, i) =>
        Math.abs(pos(card) - deck.scrollLeft) < Math.abs(pos(cards[best]) - deck.scrollLeft) ? i : best, 0);
      cards.forEach((card, i) => card.classList.toggle('current', i === index));
      out.textContent = (index + 1) + ' of ' + cards.length;
      prev.disabled = index === 0;
      next.disabled = index === cards.length - 1;
    }
    function go(i, immediate = false) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      requested = i;
      deck.scrollTo({ left: pos(cards[i]), behavior: immediate || reduce.matches ? 'instant' : 'smooth' });
      if (immediate || reduce.matches) track();
    }
    prev.addEventListener('click', () => go((requested ?? index) - 1));
    next.addEventListener('click', () => go((requested ?? index) + 1));
    deck.addEventListener('scroll', track, { passive: true });
    deck.addEventListener('scrollend', () => { requested = null; track(); });
    deck.addEventListener('pointerdown', () => { requested = null; }, { passive: true });
    deck.addEventListener('keydown', e => {
      const offset = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (offset !== undefined) { e.preventDefault(); go(index + offset); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : cards.length - 1); }
    });
    if (centered) cards.forEach((c, i) => c.addEventListener('click', () => go(i)));
    window.addEventListener('resize', () => go(index, true), { passive: true });
    track();
  }
  const issues = all('.issue');
  const articleLinks = all('[data-issue]');
  const articleDialog = $('#articleDialog');
  const noteDialog = $('#caseNote');
  const scenarios = all('.file article');
  let current = 0, selected = 0, noteIndex = 0;
  // Only known, fixed fragment IDs are accepted; no HTML interpretation.
  function hashFor(id) {
    if (!/^[a-z0-9-]+$/.test(id)) return;
    try { history.replaceState(null, '', location.pathname + '#' + id); } catch {}
  }
  function selectIssue(i, setHash = false) {
    if (!issues.length) return;
    current = ((i % issues.length) + issues.length) % issues.length;
    issues.forEach((item, j) => { item.hidden = j !== current; });
    articleLinks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === current)));
    $('#teaser').textContent = issues[current].dataset.teaser;
    $('.pocket').dataset.issue = String(current);
    if (setHash) hashFor(issues[current].id);
  }
  function selectCase(i, setHash = false) {
    if (!scenarios.length) return;
    selected = ((i % scenarios.length) + scenarios.length) % scenarios.length;
    scenarios.forEach((card, j) => card.hidden = j !== selected);
    $('#subject').textContent = scenarios[selected].dataset.cat;
    $('#count').textContent = (selected + 1) + ' of ' + scenarios.length;
    if (setHash) hashFor(scenarios[selected].id);
  }
  function openIssue() {
    const issue = issues[current];
    $('#article-title').textContent = $('strong', issue).textContent;
    $('p', articleDialog).textContent = issue.dataset.teaser + ' Full text and a verified publication URL are not currently provided here.';
    $('.share-status', articleDialog).textContent = '';
    if (typeof articleDialog.showModal === 'function') articleDialog.showModal();
  }
  articleLinks.forEach((b, i) => b.addEventListener('click', () => selectIssue(i, true)));
  issues.forEach(b => b.addEventListener('click', openIssue));
  $('#openIssue').addEventListener('click', openIssue);
  all('[data-step]').forEach(b => b.addEventListener('click', () => selectIssue(current + Number(b.dataset.step), true)));
  all('[data-case]').forEach(b => b.addEventListener('click', () => selectCase(selected + Number(b.dataset.case), true)));
  scenarios.forEach(card => {
    const options = all('.choices button', card), answer = $('.answer', card);
    answer.hidden = true;
    options.forEach((b, i) => b.addEventListener('click', () => {
      options.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const verdict = card.dataset.key === '0' ? 'I’d keep it.' : 'I’d revise it.';
      $('b', answer).textContent = card.dataset.key === 'null' ? 'Either choice can work.' :
        (String(i) === card.dataset.key ? 'We agree. ' : 'I see it differently. ') + verdict;
      answer.hidden = false;
    }));
  });
  const notes = all('.case-register article');
  function showNote(i) {
    noteIndex = ((i % notes.length) + notes.length) % notes.length;
    $('p', noteDialog).textContent = $('p', notes[noteIndex]).textContent;
    const source = $('a', notes[noteIndex]);
    const target = $('#note-source');
    const url = new URL(source.href);
    if (url.protocol === 'https:') { target.href = url.href; target.textContent = source.textContent; target.hidden = false; } else { target.removeAttribute('href'); target.hidden = true; }
    if (!noteDialog.open) noteDialog.showModal();
  }
  all('.scribble').forEach(b => b.addEventListener('click', () => showNote(Number(b.dataset.noteIndex))));
  $('.another', noteDialog).addEventListener('click', () => showNote(noteIndex + 1));
  for (const dialog of [articleDialog, noteDialog]) {
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    // Explicit close works under a strict form-action policy.
    $('form button', dialog).addEventListener('click', e => { e.preventDefault(); dialog.close(); });
  }
  for (const b of all('[data-share]')) b.addEventListener('click', async () => {
    const id = b.dataset.share === 'article' ? issues[current].id : b.closest('article').id;
    const status = $('.share-status', b.parentElement);
    hashFor(id);
    try {
      const shareURL = new URL(location.href);
      shareURL.search = '';
      shareURL.hash = id;
      await navigator.clipboard.writeText(shareURL.href);
      status.textContent = 'Link copied.';
    } catch {
      status.textContent = 'Copy the current page address to share this selection.';
    }
  });
  function syncHash(scroll = false) {
    const id = location.hash.slice(1);
    let i = issues.findIndex(x => x.id === id);
    if (i >= 0) { selectIssue(i); if (scroll) $('#writing').scrollIntoView(); return; }
    i = scenarios.findIndex(x => x.id === id);
    if (i >= 0) { selectCase(i); if (scroll) $('#mind').scrollIntoView(); }
  }
  selectIssue(0); selectCase(0);
  root.classList.add('enhanced');
  const writing = $('#writing');
  if ('IntersectionObserver' in window) {
    const lazyArt = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        writing.classList.add('art-ready');
        lazyArt.disconnect();
      }
    }, { rootMargin: '350px' });
    lazyArt.observe(writing);
  } else writing.classList.add('art-ready');
  syncHash(true);
  window.addEventListener('hashchange', () => syncHash(true));
  // No remote calls, analytics, cookies or input collection.
})();
