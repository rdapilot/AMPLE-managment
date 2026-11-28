// ----- CART PAGE -----
import '../style.css';
import { buildNavbar, initReveals } from '../components/navbar';
import { getCart, removeFromCart, changeQty, onCartChange } from '../components/cart';
import type { CartItem } from '../components/cart';

const QUOTE_EMAIL = 'service@amplemanagement.com';

function buildPageHeader(): HTMLElement {
  const badge = document.createElement('span');
  badge.className = 'page-badge';
  badge.textContent = 'Cart';

  const h1 = document.createElement('h1');
  h1.textContent = 'Your cart';

  const p = document.createElement('p');
  p.className = 'page-subtitle';
  p.textContent = "Review the services you've selected, then request a quote.";

  const container = document.createElement('div');
  container.className = 'container';
  container.append(badge, h1, p);

  const header = document.createElement('section');
  header.className = 'page-header';
  header.append(container);
  return header;
}

function buildCartSection(): HTMLElement {
  const panel = document.createElement('div');
  panel.className = 'cart-panel';
  panel.id = 'cartPanel';

  const container = document.createElement('div');
  container.className = 'container';
  container.append(panel);

  const section = document.createElement('section');
  section.className = 'cart-section';
  section.append(container);
  return section;
}

function buildQuoteHref(items: CartItem[]): string {
  const lines = items
    .map((item) => `- ${item.title}${item.qty > 1 ? ` (x${item.qty})` : ''}`)
    .join('\n');
  const body = `Hello AMPLE,\n\nI would like to request a quote for the following services:\n\n${lines}\n\nThank you.`;
  return `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`;
}

function arrowSvg(): string {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
}

function buildRow(item: CartItem): HTMLElement {
  const title = document.createElement('h3');
  title.textContent = item.title;

  const info = document.createElement('div');
  info.className = 'cart-row-info';
  info.append(title);

  const dec = document.createElement('button');
  dec.type = 'button';
  dec.className = 'qty-btn';
  dec.textContent = '\u2212';
  dec.setAttribute('aria-label', `Decrease quantity of ${item.title}`);
  dec.addEventListener('click', () => changeQty(item.id, -1));

  const num = document.createElement('span');
  num.className = 'qty-num';
  num.textContent = String(item.qty);

  const inc = document.createElement('button');
  inc.type = 'button';
  inc.className = 'qty-btn';
  inc.textContent = '+';
  inc.setAttribute('aria-label', `Increase quantity of ${item.title}`);
  inc.addEventListener('click', () => changeQty(item.id, 1));

  const qty = document.createElement('div');
  qty.className = 'cart-qty';
  qty.append(dec, num, inc);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'cart-remove';
  remove.setAttribute('aria-label', `Remove ${item.title}`);
  remove.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  remove.addEventListener('click', () => removeFromCart(item.id));

  const row = document.createElement('div');
  row.className = 'cart-row';
  row.append(info, qty, remove);
  return row;
}

function buildEmpty(): HTMLElement {
  const msg = document.createElement('p');
  msg.textContent = 'Your cart is empty.';

  const browse = document.createElement('a');
  browse.className = 'btn';
  browse.href = 'services.html';
  browse.textContent = 'Browse services';

  const empty = document.createElement('div');
  empty.className = 'cart-empty';
  empty.append(msg, browse);
  return empty;
}

function buildSummary(items: CartItem[]): HTMLElement {
  const total = items.reduce((sum, item) => sum + item.qty, 0);

  const count = document.createElement('p');
  count.className = 'cart-total';
  count.textContent = `${total} service${total === 1 ? '' : 's'} selected`;

  const quote = document.createElement('a');
  quote.className = 'btn';
  quote.href = buildQuoteHref(items);
  quote.innerHTML = `Proceed to quote <span class="btn-icon">${arrowSvg()}</span>`;

  const summary = document.createElement('div');
  summary.className = 'cart-summary';
  summary.append(count, quote);
  return summary;
}

function buildFooter(): HTMLElement {
  const head = document.createElement('h4');
  head.textContent = 'Questions about your quote?';

  const list = document.createElement('ul');
  const contactItems = [
    { icon: '\u2709', label: 'Email:', value: QUOTE_EMAIL },
    { icon: '\u260e', label: 'Tel:', value: '+256764361136 / +256749361136' },
    { icon: '\u{1F4CD}', label: 'Address:', value: 'P.O Box 904150 Jinja, Uganda' },
  ];
  for (const contact of contactItems) {
    const li = document.createElement('li');
    li.innerHTML = `<span aria-hidden="true">${contact.icon}</span><span><strong>${contact.label}</strong> ${contact.value}</span>`;
    list.append(li);
  }

  const contactCol = document.createElement('div');
  contactCol.className = 'footer-col footer-contact';
  contactCol.append(head, list);

  const main = document.createElement('div');
  main.className = 'footer-main';
  main.append(contactCol);

  const legal = document.createElement('div');
  legal.className = 'legal';
  legal.textContent =
    '\u00a9 AMPLE Management and Professional Services Ventures Limited. All rights reserved.';

  const tagline = document.createElement('span');
  tagline.className = 'tagline';
  tagline.textContent = 'Engineering the standard. Powering reliability.';

  const bottom = document.createElement('div');
  bottom.className = 'footer-bottom';
  bottom.append(legal, tagline);

  const footer = document.createElement('footer');
  footer.setAttribute('aria-label', 'Footer');
  footer.append(main, bottom);
  return footer;
}

function render(): void {
  const panel = document.getElementById('cartPanel');
  if (!panel) return;

  const items = getCart();
  panel.replaceChildren();

  if (items.length === 0) {
    panel.append(buildEmpty());
    return;
  }

  const list = document.createElement('div');
  list.className = 'cart-list';
  items.forEach((item) => list.append(buildRow(item)));

  panel.append(list, buildSummary(items));
}

function mount(): void {
  const root = document.getElementById('root');
  if (!root) return;

  root.append(buildNavbar('cart.html'), buildPageHeader(), buildCartSection(), buildFooter());
  render();
  initReveals();
  onCartChange(() => render());
}

document.addEventListener('DOMContentLoaded', mount);
