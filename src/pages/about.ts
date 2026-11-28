// ----- ABOUT PAGE -----
import '../style.css';
import { buildNavbar, NAV_LINKS, initReveals } from '../components/navbar';

const ABOUT_PARAGRAPH =
  'AMPLE management and professional services ventures limited transformer division is a specialized transformer repairing facility based in Jinja, Uganda, East Africa. With more than one year of focused experience in distribution transformer repairs and a dedicated team of 22 professionals, we deliver dependable, standards-compliant repairs for industrial and utility clients. Our plant is equipped with a state-of-the-art working facility with a 10-ton overhead crane and a full suite of electrical testing facilities to handle medium-capacity transformers efficiently and safely';

const VISION =
  'To become the leading provider of transformer repair, maintenance, and electrical engineering solutions in Uganda and East Africa by delivering reliable, innovative and high-quality services that ensure uninterrupted power for our clients';

const MISSION =
  'Our mission is to provide safe, reliable and cost-effective transformer repair, maintenance, testing and electrical engineering services through skilled professionals, modern technology, quality marksmanship and exceptional customer service while building long-term partnerships with our clients.';

const CORE_VALUES = [
  { num: 1, title: 'Safety first', text: 'We prioritize the safety of our employees, clients and environment.' },
  { num: 2, title: 'Quality', text: 'We deliver services that meet the highest industry standards.' },
  { num: 3, title: 'Integrity', text: 'We conduct business with honesty, transparency and professionalism.' },
  { num: 4, title: 'Customer focus', text: 'We build lasting relationships by understanding and exceeding customer expectations.' },
  { num: 5, title: 'Innovation', text: 'We continuously improve our skills, technology and service delivery.' },
  { num: 6, title: 'Teamwork', text: 'We work together to achieve excellence in every project.' },
  { num: 7, title: 'Reliability', text: 'We deliver dependable solutions on time within budget.' },
];

function buildPageHeader(): HTMLElement {
  const header = document.createElement('header');
  header.className = 'page-header';

  const container = document.createElement('div');
  container.className = 'container';

  const badge = document.createElement('span');
  badge.className = 'page-badge reveal reveal-delay-1';
  badge.textContent = 'About Us';

  const h1 = document.createElement('h1');
  h1.className = 'reveal reveal-delay-2';
  h1.textContent = 'About AMPLE';

  container.append(badge, h1);
  header.append(container);

  return header;
}

function buildShell(delay: number): { shell: HTMLElement; core: HTMLElement } {
  const shell = document.createElement('div');
  shell.className = `shell reveal reveal-delay-${delay}`;
  const core = document.createElement('div');
  core.className = 'core';
  shell.append(core);
  return { shell, core };
}

function buildHeroIntro(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'about-intro';

  const container = document.createElement('div');
  container.className = 'container';

  const p = document.createElement('p');
  p.className = 'about-text reveal reveal-delay-1';
  p.textContent = ABOUT_PARAGRAPH;

  container.append(p);
  section.append(container);

  return section;
}

function buildVisionMission(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'vision-mission';

  const container = document.createElement('div');
  container.className = 'container';

  const grid = document.createElement('div');
  grid.className = 'vm-grid';

  const visionCard = document.createElement('div');
  visionCard.className = 'vm-card vision reveal reveal-delay-1';

  const { shell: visionShell, core: visionCore } = buildShell(1);

  const visionLabel = document.createElement('span');
  visionLabel.className = 'vm-label';
  visionLabel.textContent = 'Vision';

  const visionH2 = document.createElement('h2');
  visionH2.textContent = 'Our Vision';

  const visionP = document.createElement('p');
  visionP.textContent = VISION;

  visionCore.append(visionLabel, visionH2, visionP);
  visionShell.appendChild(visionCore);
  visionCard.appendChild(visionShell);
  grid.appendChild(visionCard);

  const missionCard = document.createElement('div');
  missionCard.className = 'vm-card mission reveal reveal-delay-2';

  const { shell: missionShell, core: missionCore } = buildShell(2);

  const missionLabel = document.createElement('span');
  missionLabel.className = 'vm-label';
  missionLabel.textContent = 'Mission';

  const missionH2 = document.createElement('h2');
  missionH2.textContent = 'Our Mission';

  const missionP = document.createElement('p');
  missionP.textContent = MISSION;

  missionCore.append(missionLabel, missionH2, missionP);
  missionShell.appendChild(missionCore);
  missionCard.appendChild(missionShell);
  grid.appendChild(missionCard);

  container.append(grid);
  section.append(container);

  return section;
}

function buildCoreValues(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'core-values';

  const container = document.createElement('div');
  container.className = 'container';

  const head = document.createElement('div');
  head.className = 'section-head reveal';

  const h2 = document.createElement('h2');
  h2.textContent = 'Our Core Values';

  const divider = document.createElement('div');
  divider.className = 'divider';

  head.append(h2, divider);

  const grid = document.createElement('div');
  grid.className = 'values-grid bento';

  const variants: Array<string> = ['featured', 'wide', 'tall', ''];

  for (const [i, value] of CORE_VALUES.entries()) {
    const card = document.createElement('div');
    card.className = `value-card reveal reveal-delay-${((i % 3) + 1)}`;

    const { shell, core } = buildShell((i % 3) + 1);

    const num = document.createElement('span');
    num.className = 'value-number';
    num.textContent = String(value.num);

    const h3 = document.createElement('h3');
    h3.textContent = value.title;

    const p = document.createElement('p');
    p.textContent = value.text;

    core.append(num, h3, p);
    shell.appendChild(core);
    card.appendChild(shell);

    const variant = variants[i % variants.length];
    if (variant) {
      shell.classList.add(variant);
    }

    grid.appendChild(card);
  }

  container.append(head, grid);
  section.append(container);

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
    buildNavbar('about.html'),
    buildPageHeader(),
    buildHeroIntro(),
    buildVisionMission(),
    buildCoreValues(),
    buildFooter()
  );
  initReveals();
}

document.addEventListener('DOMContentLoaded', mount);
