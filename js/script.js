/* ==========================================================
   Portfolio Fatou – comportement (JavaScript vanilla)
   1.  Thème clair / sombre, menu mobile, progression, lien actif, apparitions
   2.  Onglets (parcours, veille)
   3.  Compétences C1 à C6 : pastilles, filtre, panneau, matrice (depuis les fiches)
   4.  Fiches projets une par une (#fiche-rXX), clavier, transitions
   5.  Détails : inclinaison des cartes, copie de l'e-mail, agrandissement, frise du parcours
   6.  Démonstration du jumeau numérique (veille)
   ========================================================== */
(() => {
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  /* ---------- Petit message de confirmation ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = msg => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

  /* ================= 1. Thème, menu, défilement ================= */
  const themeBtn = $('#theme');
  const themeLabel = $('#theme-label');
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-pressed', dark);
    themeLabel.textContent = dark ? 'Clair' : 'Sombre';
  };
  syncTheme();
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    syncTheme();
    try { localStorage.setItem('fatou-theme', next); } catch (e) {}
    toast(next === 'dark' ? 'Thème sombre' : 'Thème clair');
  });

  const burger = $('#burger');
  const nav = $('#nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? 'Fermer' : 'Menu';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const links = $$('a', nav);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => {
        if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  const bar = $('#progress');
  const onScroll = () => {
    const max = root.scrollHeight - root.clientHeight;
    bar.style.width = (max > 0 ? (root.scrollTop / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const reveal = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$('.rv').forEach(el => reveal.observe(el));

  /* ================= 2. Onglets ================= */
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('[role="tab"]', box);
    const select = tab => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', e => {
        let n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); select(n); n.focus(); }
      });
    });
    select(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });

  /* ================= 3. Compétences C1 à C6 ================= */
  // Tout vient du HTML : data-skills sur chaque fiche (et sur la veille),
  // et la liste « Compétences mobilisées » (li[data-c]) de chaque fiche.
  const viewer = $('#viewer');
  const fiches = $$('.fiche', viewer);
  const cards = $$('.card[data-fiche]');
  const skillsOf = el => (el.dataset.skills || '').split(/\s+/).filter(Boolean);
  const COMPS = $$('.comp-btn').map(b => ({ c: b.dataset.skill, label: b.dataset.label }));
  const sources = [
    ...fiches.map(f => ({ id: f.id, short: f.dataset.num, title: f.dataset.title, el: f, skills: skillsOf(f) })),
    ...$$('[data-source]').map(e => ({ id: e.id, short: e.dataset.source, title: e.dataset.title, el: e, skills: skillsOf(e) }))
  ];
  const hitsFor = code => sources.filter(s => s.skills.includes(code));
  const stFiches = $('#st-fiches');
  if (stFiches) stFiches.textContent = fiches.length;

  // Pastilles C1…C6 sur les cartes des projets
  fiches.forEach(f => {
    const box = $(`.card[data-fiche="${f.id}"] .c-skills`);
    if (box) skillsOf(f).forEach(c => box.append(make('span', '', c)));
  });

  // Couverture globale
  const covered = COMPS.filter(k => hitsFor(k.c).length).length;
  $('#st-comp').textContent = covered;
  $('#cov-bar').style.width = (covered / COMPS.length) * 100 + '%';
  $('#cov-txt').textContent = `${covered} compétence${covered > 1 ? 's' : ''} sur ${COMPS.length} justifiée${covered > 1 ? 's' : ''} par au moins un projet`;

  // Matrice compétences x projets
  const matrix = $('#matrix');
  const thead = make('thead');
  const hr = make('tr');
  hr.append(make('th'));
  sources.forEach(s => {
    const th = make('th');
    th.scope = 'col';
    const a = make('a', '', s.short);
    a.href = '#' + s.id;
    a.title = s.title;
    th.append(a);
    hr.append(th);
  });
  thead.append(hr);
  const tbody = make('tbody');
  COMPS.forEach(k => {
    const tr = make('tr');
    const th = make('th');
    th.scope = 'row';
    const b = make('button', '', k.c);
    b.type = 'button';
    b.dataset.skill = k.c;
    b.title = k.label;
    th.append(b);
    tr.append(th);
    sources.forEach(s => {
      const td = make('td');
      if (s.skills.includes(k.c)) {
        const a = make('a', 'dot', '●');
        a.href = '#' + s.id;
        a.setAttribute('aria-label', `${k.c} mobilisée dans ${s.short}`);
        td.append(a);
      } else {
        const sp = make('span', 'dot', '·');
        sp.setAttribute('aria-label', `${k.c} non associée à ${s.short}`);
        td.append(sp);
      }
      tr.append(td);
    });
    tbody.append(tr);
  });
  matrix.append(thead, tbody);
  matrix.addEventListener('mouseover', e => {
    const cell = e.target.closest('td, th');
    $$('.col-hl', matrix).forEach(c => c.classList.remove('col-hl'));
    $$('tr.hl', matrix).forEach(r => r.classList.remove('hl'));
    if (!cell) return;
    const tr = cell.parentElement;
    if (tr.parentElement === tbody) tr.classList.add('hl');
    const idx = [...tr.children].indexOf(cell);
    if (idx > 0) $$('tr', matrix).forEach(r => r.children[idx].classList.add('col-hl'));
  });
  matrix.addEventListener('mouseleave', () => {
    $$('.col-hl', matrix).forEach(c => c.classList.remove('col-hl'));
    $$('tr.hl', matrix).forEach(r => r.classList.remove('hl'));
  });

  // Filtre des projets + panneau de la compétence choisie
  const note = $('#filter-note');
  const pTitle = $('#cp-title');
  const pHint = $('#cp-hint');
  const pLinks = $('#cp-links');

  function setSkill(code) {
    $$('button[data-skill]').forEach(b => {
      const on = b.dataset.skill === code;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    const hits = code === 'all' ? [] : hitsFor(code);
    cards.forEach(card => {
      const match = hits.some(s => s.id === card.dataset.fiche);
      card.classList.toggle('match', code !== 'all' && match);
      card.classList.toggle('dim', code !== 'all' && !match);
    });
    const comp = COMPS.find(k => k.c === code);
    if (code === 'all' || !comp) {
      note.textContent = '';
      pTitle.textContent = 'Choisis une compétence';
      pHint.hidden = false;
      pLinks.replaceChildren();
      return;
    }
    const nbProj = hits.filter(s => s.id.startsWith('fiche-')).length;
    note.textContent = nbProj
      ? `${code} · ${comp.label} : ${nbProj} projet${nbProj > 1 ? 's' : ''}`
      : `${code} · ${comp.label} : aucun projet, voir le détail ci-contre`;
    pTitle.textContent = `${code} — ${comp.label}`;
    pHint.hidden = true;
    pLinks.replaceChildren(...(hits.length
      ? hits.map(s => {
          const li = make('li');
          const a = make('a', '', `${s.short} — ${s.title}`);
          a.href = '#' + s.id;
          li.append(a);
          const src = $(`li[data-c="${code}"] p`, s.el);       // ce que j'ai fait, repris de la fiche
          if (src) { const p = make('p'); p.innerHTML = src.innerHTML; li.append(p); }
          return li;
        })
      : [make('li', 'none', 'Aucun projet associé pour l’instant')]));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-skill]');
    if (b) setSkill(b.classList.contains('on') && b.dataset.skill !== 'all' ? 'all' : b.dataset.skill);
  });
  setSkill('all');

  /* ================= 4. Fiches une par une ================= */
  const ids = fiches.map(f => f.id);
  const count = $('#v-count');
  const prev = $('#v-prev');
  const next = $('#v-next');
  const pageTitle = document.title;
  let opener = null;

  function openFiche(i) {
    if (!viewer.classList.contains('open')) opener = document.activeElement;
    viewer.classList.add('open');
    root.classList.add('lock');
    fiches.forEach((f, k) => { f.hidden = k !== i; });
    const f = fiches[i];
    f.classList.remove('enter');
    void f.offsetWidth;
    f.classList.add('enter');
    count.textContent = `${f.dataset.num} / R0${fiches.length}`;
    prev.hash = ids[(i - 1 + ids.length) % ids.length];
    next.hash = ids[(i + 1) % ids.length];
    viewer.scrollTop = 0;
    $('h2', f).focus({ preventScroll: true });
    document.title = `${f.dataset.num} – ${f.dataset.title}`;
  }
  function closeFiche() {
    if (!viewer.classList.contains('open')) return;
    viewer.classList.remove('open');
    root.classList.remove('lock');
    document.title = pageTitle;
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  function route() {
    const i = ids.indexOf(location.hash.slice(1));
    if (i >= 0) openFiche(i); else closeFiche();
  }
  addEventListener('hashchange', route);
  route();

  document.addEventListener('keydown', e => {
    if (!viewer.classList.contains('open') || $('#lb').open || e.target.closest('input, textarea')) return;
    if (e.key === 'Escape') location.hash = '#realisations';
    if (e.key === 'ArrowLeft') prev.click();
    if (e.key === 'ArrowRight') next.click();
  });

  /* ================= 5. Détails ================= */
  // Agrandir une capture, avec ← → pour parcourir les images d'une galerie
  const lb = $('#lb');
  const lbImg = $('img', lb);
  const lbCap = $('#lb-cap');
  const lbPrev = $('#lb-prev');
  const lbNext = $('#lb-next');
  let lbSet = [];
  let lbIdx = 0;
  function showLb() {
    const img = lbSet[lbIdx];
    const fig = img.closest('figure');
    const cap = fig && $('figcaption', fig);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = (cap ? cap.textContent.trim() : img.alt) + (lbSet.length > 1 ? `  ·  ${lbIdx + 1} / ${lbSet.length}` : '');
    lbPrev.hidden = lbNext.hidden = lbSet.length < 2;
  }
  const stepLb = d => { lbIdx = (lbIdx + d + lbSet.length) % lbSet.length; showLb(); };
  document.addEventListener('click', e => {
    const img = e.target.closest('.frame img, .gallery img');
    if (img && lb.showModal) {
      lbSet = $$('img', img.closest('.gallery') || img.closest('.frame'));
      lbIdx = lbSet.indexOf(img);
      showLb();
      lb.showModal();
    } else if (e.target === lb) lb.close();
  });
  lbPrev.addEventListener('click', () => stepLb(-1));
  lbNext.addEventListener('click', () => stepLb(1));
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' && lbSet.length > 1) stepLb(-1);
    if (e.key === 'ArrowRight' && lbSet.length > 1) stepLb(1);
  });

  // Copier l'adresse e-mail
  const copyBtn = $('#copy');
  copyBtn.addEventListener('click', async () => {
    const mail = $('#mail').textContent.trim();
    try {
      await navigator.clipboard.writeText(mail);
    } catch (e) {
      const t = make('textarea');
      t.value = mail;
      document.body.append(t);
      t.select();
      try { document.execCommand('copy'); } catch (err) {}
      t.remove();
    }
    toast('Adresse copiée');
  });

  // Effets réservés à la souris (désactivés au tactile et si mouvement réduit)
  if (fine && !reduce) {
    // Inclinaison douce des cartes projet
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (px * 5).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 5).toFixed(2) + 'deg');
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Parcours : la frise se colore au fil du défilement
  const pathItems = $$('.path li');
  if (pathItems.length) {
    const pathObs = new IntersectionObserver(entries => {
      entries.forEach(en => en.target.classList.toggle('on', en.isIntersecting || en.boundingClientRect.top < 0));
    }, { rootMargin: '0px 0px -40% 0px' });
    pathItems.forEach(li => pathObs.observe(li));
  }

  /* ================= 6. Mini jumeau numérique (veille) ================= */
  // Un capteur simulé -> une API -> une base de données -> un objet 3D.
  // Rien n'est branché : les mesures sont générées dans le navigateur.
  (function initTwin() {
    const box = $('#twin');
    if (!box) return;
    const val = $('#twin-val');
    const state = $('#twin-state');
    const json = $('#twin-json');
    const rows = $('#twin-rows');
    const cube = $('#twin-cube');
    const wrap = $('.twin-3d', box);
    const steps = $$('[data-step]', box);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const db = [];                       // la « base de données » (5 dernières mesures)
    let temp = 22;                       // température de l'objet virtuel
    let target = 22;                     // température de l'objet « réel »
    let paused = false;

    $('#twin-heat').addEventListener('click', () => { target = clamp(target + 8, 15, 45); });
    $('#twin-cool').addEventListener('click', () => { target = clamp(target - 8, 15, 45); });
    const pauseBtn = $('#twin-pause');
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Reprendre' : 'Pause';
    });

    function tick() {
      if (paused || !box.offsetParent) return;          // rien si l'onglet n'est pas affiché
      temp += (target - temp) * 0.25 + (Math.random() - 0.5) * 0.4;   // 1. le capteur mesure
      const reading = {
        capteur: 'temp-01',
        valeur: Number(temp.toFixed(1)),
        heure: new Date().toLocaleTimeString('fr-FR')
      };
      json.textContent = JSON.stringify(reading, null, 1);              // 2. l'API transporte le message
      db.unshift(reading);                                              // 3. la base enregistre
      db.length = Math.min(db.length, 5);
      rows.replaceChildren(...db.map(r => {
        const tr = make('tr');
        tr.append(make('td', '', r.heure), make('td', '', r.valeur + ' °C'));
        return tr;
      }));
      val.textContent = reading.valeur.toFixed(1);                      // 4. le modèle 3D réagit
      state.textContent = temp >= 35 ? 'Alerte : trop chaud' : temp >= 28 ? 'Chaud' : 'Normal';
      const t = clamp((temp - 15) / 30, 0, 1);
      cube.style.setProperty('--twin', `color-mix(in srgb, #c0392b ${Math.round(t * 100)}%, #2b6cb0)`);   // bleu (froid) -> rouge (chaud)
      wrap.style.setProperty('--s', (0.85 + t * 0.4).toFixed(2));
      steps.forEach((s, i) => setTimeout(() => {                        // éclaire les étapes une à une
        steps.forEach(x => x.classList.remove('on'));
        s.classList.add('on');
      }, i * 180));
    }
    tick();
    setInterval(tick, 1500);
  })();
})();
