'use strict';
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => Array.from(root.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = $('#theme');
  theme.checked = root.dataset.theme === 'dark';
  const updateTheme = () => {
    root.dataset.theme = theme.checked ? 'dark' : 'light';
    theme.title = theme.checked ? 'Switch to light mode' : 'Switch to dark mode';
  };
  updateTheme();
  theme.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) theme.click(); }
  });
  theme.addEventListener('change', () => {
    updateTheme();
    try { localStorage.setItem('binder', root.dataset.theme); } catch {}
    if (!reduce.matches) {
      theme.parentElement.classList.remove('pulling');
      requestAnimationFrame(() => theme.parentElement.classList.add('pulling'));
      setTimeout(() => theme.parentElement.classList.remove('pulling'), 610);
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

document.querySelectorAll('details article[id]').forEach(item=>{
 function reveal(){if(location.hash==='#'+item.id){item.closest('details').open=true;item.scrollIntoView()}}
 window.addEventListener('hashchange',reveal);reveal()
})

;(() => {
  const button = document.querySelector('#theme');
  const cord = button.parentElement.querySelector('.swing');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let angle = 0, velocity = 0, frame = 0, last = 0, previousX;
  function stop() {
    cancelAnimationFrame(frame);
    frame = angle = velocity = last = 0;
    cord.style.transform = '';
  }
  function tick(now) {
    const dt = Math.max(0, Math.min(.04, (now-last)/1000));
    last = now;
    // Gravity restores the hanging cord. Damping dissipates each nudge.
    velocity -= (145*Math.sin(angle) + 5.6*velocity)*dt;
    angle += velocity*dt;
    if (Math.abs(angle) > .178) {
      angle = Math.sign(angle)*.178;
      velocity *= -.18;
    }
    if (Math.abs(angle)<.0008 && Math.abs(velocity)<.011) return stop();
    cord.style.transform = 'rotate('+angle+'rad)';
    frame = requestAnimationFrame(tick);
  }
  function nudge(force) {
    velocity = Math.max(-2.5, Math.min(2.5,velocity+force));
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  window.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType !== 'mouse' || e.buttons) return;
    const dx = e.clientX - (previousX ?? e.clientX);
    previousX = e.clientX;
    if (e.clientY > 145) return;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width/2;
    const distance = Math.hypot(x, Math.max(0,e.clientY-rect.bottom));
    if (distance < 58 && dx) nudge(-Math.sign(dx)*Math.min(25,Math.abs(dx))*.047*(1-distance/58));
  }, {passive:true});
  button.addEventListener('pointerenter', e => {
    if (!reduced.matches && e.pointerType==='mouse') nudge(e.clientX<button.getBoundingClientRect().left+button.offsetWidth/2 ? -.85 : .85);
  });
  button.addEventListener('click', () => {
    if (!reduced.matches) nudge(angle>0 ? -1.25 : 1.25);
  });
  reduced.addEventListener('change',stop);
  document.addEventListener('visibilitychange',stop);
})();

;(() => {
 const fields = [...document.querySelectorAll('.field')];
 const figure = document.querySelector('.hero figure');
 const caption = document.getElementById('folio-caption');
 const original = [...caption.childNodes];
 const examples = ['I checked licences for a draft prospectus.', 'I supported joint venture negotiations.', 'I helped draft pleadings in bank recovery matters.'];
 let chosen = -1, active = -1;
 function render(i) {
  fields.forEach((el,n)=>{
   el.classList.toggle('on',n===i);
   el.setAttribute('aria-pressed',String(n===chosen));
  });
  if(i===active)return;
  active=i;
  if(i<0){delete figure.dataset.view;caption.replaceChildren(...original);return}
  figure.dataset.view=String(i);
  const note=document.createElement('span');
  note.className='evidence';
  const mark=document.createElement('span');
  mark.className='mark';mark.textContent='↳';mark.setAttribute('aria-hidden','true');
  note.append(mark,examples[i]);caption.replaceChildren(note);
 }
 fields.forEach((el,i)=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')render(i)});
  el.addEventListener('pointerleave',()=>render(chosen));
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))render(i)});
  el.addEventListener('blur',()=>render(chosen));
  el.addEventListener('click',()=>{chosen=chosen===i?-1:i;render(chosen)});
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){chosen=-1;render(-1)}});
})();
