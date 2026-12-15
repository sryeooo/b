/** Tiny shared pagination helpers (used by Blog, Search, Category, Tag and Archive pages).
 *  Every list shows a fixed number of items; the rest lives on the next pages, so the layout never grows. */

/** Run `fn` now and again after every page change (the site navigates without reloading). */
export function onPage(fn: () => void) {
  fn();
  document.addEventListener('astro:page-load', fn);
}

/** Draw ‹ 1 2 … 5 › buttons into `nav`. */
export function drawPager(nav: HTMLElement, page: number, pages: number, go: (p: number) => void) {
  nav.innerHTML = '';
  nav.hidden = pages <= 1;
  if (pages <= 1) return;
  const add = (label: string, p: number, o: { disabled?: boolean; current?: boolean; aria?: string } = {}) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    if (o.aria) b.setAttribute('aria-label', o.aria);
    if (o.disabled) b.disabled = true;
    if (o.current) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', () => go(p));
    nav.appendChild(b);
  };
  const gap = () => { const s = document.createElement('span'); s.textContent = '…'; s.className = 'gap'; nav.appendChild(s); };
  add('‹', page - 1, { disabled: page === 1, aria: 'Previous page' });
  const want = new Set([1, pages, page - 1, page, page + 1]);
  let last = 0;
  for (let i = 1; i <= pages; i++) {
    if (!want.has(i)) continue;
    if (i - last > 1) gap();
    add(String(i), i, { current: i === page, aria: `Page ${i}` });
    last = i;
  }
  add('›', page + 1, { disabled: page === pages, aria: 'Next page' });
}

/** Keep ?page=N in the address bar without touching Astro's own history state. */
export function setQuery(params: URLSearchParams) {
  const q = params.toString();
  history.replaceState(history.state, '', location.pathname + (q ? `?${q}` : ''));
}

/** Paginate an already-rendered list (children = items). `after` runs on every render (e.g. to add headings). */
export function paginateStatic(list: HTMLElement, nav: HTMLElement, per: number, after?: (shown: HTMLElement[]) => void) {
  if (list.dataset.paged) return;
  list.dataset.paged = '1';
  const items = [...list.children] as HTMLElement[];
  const pages = Math.max(1, Math.ceil(items.length / per));
  let page = Math.min(pages, Math.max(1, +(new URLSearchParams(location.search).get('page') ?? 1) || 1));
  const render = () => {
    const from = (page - 1) * per;
    const shown = items.slice(from, from + per);
    items.forEach((el) => { el.hidden = !shown.includes(el); });
    drawPager(nav, page, pages, (p) => { page = p; render(); });
    after?.(shown);
    const q = new URLSearchParams(location.search); page > 1 ? q.set('page', String(page)) : q.delete('page'); setQuery(q);
  };
  render();
}
