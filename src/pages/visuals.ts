import '../style.css';
import { buildNavbar, initReveals } from '../components/navbar';
import { addToCart } from '../components/cart';
import { ALL_VISUALIZERS, CATEGORIES } from '../visuals/visualRegistry';
import type { VisualizerInstance } from '../visuals/types';

function buildPageHeader(): HTMLElement {
  const header = document.createElement('header');
  header.className = 'page-header';

  const container = document.createElement('div');
  container.className = 'container';

  const badge = document.createElement('span');
  badge.className = 'page-badge reveal reveal-delay-1';
  badge.textContent = 'Interactive Engineering Suite';

  const h1 = document.createElement('h1');
  h1.className = 'reveal reveal-delay-2';
  h1.innerHTML = 'Transformer 3D Visuals &amp; Physics Laboratory';

  const p = document.createElement('p');
  p.className = 'page-subtitle reveal reveal-delay-3';
  p.textContent =
    'Interactive 3D WebGL models, electromagnetic flux simulations, thermal fluid dynamics, and high-voltage diagnostic testing demonstrating the engineering rigor behind AMPLE’s utility services.';

  container.append(badge, h1, p);
  header.append(container);
  return header;
}

function buildCategoryFilter(onSelectCategory: (catId: string) => void): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'container reveal reveal-delay-2';
  wrap.style.marginTop = '2rem';
  wrap.style.marginBottom = '2.5rem';

  const bar = document.createElement('div');
  bar.style.display = 'flex';
  bar.style.flexWrap = 'wrap';
  bar.style.gap = '0.5rem';
  bar.style.justifyContent = 'center';
  bar.style.alignItems = 'center';

  let activeCat = 'all';

  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-filter-btn';
    btn.style.padding = '0.55rem 1.15rem';
    btn.style.fontSize = '0.82rem';
    btn.style.fontWeight = '600';
    btn.style.borderRadius = '2rem';
    btn.style.cursor = 'pointer';
    btn.style.transition = 'all 0.25s cubic-bezier(0.32, 0.72, 0, 1)';

    const syncStyle = () => {
      const isActive = activeCat === cat.id;
      btn.style.background = isActive ? 'var(--accent)' : 'var(--surface-1)';
      btn.style.color = isActive ? 'var(--on-accent)' : 'var(--text)';
      btn.style.border = isActive ? '1px solid var(--accent)' : '1px solid var(--hairline)';
      btn.style.boxShadow = isActive ? '0 8px 24px var(--accent-glow)' : 'none';
    };

    syncStyle();

    btn.textContent = cat.label;

    btn.addEventListener('click', () => {
      activeCat = cat.id;
      bar.querySelectorAll<HTMLButtonElement>('.pill-filter-btn').forEach((b) => {
        b.style.background = 'var(--surface-1)';
        b.style.color = 'var(--text)';
        b.style.borderColor = 'var(--hairline)';
        b.style.boxShadow = 'none';
      });
      syncStyle();
      onSelectCategory(cat.id);
    });

    bar.appendChild(btn);
  });

  wrap.appendChild(bar);
  return wrap;
}

