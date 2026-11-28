// ----- HOME PAGE -----
import '../style.css';
import { buildNavbar, initReveals } from '../components/navbar';
import nbcLogo from '../../nbc_group-removebg-preview.png';
import madhvaniLogo from '../../madhvani-removebg-preview.png';
import mehtaLogo from '../../mehta-removebg-preview.png';
import uedclLogo from '../../uedcl-removebg-preview.png';
import heroImage1 from '../../Gemini_Generated_Image_isghn0isghn0isgh.jpeg';
import heroImage2 from '../../Gemini_Generated_Image_isghn0isghn0isgh (1).jpeg';
import heroImage3 from '../../Gemini_Generated_Image_isghn0isghn0isgh (2).jpeg';

const HERO_IMAGES = [heroImage1, heroImage2, heroImage3];

const PARTNER_LOGOS: Array<{ src: string; alt: string }> = [
  { src: nbcLogo, alt: 'NBC Bearings' },
  { src: madhvaniLogo, alt: 'Madhvani Group' },
  { src: mehtaLogo, alt: 'Mehta Group' },
  { src: uedclLogo, alt: 'UEDCL' },
];

function buildHero(): HTMLElement {
  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow reveal reveal-delay-1';
  eyebrow.textContent = 'Industrial transformer services';

  const heading = document.createElement('h1');
  heading.id = 'hero-heading';
  heading.className = 'reveal reveal-delay-2';
  heading.innerHTML =
    'Delivering dependable <em>standards-compliant</em> repairs for industrial and utility clients.';

  const cta = document.createElement('div');
  cta.className = 'reveal reveal-delay-3';
  cta.style.marginTop = '2rem';
  cta.style.display = 'flex';
  cta.style.gap = '1rem';
  cta.style.flexWrap = 'wrap';

  const btn = document.createElement('a');
  btn.className = 'btn';
  btn.href = 'services.html';
  btn.innerHTML =
    'Explore services <span class="btn-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span>';

  const visualsBtn = document.createElement('a');
  visualsBtn.className = 'btn';
  visualsBtn.href = 'visuals.html';
  visualsBtn.style.background = 'rgba(255, 255, 255, 0.06)';
  visualsBtn.style.borderColor = 'var(--hairline)';
  visualsBtn.innerHTML =
    '3D Transformer Visuals <span class="btn-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>';

  cta.append(btn, visualsBtn);

  const content = document.createElement('div');
  content.className = 'hero-content reveal';
  content.append(eyebrow, heading, cta);

  const heroBg = document.createElement('div');
  heroBg.className = 'hero-bg';
  heroBg.setAttribute('aria-hidden', 'true');
  heroBg.style.backgroundImage = `url("${HERO_IMAGES[0]}")`;

  for (const src of HERO_IMAGES) {
    const layer = document.createElement('div');
    layer.className = 'hero-layer';
    layer.style.backgroundImage = `url("${src}")`;
    heroBg.appendChild(layer);
  }

  const heroGrid = document.createElement('div');
  heroGrid.className = 'hero-grid';
  heroGrid.setAttribute('aria-hidden', 'true');

  const hero = document.createElement('section');
  hero.className = 'hero';
  hero.id = 'home';
  hero.setAttribute('aria-labelledby', 'hero-heading');
  hero.append(heroBg, heroGrid, content);

  return hero;
}

function buildPartners(): HTMLElement {
  const heading = document.createElement('h2');
  heading.id = 'partners-heading';
  heading.className = 'reveal reveal-delay-1';
  heading.textContent = 'Trusted by industry leaders';

  const head = document.createElement('div');
  head.className = 'partners-head';
  head.append(heading);

  const track = document.createElement('div');
  track.className = 'logo-track';

  // Render the logo set twice for a seamless infinite loop
  for (let pass = 0; pass < 2; pass++) {
    for (const logo of PARTNER_LOGOS) {
      const item = document.createElement('div');
      item.className = 'logo-item';

      const img = document.createElement('img');
      img.src = logo.src;
      img.alt = logo.alt;
      img.loading = 'lazy';

      item.append(img);
      track.append(item);
    }
  }

  const carousel = document.createElement('div');
  carousel.className = 'logo-carousel';
  carousel.setAttribute('aria-label', 'Partner logos');
  carousel.append(track);

  const section = document.createElement('section');
  section.className = 'partners';
  section.setAttribute('aria-labelledby', 'partners-heading');
  section.append(head, carousel);

  return section;
}

function buildFooter(): HTMLElement {
  const servicesCol = document.createElement('div');
  servicesCol.className = 'footer-col';

  const servicesHead = document.createElement('h4');
  servicesHead.textContent = 'Services';

  const servicesList = document.createElement('ul');

  const serviceGroups: Record<string, string[]> = {
    'Transformer Repair and Winding:': [
      'Distribution Transformers',
      'On Site Maintenance',
      'Preventative Maintenance',
      'Oil Filtration',
      'Installation and Commissioning',
      'Annual Maintenance Contracts',
    ],
    'Transformer Testing:': [
      'Electrical Installation',
      'Industrial Electrical Maintenance',
      'Power System Audits',
    ],
  };

  for (const [header, items] of Object.entries(serviceGroups)) {
    const headerLi = document.createElement('li');
    headerLi.innerHTML = `<strong>${header}</strong>`;
    servicesList.appendChild(headerLi);
    for (const item of items) {
      const li = document.createElement('li');
      li.textContent = item;
      servicesList.appendChild(li);
    }
  }

  servicesCol.append(servicesHead, servicesList);

  const capsCol = document.createElement('div');
  capsCol.className = 'footer-col';

  const capsHead = document.createElement('h4');
  capsHead.textContent = 'Technical Capabilities';

  const capsList = document.createElement('ul');
  for (const cap of ['Transformer Capacity', 'Voltage Range', 'Workshop Facilities', 'Crane Capacity']) {
    const li = document.createElement('li');
    li.textContent = cap;
    capsList.appendChild(li);
  }

  capsCol.append(capsHead, capsList);

  const contactCol = document.createElement('div');
  contactCol.className = 'footer-col footer-contact';

  const contactHead = document.createElement('h4');
  contactHead.textContent = 'Contact';

  const contactList = document.createElement('ul');

  const contactItems: Array<{ icon: string; label: string; value: string }> = [
    { icon: '✉', label: 'Email:', value: 'service@amplemanagement.com' },
    { icon: '☎', label: 'Tel:', value: '+256764361136 / +256749361136' },
    { icon: '📍', label: 'Address:', value: 'P.O Box 904150 Jinja, Uganda' },
  ];

  for (const item of contactItems) {
    const li = document.createElement('li');
    li.innerHTML = `<span aria-hidden="true">${item.icon}</span><span><strong>${item.label}</strong> ${item.value}</span>`;
    contactList.appendChild(li);
  }

  contactCol.append(contactHead, contactList);

  const footerMain = document.createElement('div');
  footerMain.className = 'footer-main';
  footerMain.append(servicesCol, capsCol, contactCol);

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
  root.append(buildNavbar('index.html'), buildHero(), buildPartners(), buildFooter());
  initReveals();
}

document.addEventListener('DOMContentLoaded', mount);
