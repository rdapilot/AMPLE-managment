// ----- SERVICES PAGE -----
import '../style.css';
import { buildNavbar, NAV_LINKS, initReveals } from '../components/navbar';
import { addToCart } from '../components/cart';

type ServiceCard = { title: string; description: string };

const SERVICE_CATEGORIES: Array<{ category: string; items: ServiceCard[] }> = [
  {
    category: 'Transformer Repair and Rewinding',
    items: [
      {
        title: 'Distribution transformers',
        description: 'Full repair and rewinding services for distribution transformers of all ratings.',
      },
      {
        title: 'Power transformers',
        description: 'Specialist repair and rewinding for medium-capacity power transformers.',
      },
      {
        title: 'On site maintenance',
        description: 'Field maintenance services carried out at your facility to minimize downtime.',
      },
      {
        title: 'Preventative maintenance',
        description: 'Scheduled preventative maintenance to extend transformer life and prevent failures.',
      },
      {
        title: 'Oil filtration',
        description: 'Transformer oil filtration and purification to restore dielectric strength.',
      },
      {
        title: 'Installation and commissioning',
        description: 'Professional installation and commissioning of new and refurbished transformers.',
      },
      {
        title: 'Annual Maintenance Consulting',
        description: 'Annual maintenance contracts and consulting for industrial and utility clients.',
      },
    ],
  },
  {
    category: 'Transformer Testing',
    items: [
      {
        title: 'Transformer turns ratio',
        description: 'Turns ratio testing to verify winding integrity and correct voltage transformation.',
      },
      {
        title: 'Winding resistance test',
        description: 'DC winding resistance measurements to check connections and conductor condition.',
      },
      {
        title: 'Insulation resistance',
        description: 'Insulation resistance testing to assess dielectric health of windings.',
      },
      {
        title: 'Polarization Index',
        description: 'Polarization Index (PI) testing to evaluate insulation condition over time.',
      },
      {
        title: 'Vector group verification',
        description: 'Vector group verification to confirm transformer phase displacement and connections.',
      },
      {
        title: 'High voltage test',
        description: 'High voltage withstand testing to verify insulation strength under stress.',
      },
      {
        title: 'Oil breakdown voltage test',
        description: 'Dielectric breakdown voltage testing of transformer oil.',
      },
      {
        title: 'No-load and load loss tests',
        description: 'Measurement of no-load and load losses for efficiency and performance analysis.',
      },
      {
        title: 'Functional testing of accessories',
        description: 'Functional testing of all transformer accessories and auxiliary equipment.',
      },
    ],
  },
];

const CONTACT = {
  email: 'service@amplemanagement.com',
  tel: '+256764361136 / +256749361136',
  address: 'P.O Box 904150 Jinja, Uganda',
};

function buildPageHeader(): HTMLElement {
  const header = document.createElement('header');
  header.className = 'page-header';

  const container = document.createElement('div');
  container.className = 'container';

  const badge = document.createElement('span');
  badge.className = 'page-badge reveal reveal-delay-1';
  badge.textContent = 'Services';

  const h1 = document.createElement('h1');
  h1.className = 'reveal reveal-delay-2';
  h1.textContent = 'Our Services';

  const p = document.createElement('p');
  p.className = 'page-subtitle reveal reveal-delay-3';
  p.textContent =
    'Comprehensive transformer repair, rewinding, and testing services for industrial and utility clients across Uganda and East Africa.';

  const labCta = document.createElement('div');
  labCta.className = 'reveal reveal-delay-3';
  labCta.style.marginTop = '1.5rem';

  const labLink = document.createElement('a');
  labLink.className = 'btn';
  labLink.href = 'visuals.html';
  labLink.style.background = 'var(--accent-dim)';
  labLink.style.borderColor = 'var(--accent)';
  labLink.style.color = 'var(--text)';
  labLink.innerHTML =
    'Inspect in 3D: Transformer Visuals Laboratory <span class="btn-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>';

  labCta.appendChild(labLink);
  container.append(badge, h1, p, labCta);
  header.append(container);

  return header;
}

function buildServiceCard(item: ServiceCard, delay: number): HTMLElement {
  const shell = document.createElement('div');
  shell.className = `shell reveal reveal-delay-${delay}`;

  const card = document.createElement('article');
  card.className = 'service-card';

  const core = document.createElement('div');
  core.className = 'core';

  const h3 = document.createElement('h3');
  h3.textContent = item.title;

  const p = document.createElement('p');
  p.textContent = item.description;

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'card-add';
  addBtn.setAttribute('aria-label', `Add ${item.title} to cart`);
  addBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';

  addBtn.addEventListener('click', () => {
    addToCart({ id: item.title, title: item.title });
  });

  core.append(h3, p, addBtn);
  card.append(core);
  shell.append(card);

  return shell;
}

function buildCategorySection(cat: { category: string; items: ServiceCard[] }, catIndex: number): HTMLElement {
  const section = document.createElement('section');
  section.className = 'service-category';

  const catHead = document.createElement('div');
  catHead.className = 'category-head reveal';

  const h2 = document.createElement('h2');
  h2.textContent = cat.category;

  const divider = document.createElement('div');
  divider.className = 'category-divider';

  catHead.append(h2, divider);

  const grid = document.createElement('div');
  grid.className = 'service-grid';

  cat.items.forEach((item, i) => {
    const delay = ((catIndex * 3) + i) % 3 + 1;
    grid.appendChild(buildServiceCard(item, delay));
  });

  section.append(catHead, grid);
  return section;
}

function buildFooter(): HTMLElement {
  const quickCol = document.createElement('div');
  quickCol.className = 'footer-col';

  const quickHead = document.createElement('h4');
  quickHead.textContent = 'Quick Links';

  const quickList = document.createElement('ul');
  for (const link of NAV_LINKS) {
    const li = document.createElement('li');
    li.textContent = link.label;
    quickList.appendChild(li);
  }

  quickCol.append(quickHead, quickList);

  const contactCol = document.createElement('div');
  contactCol.className = 'footer-col footer-contact';

  const contactHead = document.createElement('h4');
  contactHead.textContent = 'Contact';

  const contactList = document.createElement('ul');

  const contactItems: Array<{ icon: string; label: string; value: string }> = [
    { icon: '✉', label: 'Email:', value: CONTACT.email },
    { icon: '☎', label: 'Tel:', value: CONTACT.tel },
    { icon: '📍', label: 'Address:', value: CONTACT.address },
  ];

  for (const item of contactItems) {
    const li = document.createElement('li');
    li.innerHTML = `<span aria-hidden="true">${item.icon}</span><span><strong>${item.label}</strong> ${item.value}</span>`;
    contactList.appendChild(li);
  }

  contactCol.append(contactHead, contactList);

  const footerMain = document.createElement('div');
  footerMain.className = 'footer-main';
  footerMain.append(quickCol, contactCol);

  const legal = document.createElement('div');
  legal.className = 'legal';
  legal.textContent =
    '© AMPLE Management and Professional Services Ventures Limited. All rights reserved.';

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
  root.append(
    buildNavbar('services.html'),
    buildPageHeader(),
    ...SERVICE_CATEGORIES.map((cat, i) => buildCategorySection(cat, i)),
    buildFooter()
  );
  initReveals();
}

document.addEventListener('DOMContentLoaded', mount);