function buildVisualizerSection(
  visual: VisualizerInstance,
  parentContainer: HTMLElement,
  cleanupFns: Array<() => void>
): HTMLElement {
  const section = document.createElement('section');
  section.className = 'visual-section reveal';
  section.id = visual.id;
  section.style.marginBottom = '4rem';

  const container = document.createElement('div');
  container.className = 'container';

  // Outer Shell / Bento Card
  const shell = document.createElement('div');
  shell.className = 'shell';
  shell.style.padding = '2rem';
  shell.style.display = 'flex';
  shell.style.flexDirection = 'column';
  shell.style.gap = '1.5rem';

  // Header meta bar
  const metaBar = document.createElement('div');
  metaBar.style.display = 'flex';
  metaBar.style.justifyContent = 'space-between';
  metaBar.style.alignItems = 'flex-start';
  metaBar.style.flexWrap = 'wrap';
  metaBar.style.gap = '1rem';

  const titleCol = document.createElement('div');
  titleCol.style.flex = '1';
  titleCol.style.minWidth = '280px';

  const badgeRow = document.createElement('div');
  badgeRow.style.display = 'flex';
  badgeRow.style.flexWrap = 'wrap';
  badgeRow.style.gap = '0.4rem';
  badgeRow.style.marginBottom = '0.5rem';

  const catBadge = document.createElement('span');
  catBadge.style.fontSize = '0.72rem';
  catBadge.style.fontWeight = '700';
  catBadge.style.textTransform = 'uppercase';
  catBadge.style.letterSpacing = '0.06em';
  catBadge.style.padding = '0.2rem 0.6rem';
  catBadge.style.borderRadius = '1rem';
  catBadge.style.background = 'var(--accent-dim)';
  catBadge.style.color = 'var(--accent)';
  catBadge.style.border = '1px solid var(--accent-border)';
  catBadge.textContent = visual.category.replace('-', ' ');
  badgeRow.appendChild(catBadge);

  if (visual.standards) {
    visual.standards.forEach((std) => {
      const stdBadge = document.createElement('span');
      stdBadge.style.fontSize = '0.72rem';
      stdBadge.style.padding = '0.2rem 0.55rem';
      stdBadge.style.borderRadius = '1rem';
      stdBadge.style.background = 'var(--surface-1)';
      stdBadge.style.color = 'var(--text-muted)';
      stdBadge.style.border = '1px solid var(--hairline)';
      stdBadge.textContent = std;
      badgeRow.appendChild(stdBadge);
    });
  }

  const h2 = document.createElement('h2');
  h2.style.fontSize = '1.75rem';
  h2.style.fontWeight = '700';
  h2.style.lineHeight = '1.25';
  h2.style.color = 'var(--text)';
  h2.textContent = visual.title;

  const sub = document.createElement('p');
  sub.style.fontSize = '0.95rem';
  sub.style.color = 'var(--text-muted)';
  sub.style.marginTop = '0.25rem';
  sub.textContent = visual.subtitle;

  titleCol.append(badgeRow, h2, sub);

  // CTA button linked to AMPLE service
  const ctaBtn = document.createElement('button');
  ctaBtn.type = 'button';
  ctaBtn.className = 'btn';
  ctaBtn.style.padding = '0.65rem 1.25rem';
  ctaBtn.style.fontSize = '0.85rem';
  ctaBtn.innerHTML = `Book Service <span class="btn-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span>`;

  ctaBtn.addEventListener('click', () => {
    addToCart({ id: visual.ampleService, title: visual.ampleService });
    const cartToast = document.createElement('div');
    cartToast.style.position = 'fixed';
    cartToast.style.bottom = '2rem';
    cartToast.style.right = '2rem';
    cartToast.style.background = 'var(--bg-card)';
    cartToast.style.border = '1px solid var(--accent)';
    cartToast.style.borderRadius = '1rem';
    cartToast.style.padding = '1rem 1.5rem';
    cartToast.style.color = 'var(--text)';
    cartToast.style.boxShadow = '0 12px 36px rgba(0,0,0,0.35)';
    cartToast.style.zIndex = '1000';
    cartToast.innerHTML = `<strong>Service Added!</strong><div style="font-size:0.8rem; color:var(--text-muted);">${visual.ampleService} added to cart.</div>`;
    document.body.appendChild(cartToast);
    setTimeout(() => cartToast.remove(), 3200);
  });

  metaBar.append(titleCol, ctaBtn);

  // Description body
  const desc = document.createElement('p');
  desc.style.fontSize = '0.92rem';
  desc.style.color = 'var(--text-muted)';
  desc.style.lineHeight = '1.6';
  desc.textContent = visual.description;

  // Mount Target Container for Visualizer
  const vizHost = document.createElement('div');
  vizHost.className = 'viz-host';
  vizHost.style.width = '100%';

  // Footer bar inside card with AMPLE service tag
  const cardFooter = document.createElement('div');
  cardFooter.style.display = 'flex';
  cardFooter.style.justifyContent = 'space-between';
  cardFooter.style.alignItems = 'center';
  cardFooter.style.flexWrap = 'wrap';
  cardFooter.style.gap = '0.75rem';
  cardFooter.style.paddingTop = '1rem';
  cardFooter.style.borderTop = '1px solid var(--hairline)';
  cardFooter.style.fontSize = '0.82rem';

  const serviceTag = document.createElement('span');
  serviceTag.innerHTML = `<span style="color:var(--text-muted);">Related AMPLE Service:</span> <strong style="color:var(--text);">${visual.ampleService}</strong>`;

  const inspectLink = document.createElement('a');
  inspectLink.href = 'services.html';
  inspectLink.style.color = 'var(--accent)';
  inspectLink.style.fontWeight = '600';
  inspectLink.textContent = 'View Full Service Scope →';

  cardFooter.append(serviceTag, inspectLink);

  shell.append(metaBar, desc, vizHost, cardFooter);
  container.appendChild(shell);
  section.appendChild(container);

  // Append section into the live DOM BEFORE mounting Three.js so clientWidth/clientHeight are non-zero!
  parentContainer.appendChild(section);

  const cleanup = visual.mount(vizHost);
  cleanupFns.push(cleanup);

  return section;
}

