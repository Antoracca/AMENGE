// Remplace l'apparence des listes déroulantes du navigateur par un panneau dessiné pour le site.
// La vraie balise <select> reste en place (cachée) : elle garde la valeur, les formulaires et leurs
// contrôles ne changent pas. Clavier : flèches, Entrée, Échap, première lettre. Téléphone : feuille en bas.
//
// Réglages facultatifs sur <select> :
//   data-title="…"      titre du panneau
//   data-cols="2"       cartes sur deux colonnes
//   data-slider="60,1500,10,m²"  curseur libre au-dessus des valeurs conseillées
//   data-btn="classe"   classe du bouton (sinon celle du select)
// Sur <option> : data-d="petite description", data-svg="contenu d'une icône 48×48".
type Rich = HTMLSelectElement & { __sx?: { paint(): void } };
let open: { close(focus?: boolean): void; btn: HTMLElement; pop: HTMLElement } | null = null;
let uid = 0;

const el = <K extends keyof HTMLElementTagNameMap>(t: K, c = '', txt = '') => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; };
const icon = (d: string) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };

export function enhance(sel: Rich) {
  if (sel.__sx || sel.multiple) return;
  const id = `sx-${++uid}`;
  const label = sel.getAttribute('aria-label') || (sel.id && document.querySelector(`label[for="${sel.id}"]`)?.textContent?.trim()) || sel.closest('label')?.querySelector('span')?.textContent?.trim() || 'Choisir';
  const btn = el('button', `sx-btn ${sel.dataset.btn ?? sel.className}`);
  btn.type = 'button';
  btn.setAttribute('role', 'combobox'); btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', label); btn.setAttribute('aria-controls', id);
  const val = el('span', 'sx-val'); btn.append(val);
  sel.classList.add('sx-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  sel.after(btn);

  const paint = () => {
    const o = sel.selectedOptions[0];
    val.textContent = o?.text ?? '';
    btn.setAttribute('aria-label', `${label} : ${o?.text ?? ''}`);
    btn.toggleAttribute('data-empty', !o?.value && !!o);
    btn.classList.toggle('invalid', sel.classList.contains('invalid'));
    btn.toggleAttribute('disabled', sel.disabled);
  };
  // les scripts du site écrivent parfois sel.value directement : on suit
  for (const k of ['value', 'selectedIndex'] as const) {
    const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, k)!;
    Object.defineProperty(sel, k, { configurable: true, get() { return d.get!.call(sel); }, set(v) { d.set!.call(sel, v); paint(); } });
  }
  sel.addEventListener('change', paint);
  sel.form?.addEventListener('reset', () => setTimeout(paint));
  new MutationObserver(paint).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'disabled'] });
  sel.addEventListener('focus', () => btn.focus());
  sel.__sx = { paint };

  const fire = () => { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); };

  const show = () => {
    open?.close();
    const opts = [...sel.options].filter((o) => !o.hidden && !o.dataset.free);
    const pop = el('div', 'sx-pop'), box = el('div', 'sx-box'), list = el('div', 'sx-list');
    pop.dataset.lenisPrevent = '';
    if (sel.dataset.cols) list.classList.add('cols');
    if (opts.some((o) => o.dataset.svg)) list.classList.add('rich');
    list.id = id; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', label);
    const head = el('div', 'sx-head'); head.append(el('b', '', sel.dataset.title ?? label));
    const x = el('button', 'sx-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer'); x.addEventListener('click', () => close(true)); head.append(x);
    if (sel.dataset.title) pop.classList.add('titled');
    box.append(head);

    let range: HTMLInputElement | null = null, big: HTMLElement | null = null;
    if (sel.dataset.slider) {
      const [min, max, step, unit] = sel.dataset.slider.split(',');
      const w = el('div', 'sx-slide'); big = el('output', 'sx-big num'); range = el('input', 'range');
      Object.assign(range, { type: 'range', min, max, step, value: sel.value }); range.setAttribute('aria-label', label);
      const sync = () => { big!.textContent = `${Number(range!.value).toLocaleString('fr-FR')} ${unit}`; range!.style.setProperty('--p', `${((+range!.value - +min) / (+max - +min)) * 100}%`); };
      range.addEventListener('input', () => {
        let o = [...sel.options].find((k) => k.value === range!.value);
        if (!o) { sel.querySelector('[data-free]')?.remove(); o = new Option(`${range!.value} ${unit}`, range!.value); o.dataset.free = '1'; sel.add(o); }
        sel.value = o.value; sync(); mark(); fire();
      });
      sync(); w.append(big, range); box.append(w); list.classList.add('chips');
    }

    const items = opts.map((o, i) => {
      const it = el('div', 'sx-opt'); it.id = `${id}-${i}`; it.setAttribute('role', 'option');
      if (o.dataset.svg) it.append(icon(o.dataset.svg));
      const t = el('span', 'sx-t'); t.append(el('b', '', o.dataset.t ?? o.text)); if (o.dataset.d) t.append(el('small', '', o.dataset.d));
      it.append(t); it.style.setProperty('--i', String(Math.min(i, 12)));
      if (o.disabled) it.setAttribute('aria-disabled', 'true');
      it.addEventListener('pointermove', () => { if (cur !== i) hot(i, false); });
      it.addEventListener('click', () => pick(i));
      list.append(it); return it;
    });
    box.append(list); pop.append(box);
    let cur = Math.max(0, opts.indexOf(sel.selectedOptions[0]));
    const mark = () => items.forEach((it, i) => it.setAttribute('aria-selected', String(opts[i].value === sel.value)));
    const hot = (i: number, scroll = true) => {
      cur = (i + items.length) % items.length;
      items.forEach((it, k) => it.classList.toggle('hot', k === cur));
      btn.setAttribute('aria-activedescendant', items[cur].id);
      if (scroll) items[cur].scrollIntoView({ block: 'nearest' });
    };
    const pick = (i: number) => { if (opts[i].disabled) return; const ch = sel.value !== opts[i].value; sel.value = opts[i].value; if (ch) fire(); close(true); };

    (btn.closest('dialog') ?? document.body).append(pop);
    const place = () => {
      if (innerWidth <= 600) { box.removeAttribute('style'); return; }
      const r = btn.getBoundingClientRect(), W = document.documentElement.clientWidth;
      const w = Math.max(r.width, sel.dataset.w ? +sel.dataset.w : 0, 210);
      box.style.width = `${Math.min(w, W - 24)}px`;
      const under = innerHeight - r.bottom - 22, over = r.top - 22, up = under < Math.min(box.scrollHeight, 380) && over > under;
      box.classList.toggle('up', up);
      box.style.maxHeight = `${Math.max(180, Math.min(up ? over : under, 460))}px`;
      box.style.left = `${Math.max(12, Math.min(r.left - (sel.dataset.w ? 18 : 0), W - box.offsetWidth - 12))}px`;
      box.style.top = up ? 'auto' : `${r.bottom + 10}px`;
      box.style.bottom = up ? `${innerHeight - r.top + 10}px` : 'auto';
      if (r.bottom < 0 || r.top > innerHeight) close();
    };
    const out = (e: Event) => { const t = e.target as Node; if (e.type === 'pointerdown' ? (t === pop || !pop.contains(t)) && !btn.contains(t) : !pop.contains(t) && t !== btn) close(); };
    let word = '', wt = 0;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key === 'Tab') { if (!range) close(); return; }
      if (e.target === range) { if (e.key === 'Enter') { e.preventDefault(); close(true); } return; }
      const col = sel.dataset.cols && innerWidth > 600 ? 2 : 1;
      const mv: Record<string, number> = { ArrowDown: col, ArrowUp: -col, ArrowRight: 1, ArrowLeft: -1 };
      if (e.key in mv) { e.preventDefault(); e.stopPropagation(); hot(cur + mv[e.key]); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); hot(e.key === 'Home' ? 0 : items.length - 1); }
      else if (e.key === 'Enter' || (e.key === ' ' && !word)) { if (e.target === x) return; e.preventDefault(); e.stopPropagation(); pick(cur); }
      else if (e.key.length === 1) { clearTimeout(wt); word += e.key.toLowerCase(); wt = window.setTimeout(() => (word = ''), 600); const k = opts.findIndex((o) => o.text.toLowerCase().replace(/^(à|une?) /, '').startsWith(word)); if (k >= 0) hot(k); }
    };
    const close = (focus = false) => {
      if (open?.pop !== pop) return;
      open = null; btn.setAttribute('aria-expanded', 'false'); btn.removeAttribute('aria-activedescendant');
      document.removeEventListener('pointerdown', out, true); document.removeEventListener('focusin', out); removeEventListener('scroll', place, true); removeEventListener('resize', place); document.removeEventListener('keydown', key, true);
      pop.classList.remove('on'); setTimeout(() => pop.remove(), 220);
      if (focus) btn.focus({ preventScroll: true });
    };
    open = { close, btn, pop };
    btn.setAttribute('aria-expanded', 'true');
    mark(); place(); hot(cur);
    requestAnimationFrame(() => requestAnimationFrame(() => pop.classList.add('on')));
    document.addEventListener('pointerdown', out, true); document.addEventListener('focusin', out); addEventListener('scroll', place, true); addEventListener('resize', place); document.addEventListener('keydown', key, true);
  };
  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? open?.close() : show()));
  btn.addEventListener('keydown', (e) => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && btn.getAttribute('aria-expanded') !== 'true') { e.preventDefault(); show(); } });
  paint();
}

export const enhanceAll = () => document.querySelectorAll<HTMLSelectElement>('select').forEach(enhance);
