/* MUNCHD. ordering: menu, item sheet, box (cart), checkout, order hand-off */
(function () {
  'use strict';
  const M = window.MUNCHD, S = M.settings, ART = window.MunchdArt;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '£' + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n)));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const itemsById = Object.fromEntries(M.items.map(i => [i.id, i]));
  const STORE = 'munchd-box-v1';
  const dmLink = () => 'https://ig.me/m/' + encodeURIComponent(S.instagram);
  const isOpen = () => Date.now() >= Date.parse(S.ordersOpen);

  const ICON = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    bin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------------- state ---------------- */
  let state = { box: [], step: 'box', last: null, form: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && Array.isArray(saved.box)) state = Object.assign(state, saved);
  } catch (e) { /* storage unavailable: box just won't persist */ }
  state.box = state.box.filter(l => itemsById[l.id] && !itemsById[l.id].quote);
  state.form = state.form || {};
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  /* ---------------- pricing ---------------- */
  function defaultChoices(item) {
    const c = {};
    (item.options || []).forEach(g => { c[g.id] = g.pick === 'one' ? [g.default || 0] : []; });
    return c;
  }
  function unitPrice(item, choices) {
    let p = item.price || 0, add = 0;
    (item.options || []).forEach(g => (choices[g.id] || []).forEach(i => {
      const ch = g.choices[i];
      if (!ch) return;
      if (typeof ch.price === 'number') p = ch.price;
      if (typeof ch.add === 'number') add += ch.add;
    }));
    return p + add;
  }
  function priceLabel(item) {
    if (item.quote) return 'Price on request';
    let min = item.price || 0, from = false;
    (item.options || []).forEach(g => {
      const ps = g.choices.map(c => c.price).filter(x => typeof x === 'number');
      if (g.pick === 'one' && ps.length) { min = Math.min(...ps); from = ps.length > 1; }
    });
    return (from ? 'from ' : '') + money(min);
  }
  const summary = (item, choices) => {
    const out = [];
    (item.options || []).forEach(g => (choices[g.id] || []).forEach(i => { if (g.choices[i]) out.push(g.choices[i].label); }));
    return out.join(', ');
  };
  const lineUnit = (l) => unitPrice(itemsById[l.id], l.choices);
  const boxCount = () => state.box.reduce((n, l) => n + l.qty, 0);
  const boxTotal = () => state.box.reduce((n, l) => n + lineUnit(l) * l.qty, 0);
  const artFor = (item) => item.photo ? `<img src="${esc(item.photo)}" alt="" loading="lazy">` : ART.draw(item.art || 'bonbons');

  /* ---------------- menu ---------------- */
  function card(item) {
    const tags = (item.tags || []).map(t => `<span class="tag tag--${esc(t.tone || 'cream')}">${esc(t.text)}</span>`).join('');
    const words = [item.name, item.desc].concat((item.options || []).flatMap(g => g.choices.map(c => c.label))).join(' ').toLowerCase();
    return `<li class="treat" data-search="${esc(words)}">
      <div class="treat__well">${tags}${artFor(item)}
        <button class="lid" type="button" data-add="${item.id}" aria-label="Add ${esc(item.name)} to your box">${ICON.plus}</button>
      </div>
      <button class="treat__open" type="button" data-open="${item.id}"><span class="vh">${esc(item.name)}, ${esc(priceLabel(item))}</span></button>
      <div class="treat__body">
        <h4 class="treat__name">${esc(item.name)}</h4>
        <p class="treat__desc">${esc(item.desc)}</p>
        <p class="treat__price">${esc(priceLabel(item))}</p>
      </div>
    </li>`;
  }
  const featured = M.items.find(i => i.feature);
  // the featured drop gets its own big card, so it isn't repeated in its section
  const listed = (catId) => M.items.filter(i => i.cat === catId && i !== featured);
  function renderMenu() {
    const cats = M.categories.filter(c => listed(c.id).length || (featured && featured.cat === c.id));
    $('#cats').innerHTML = cats.map(c => {
      const href = listed(c.id).length ? '#cat-' + c.id : '#drop';
      return `<a href="${href}" data-cat="${c.id}">${esc(c.name)}</a>`;
    }).join('');
    $('#sections').innerHTML = cats.filter(c => listed(c.id).length).map(c => `
      <section class="menu-sec" id="cat-${c.id}" data-cat="${c.id}" aria-labelledby="h-${c.id}">
        <div class="menu-sec__head"><h3 id="h-${c.id}">${esc(c.name)}</h3>${c.blurb ? `<p>${esc(c.blurb)}</p>` : ''}</div>
        <ul class="grid" role="list">${listed(c.id).map(card).join('')}</ul>
      </section>`).join('');
    const note = $('#menu-note');
    if (S.menuNote) note.textContent = S.menuNote; else note.hidden = true;
  }
  function renderFeature() {
    const item = featured, el = $('#drop');
    if (!item) { el.hidden = true; return; }
    el.dataset.cat = item.cat;
    const beads = item.limited ? `<p class="feature__limit"><span class="beads" aria-hidden="true">${'<i></i>'.repeat(Math.min(item.limited, 60))}</span>${item.limited} boxes in this drop. When they’re gone, they’re gone.</p>` : '';
    el.innerHTML = `
      <div class="feature__art">${artFor(item)}</div>
      <div class="feature__copy">
        <h3 class="feature__title" id="drop-title">${esc(item.name)}</h3>
        <p class="feature__desc">${esc(item.desc)}</p>
        ${beads}
        <div class="feature__row"><span class="feature__price">${esc(priceLabel(item))}</span>
          <button class="btn btn--lid" type="button" data-open="${item.id}">Add to box</button></div>
      </div>`;
  }

  /* search */
  $('#search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    $$('.menu-sec').forEach(sec => {
      let any = false;
      $$('.treat', sec).forEach(li => { const ok = !q || li.dataset.search.includes(q); li.hidden = !ok; if (ok) { any = true; shown++; } });
      sec.hidden = !any;
    });
    const empty = $('#empty');
    empty.hidden = shown > 0;
    if (!shown) empty.textContent = `Nothing matches “${q}”. Try “brownie”, “Biscoff” or “sour”.`;
    if (featured) {
      const fw = [featured.name, featured.desc].join(' ').toLowerCase();
      const hit = !q || fw.includes(q);
      $('#drop').hidden = !hit; if (hit && q) shown++;
      empty.hidden = shown > 0;
    }
  });

  /* category scrollspy */
  function setActive(id) {
    const bar = $('#cats');
    $$('a', bar).forEach(a => {
      const on = a.dataset.cat === id;
      a.classList.toggle('is-active', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        if (bar.scrollWidth > bar.clientWidth + 4) bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      } else a.removeAttribute('aria-current');
    });
  }
  function spy() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) setActive(en.target.dataset.cat); }), { rootMargin: '-30% 0px -65% 0px' });
    $$('.menu-sec, #drop[data-cat]').forEach(s => io.observe(s));
  }

  /* ---------------- layers (item sheet + box drawer) ---------------- */
  const scrim = $('#scrim');
  let layer = null, opener = null;
  function focusables(el) { return $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(x => x.offsetParent !== null); }
  function openLayer(el, from) {
    if (layer && layer !== el) closeLayer(true);
    layer = el; opener = from || document.activeElement;
    el.inert = false; el.removeAttribute('aria-hidden');
    el.classList.add('is-open'); scrim.classList.add('is-on');
    document.documentElement.classList.add('locked');
    setTimeout(() => { const t = $('[data-autofocus]', el) || focusables(el)[0]; t && t.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(silent) {
    if (!layer) return;
    const el = layer; layer = null;
    el.classList.remove('is-open'); el.inert = true; el.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-on');
    document.documentElement.classList.remove('locked');
    if (!silent && opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  scrim.addEventListener('click', () => closeLayer());
  document.addEventListener('keydown', (e) => {
    if (!layer) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(); return; }
    if (e.key === 'Tab') {
      const f = focusables(layer); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------- item sheet ---------------- */
  const sheet = $('#sheet');
  let cur = null;
  function openSheet(id, from) {
    const item = itemsById[id]; if (!item) return;
    cur = { item, choices: defaultChoices(item), qty: 1, note: '' };
    const groups = (item.options || []).map(g => {
      const type = g.pick === 'one' ? 'radio' : 'checkbox';
      const rule = g.pick === 'one' ? 'Pick 1' : (g.max ? `Optional, up to ${g.max}` : 'Optional');
      return `<fieldset class="opt" data-group="${g.id}">
        <legend class="opt__head"><span class="opt__title">${esc(g.name)}</span><span class="opt__rule">${rule}</span></legend>
        ${g.choices.map((c, i) => {
          const pr = typeof c.price === 'number' ? money(c.price) : (typeof c.add === 'number' ? '+' + money(c.add) : '');
          return `<label class="choice"><input type="${type}" name="g-${g.id}" value="${i}" ${cur.choices[g.id].includes(i) ? 'checked' : ''}><span class="choice__label">${esc(c.label)}</span>${pr ? `<span class="choice__price">${pr}</span>` : ''}</label>`;
        }).join('')}
      </fieldset>`;
    }).join('');
    const allergy = item.allergens && item.allergens.length
      ? `<strong>Contains:</strong> ${esc(item.allergens.join(', '))}. ${esc(S.allergyNote)}`
      : `Allergen info for this treat is coming soon. ${esc(S.allergyNote)}`;
    $('#sheet-body').innerHTML = `
      <div class="sheet__art">${artFor(item)}</div>
      <div class="sheet__body">
        <h2 class="sheet__name" id="sheet-title">${esc(item.name)}</h2>
        <p class="sheet__price">${esc(priceLabel(item))}</p>
        <p class="sheet__desc">${esc(item.desc)}</p>
        ${item.limited ? `<p class="sheet__limit">Only ${item.limited} in this drop.</p>` : ''}
        ${groups}
        ${item.quote ? '' : `<div class="opt opt--note"><label class="opt__title" for="item-note">Notes for this treat <span class="opt__rule">Optional</span></label><textarea id="item-note" rows="2" maxlength="160" placeholder="e.g. extra sprinkles, or your build-your-own picks"></textarea></div>`}
        <p class="allergy">${allergy}</p>
      </div>`;
    const foot = $('#sheet-foot');
    if (item.quote) {
      foot.innerHTML = `<a class="btn-add" href="${dmLink()}" target="_blank" rel="noopener"><span>${ICON.ig} Ask for a quote on Instagram</span></a>`;
    } else {
      foot.innerHTML = `
        <div class="stepper" role="group" aria-label="Quantity">
          <button type="button" data-q="-1" aria-label="One fewer">${ICON.minus}</button><output id="sheet-qty" aria-live="polite">1</output><button type="button" data-q="1" aria-label="One more">${ICON.plus}</button>
        </div>
        <button type="button" class="btn-add" id="add-btn"><span>Add to box</span><span id="add-price"></span></button>`;
      updateSheetPrice();
    }
    $('#sheet-scroll').scrollTop = 0;
    openLayer(sheet, from);
  }
  function updateSheetPrice() {
    if (!cur || cur.item.quote) return;
    $('#sheet-qty').textContent = cur.qty;
    $('#add-price').textContent = money(unitPrice(cur.item, cur.choices) * cur.qty);
  }
  sheet.addEventListener('change', (e) => {
    const fs = e.target.closest('[data-group]'); if (!fs || !cur) return;
    const g = cur.item.options.find(x => x.id === fs.dataset.group);
    let picked = $$('input:checked', fs).map(i => +i.value);
    if (g.pick === 'many' && g.max && picked.length > g.max) { e.target.checked = false; picked = picked.filter(v => v !== +e.target.value); }
    cur.choices[g.id] = picked;
    updateSheetPrice();
  });
  sheet.addEventListener('input', (e) => { if (e.target.id === 'item-note' && cur) cur.note = e.target.value.trim(); });
  sheet.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (q && cur) { cur.qty = Math.max(1, Math.min(20, cur.qty + +q.dataset.q)); updateSheetPrice(); return; }
    if (e.target.closest('#add-btn') && cur) {
      const from = $('#add-btn');
      addLine(cur.item.id, cur.choices, cur.qty, cur.note);
      fly(from);
      toast(`Added to your box: ${cur.qty} × ${cur.item.name}`);
      closeLayer();
    }
  });

  /* ---------------- box ---------------- */
  function addLine(id, choices, qty, note) {
    const key = id + '|' + JSON.stringify(choices) + '|' + (note || '');
    const hit = state.box.find(l => l.key === key);
    if (hit) hit.qty = Math.min(20, hit.qty + qty);
    else state.box.push({ key, id, choices, qty, note: note || '' });
    if (state.step !== 'box') state.step = 'box';
    save(); renderBox(); updateBoxButtons();
  }
  const drawer = $('#drawer');
  const dTitle = () => $('#drawer-title'), dBody = () => $('#drawer-body'), dFoot = () => $('#drawer-foot');

  function renderBox() {
    if (state.step === 'sent' && state.last) return renderSent();
    if (!state.box.length) {
      state.step = 'box';
      dTitle().textContent = 'Your box';
      dBody().innerHTML = `<div class="empty-box">${ART.draw('launch')}<p class="empty-box__title">Your box is empty</p><p>Add a treat from the menu and it’ll land here.</p></div>${lastLink()}`;
      dFoot().innerHTML = `<button class="btn-primary" type="button" data-close data-goto="#menu">Browse the menu</button>`;
      return;
    }
    if (state.step === 'details') return renderDetails();
    dTitle().textContent = 'Your box';
    dBody().innerHTML = `<ul class="lines" role="list">${state.box.map(lineHTML).join('')}</ul>
      <div class="collect-note">${ICON.pin}<p><strong>Collection only, ${esc(S.collection.area)}.</strong> You’ll choose a day and time next.</p></div>${lastLink()}`;
    dFoot().innerHTML = `<div class="total-row"><span>Total</span><span>${money(boxTotal())}</span></div>
      <button class="btn-primary" type="button" id="to-details">Choose a collection slot</button>`;
  }
  function lastLink() {
    return state.last ? `<button type="button" class="last-link" id="show-last">View your last order (${esc(state.last.id)})</button>` : '';
  }
  function lineHTML(l, i) {
    const item = itemsById[l.id], sum = summary(item, l.choices);
    return `<li class="line">
      <div class="line__art">${artFor(item)}</div>
      <div class="line__info">
        <p class="line__name">${esc(item.name)}</p>
        ${sum ? `<p class="line__meta">${esc(sum)}</p>` : ''}${l.note ? `<p class="line__meta">“${esc(l.note)}”</p>` : ''}
        <div class="stepper stepper--sm" role="group" aria-label="Quantity of ${esc(item.name)}">
          <button type="button" data-line="${i}" data-d="-1" aria-label="${l.qty === 1 ? 'Remove ' + esc(item.name) : 'One fewer'}">${l.qty === 1 ? ICON.bin : ICON.minus}</button><output>${l.qty}</output><button type="button" data-line="${i}" data-d="1" aria-label="One more">${ICON.plus}</button>
        </div>
      </div>
      <p class="line__price">${money(lineUnit(l) * l.qty)}</p>
    </li>`;
  }

  /* collection dates */
  function collectionDates() {
    const c = S.collection, out = [];
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + (c.noticeDays || 0));
    const first = new Date(c.firstDay + 'T00:00:00');
    const from = isNaN(first) || first < start ? start : first;
    const end = new Date(from); end.setDate(end.getDate() + (c.weeksAhead || 4) * 7);
    for (let x = new Date(from); x <= end; x.setDate(x.getDate() + 1)) if (c.days.includes(x.getDay())) out.push(new Date(x));
    return out;
  }
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayLabel = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  function renderDetails() {
    const f = state.form, dates = collectionDates(), canSend = isOpen() || S.acceptPreorders;
    dTitle().textContent = 'Collection + details';
    dBody().innerHTML = `
      <button type="button" class="back" id="back-to-box">${ICON.back}<span>Back to your box</span></button>
      <form id="order-form" novalidate>
        <fieldset class="fields">
          <legend>When are you collecting?</legend>
          <div class="field"><label for="f-day">Day</label>
            <select id="f-day" name="day" aria-describedby="e-day"><option value="">Choose a day</option>${dates.map(d => `<option value="${iso(d)}" ${f.day === iso(d) ? 'selected' : ''}>${dayLabel(d)}</option>`).join('')}</select>
            <p class="err" id="e-day"></p></div>
          <div class="field"><label for="f-slot">Time</label>
            <select id="f-slot" name="slot" aria-describedby="e-slot"><option value="">Choose a time</option>${S.collection.slots.map(s => `<option ${f.slot === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
            <p class="err" id="e-slot"></p></div>
        </fieldset>
        <fieldset class="fields">
          <legend>Your details</legend>
          <div class="field"><label for="f-name">Name</label>
            <input id="f-name" name="name" autocomplete="name" value="${esc(f.name || '')}" aria-describedby="e-name"><p class="err" id="e-name"></p></div>
          <div class="field"><label for="f-contact">Instagram @ or phone number</label>
            <input id="f-contact" name="contact" autocomplete="tel" value="${esc(f.contact || '')}" placeholder="@yourname or 07…" aria-describedby="h-contact e-contact">
            <p class="hint" id="h-contact">So we can confirm your order.</p><p class="err" id="e-contact"></p></div>
          <div class="field"><label for="f-notes">Allergies or notes</label>
            <textarea id="f-notes" name="notes" rows="3" maxlength="400" placeholder="Tell us about any allergies here">${esc(f.notes || '')}</textarea></div>
        </fieldset>
        <p class="pay-note">No payment now. We’ll confirm your order and how to pay in your DMs.</p>
      </form>`;
    dFoot().innerHTML = `<div class="total-row"><span>Total</span><span>${money(boxTotal())}</span></div>
      ${canSend ? `<button class="btn-primary btn-primary--lid" type="submit" form="order-form" id="send-btn">${isOpen() ? 'Send order' : 'Send pre-order'}</button>`
        : `<p class="closed-note">Orders open soon. Follow <a href="https://www.instagram.com/${esc(S.instagram)}/" target="_blank" rel="noopener">@${esc(S.instagram)}</a> for the launch.</p>`}`;
  }

  function makeId() {
    const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const r = (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint8Array(4)) : [0, 0, 0, 0].map(() => Math.random() * 256);
    return 'MUN-' + Array.from(r, n => a[n % a.length]).join('');
  }
  function orderText(o) {
    const lines = o.lines.map(l => `${l.qty} × ${l.name}${l.summary ? ` (${l.summary})` : ''}: ${money(l.total)}${l.note ? `\n   note: ${l.note}` : ''}`).join('\n');
    return `MUNCHD. ${o.pre ? 'pre-order' : 'order'} ${o.id} 🤎\n\n${lines}\n\nTotal: ${money(o.total)}\nCollection: ${o.dayLabel}, ${o.slot} (${S.collection.area})\nName: ${o.name}\nContact: ${o.contact}${o.notes ? `\nAllergies / notes: ${o.notes}` : ''}`;
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      try {
        const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
      } catch (e2) { return false; }
    }
  }
  function validate() {
    const v = (id) => ($('#' + id).value || '').trim();
    const errs = {
      day: v('f-day') ? '' : 'Choose a collection day.',
      slot: v('f-slot') ? '' : 'Choose a collection time.',
      name: v('f-name') ? '' : 'Add your name.',
      contact: v('f-contact').length >= 3 ? '' : 'Add your Instagram @ or phone so we can confirm.'
    };
    let first = null;
    Object.entries(errs).forEach(([k, msg]) => {
      const input = $('#f-' + k), e = $('#e-' + k);
      e.textContent = msg; input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !first) first = input;
    });
    if (first) first.focus();
    return !first;
  }
  async function sendOrder() {
    if (!validate()) return;
    const val = (id) => $('#' + id).value.trim();
    const day = val('f-day'), d = new Date(day + 'T00:00:00');
    const o = {
      id: makeId(), at: new Date().toISOString(), pre: !isOpen(),
      day, dayLabel: dayLabel(d), slot: val('f-slot'), name: val('f-name'), contact: val('f-contact'), notes: val('f-notes'),
      lines: state.box.map(l => { const it = itemsById[l.id]; return { name: it.name, summary: summary(it, l.choices), note: l.note, qty: l.qty, total: lineUnit(l) * l.qty }; }),
      total: boxTotal()
    };
    o.text = orderText(o);
    state.last = o; state.box = []; state.step = 'sent';
    state.form = { name: o.name, contact: o.contact };
    save();
    const copied = await copyText(o.text);
    renderSent(copied); updateBoxButtons();
    burst();
  }
  function renderSent(copied) {
    const o = state.last;
    dTitle().textContent = 'Nearly done';
    dBody().innerHTML = `<div class="sent">
      <p class="sent__code">${esc(o.id)}</p>
      <p class="sent__lede">${copied === false ? 'Last step: send your order to us.' : 'Your order’s copied. Last step: send it to us.'}</p>
      <ol class="track">
        <li class="is-done"><span class="track__dot">${ICON.check}</span>Box built</li>
        <li class="is-now"><span class="track__dot"></span>Paste it in our Instagram DMs${S.whatsapp ? ' or WhatsApp' : ''}</li>
        <li><span class="track__dot"></span>We confirm it, plus how to pay</li>
        <li><span class="track__dot"></span>Collect in ${esc(S.collection.area)}: ${esc(o.dayLabel)}, ${esc(o.slot)}</li>
      </ol>
      <div class="sent__actions">
        <a class="btn-primary" href="${dmLink()}" target="_blank" rel="noopener">${ICON.ig}<span>Open Instagram DMs</span></a>
        ${S.whatsapp ? `<a class="btn-secondary" href="https://wa.me/${encodeURIComponent(S.whatsapp)}?text=${encodeURIComponent(o.text)}" target="_blank" rel="noopener">Send on WhatsApp</a>` : ''}
        ${S.email ? `<a class="btn-secondary" href="mailto:${esc(S.email)}?subject=${encodeURIComponent('MUNCHD. order ' + o.id)}&body=${encodeURIComponent(o.text)}">Send by email</a>` : ''}
        <button class="btn-secondary" type="button" id="copy-again">${ICON.copy}<span>Copy order</span></button>
      </div>
      <pre class="receipt" tabindex="0" aria-label="Your order">${esc(o.text)}</pre>
    </div>`;
    dFoot().innerHTML = `<button class="btn-ghost" type="button" id="new-box">Start a new box</button>`;
  }

  drawer.addEventListener('click', async (e) => {
    const step = e.target.closest('[data-line]');
    if (step) {
      const i = +step.dataset.line, l = state.box[i];
      if (l) { l.qty += +step.dataset.d; if (l.qty < 1) state.box.splice(i, 1); else l.qty = Math.min(20, l.qty); save(); renderBox(); updateBoxButtons(); }
      const again = $$('[data-line]', drawer).find(b => +b.dataset.line === i && b.dataset.d === step.dataset.d);
      (again || $('#drawer-close')).focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('#to-details')) { state.step = 'details'; save(); renderBox(); const d = $('#f-day'); d && d.focus(); return; }
    if (e.target.closest('#back-to-box')) { state.step = 'box'; save(); renderBox(); return; }
    if (e.target.closest('#show-last')) { state.step = 'sent'; save(); renderSent(); return; }
    if (e.target.closest('#copy-again')) { const ok = await copyText(state.last.text); toast(ok ? 'Order copied' : 'Couldn’t copy. Select the order text below instead.'); return; }
    if (e.target.closest('#new-box')) { state.step = 'box'; save(); renderBox(); return; }
  });
  drawer.addEventListener('submit', (e) => { e.preventDefault(); sendOrder(); });
  drawer.addEventListener('input', (e) => {
    const n = e.target.name; if (!n || !['day', 'slot', 'name', 'contact', 'notes'].includes(n)) return;
    state.form[n] = e.target.value; save();
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) { e.target.setAttribute('aria-invalid', 'false'); const er = $('#e-' + n); er && (er.textContent = ''); }
  });
  drawer.addEventListener('change', (e) => { if (e.target.name) { state.form[e.target.name] = e.target.value; save(); } });

  function updateBoxButtons() {
    const n = boxCount(), t = money(boxTotal());
    $('#box-count').textContent = n;
    $('#box-total').textContent = n ? t : '';
    $('#box-btn').setAttribute('aria-label', n ? `Your box: ${n} item${n > 1 ? 's' : ''}, ${t}` : 'Your box, empty');
    document.documentElement.classList.toggle('has-items', n > 0);
    $('#bagbar-count').textContent = `${n} item${n === 1 ? '' : 's'}`;
    $('#bagbar-total').textContent = t;
  }

  /* ---------------- motion ---------------- */
  function bump() {
    const b = $('#box-btn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  function fly(fromEl) {
    const target = $('#box-btn');
    if (reduce || !fromEl || !target || !fromEl.getBoundingClientRect) return bump();
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dot = document.createElement('img');
    dot.src = 'img/logo-256.png'; dot.alt = ''; dot.className = 'flyer';
    document.body.appendChild(dot);
    const x0 = a.left + a.width / 2 - 24, y0 = a.top + a.height / 2 - 24, x1 = b.left + b.width / 2 - 24, y1 = b.top + b.height / 2 - 24;
    const anim = dot.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(.6) rotate(-30deg)`, opacity: 0 },
      { transform: `translate(${x0}px, ${y0 - 20}px) scale(1) rotate(0deg)`, opacity: 1, offset: .15 },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 90}px) scale(.9) rotate(160deg)`, opacity: 1, offset: .55 },
      { transform: `translate(${x1}px, ${y1}px) scale(.35) rotate(340deg)`, opacity: .9 }
    ], { duration: 760, easing: 'cubic-bezier(.33,.66,.42,1)' });
    anim.onfinish = () => { dot.remove(); bump(); };
  }
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-on'), 2600);
  }
  function sweets(n, cls) {
    const box = document.createElement('div'); box.className = cls; box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.innerHTML = ART.sweet(i);
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.animationDelay = (Math.random() * 0.9) + 's';
      s.style.animationDuration = (2.1 + Math.random() * 1.6) + 's';
      s.style.setProperty('--r', Math.round(Math.random() * 720 - 360) + 'deg');
      s.style.setProperty('--s', (0.7 + Math.random() * 0.8).toFixed(2));
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4800);
  }
  function burst() { if (!reduce) sweets(28, 'rain rain--light'); }

  /* the drip: a drop falls from the D in the logo into the chocolate below */
  function drip() {
    const drop = $('#drop-el'), wave = $('#hero-wave'), splash = $('#splash');
    if (reduce || !drop || !wave || drop.classList.contains('is-dripping')) return;
    const dr = drop.getBoundingClientRect(), wr = wave.getBoundingClientRect(), hero = $('.hero').getBoundingClientRect();
    const fall = Math.max(80, wr.top + wr.height * 0.42 - dr.top);
    drop.style.setProperty('--fall', fall + 'px');
    splash.style.left = (dr.left + dr.width / 2 - hero.left) + 'px';
    splash.style.top = (dr.top + fall + dr.height * 0.6 - hero.top) + 'px';
    drop.classList.add('is-dripping');
    setTimeout(() => { splash.classList.remove('is-on'); void splash.offsetWidth; splash.classList.add('is-on'); }, 1720);
    setTimeout(() => drop.classList.remove('is-dripping'), 2300);
  }

  /* ---------------- countdown ---------------- */
  function tick() {
    const el = $('#countdown'), lead = $('#status-lead'), note = $('#hero-note');
    const ms = Date.parse(S.ordersOpen) - Date.now();
    if (!(ms > 0)) {
      lead.textContent = 'Orders are open';
      el.hidden = true;
      note.textContent = 'Orders are open. Build your box and pick a collection slot.';
      return;
    }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    el.hidden = false;
    el.textContent = `${d}d ${h}h ${m}m`;
    el.setAttribute('aria-label', `${d} days, ${h} hours and ${m} minutes to go`);
  }

  /* ---------------- global clicks ---------------- */
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    if (open) { openSheet(open.dataset.open, open); return; }
    const add = e.target.closest('[data-add]');
    if (add) {
      const item = itemsById[add.dataset.add];
      if (item.quote || (item.options && item.options.length)) openSheet(item.id, add);
      else { addLine(item.id, {}, 1, ''); fly(add); toast(`Added to your box: ${item.name}`); }
      return;
    }
    if (e.target.closest('#box-btn, #bagbar')) { $('#toast').classList.remove('is-on'); renderBox(); openLayer(drawer, e.target.closest('button')); return; }
    const close = e.target.closest('[data-close]');
    if (close) {
      closeLayer();
      const go = close.dataset.goto; if (go) { const t = $(go); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    }
  });

  /* logo: tap it five times fast */
  let taps = [];
  $('#logo').addEventListener('click', () => {
    const now = Date.now(); taps = taps.filter(t => now - t < 1800); taps.push(now);
    if (taps.length >= 5) { taps = []; if (!reduce) sweets(48, 'rain'); toast('Go on… get MUNCHD. 🤎'); }
  });
  const disc = $('#disc');
  disc.addEventListener('pointerenter', drip);
  disc.addEventListener('click', drip);

  /* ---------------- go ---------------- */
  renderMenu(); renderFeature(); spy();
  $$('#sheet, #drawer').forEach(el => { el.inert = true; el.setAttribute('aria-hidden', 'true'); });
  renderBox(); updateBoxButtons();
  tick(); setInterval(tick, 30000);
  const hn = $('#hero-note');
  if (!isOpen()) hn.textContent = S.acceptPreorders ? 'Orders open January 2027. Build your box now and send it as a pre-order.' : 'Orders open January 2027. Have a look around, the menu’s below.';
  $('#year').textContent = new Date().getFullYear();
  if (document.readyState === 'complete') setTimeout(drip, 900); else window.addEventListener('load', () => setTimeout(drip, 900));
})();