function buildFooter(): HTMLElement {
  const footerMain = document.createElement('div');
  footerMain.className = 'footer-main';

  const col1 = document.createElement('div');
  col1.className = 'footer-col';
  col1.innerHTML = `
    <h4>AMPLE Visuals Laboratory</h4>
    <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.6;">
      High-precision 3D and 2D engineering simulations created to explain transformer physics, internal winding architecture, and testing standards.
    </p>
  `;

  const col2 = document.createElement('div');
  col2.className = 'footer-col';
  col2.innerHTML = `
    <h4>Quick Navigation</h4>
    <ul>
      <li><a href="index.html">Home</a></li>
      <li><a href="services.html">Services &amp; Testing</a></li>
      <li><a href="about.html">About AMPLE</a></li>
      <li><a href="cart.html">Service Cart</a></li>
    </ul>
  `;

  const col3 = document.createElement('div');
  col3.className = 'footer-col footer-contact';
  col3.innerHTML = `
    <h4>Technical Contact</h4>
    <ul>
      <li>✉ <strong>Email:</strong> service@amplemanagement.com</li>
      <li>☎ <strong>Tel:</strong> +256764361136 / +256749361136</li>
      <li>📍 <strong>Workshop:</strong> P.O Box 904150 Jinja, Uganda</li>
    </ul>
  `;

  footerMain.append(col1, col2, col3);

  const legal = document.createElement('div');
  legal.className = 'legal';
  legal.textContent = '© AMPLE Management and Professional Services Ventures Limited. All rights reserved.';

  const tagline = document.createElement('span');
  tagline.className = 'tagline';
  tagline.textContent = 'Engineering the standard. Powering reliability.';

  const footerBottom = document.createElement('div');
  footerBottom.className = 'footer-bottom';
  footerBottom.append(legal, tagline);

  const footer = document.createElement('footer');
  footer.setAttribute('aria-label', 'Footer');
  footer.append(footerMain, footerBottom);
  return footer;
}

function mount(): void {
  const root = document.getElementById('root')!;
  const cleanupFns: Array<() => void> = [];

  const navbar = buildNavbar('visuals.html');
  const header = buildPageHeader();

  const visualStack = document.createElement('main');
  visualStack.id = 'visualStack';

  function renderVisuals(category: string) {
    while (cleanupFns.length > 0) {
      const fn = cleanupFns.pop();
      if (fn) fn();
    }
    visualStack.innerHTML = '';

    const filtered =
      category === 'all' ? ALL_VISUALIZERS : ALL_VISUALIZERS.filter((v) => v.category === category);

    filtered.forEach((viz) => {
      buildVisualizerSection(viz, visualStack, cleanupFns);
    });

    initReveals();
  }

  const filterBar = buildCategoryFilter((catId) => {
    renderVisuals(catId);
  });

  const footer = buildFooter();

  // Mount DOM skeleton to document FIRST so all child containers have live layout dimensions
  root.append(navbar, header, filterBar, visualStack, footer);

  renderVisuals('all');
  initReveals();
}

document.addEventListener('DOMContentLoaded', mount);
