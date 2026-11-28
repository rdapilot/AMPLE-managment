import { getTheme, toggleTheme, initTheme } from './theme';
import { getCartCount, onCartChange } from './cart';

// ----- Types -----
type NavLink = { href: string; label: string };

// ----- Constants -----
const LOGO_SRC = `${import.meta.env.BASE_URL}ample-logo.png`;

export const NAV_LINKS: NavLink[] = [
  { href: 'index.html', label: 'Home' },
  { href: 'services.html', label: 'Services' },
  { href: 'visuals.html', label: 'Visuals' },
  { href: 'about.html', label: 'About' },
];

/** IntersectionObserver scroll reveal (transform + opacity only, GPU-safe). */
export function initReveals(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

// ----- Navbar -----
export function buildNavbar(currentPage: string = ''): HTMLElement {
  initTheme();

  const brandImg = document.createElement('img');
  brandImg.src = LOGO_SRC;
  brandImg.alt = 'AMPLE logo';
  brandImg.className = 'logo';

  const brandName = document.createElement('div');
  brandName.className = 'brand-name';
  brandName.textContent = 'AMPLE';

  const brand = document.createElement('div');
  brand.className = 'brand';
  brand.append(brandImg, brandName);

  const navLinks = document.createElement('div');
  navLinks.className = 'nav-links';
  navLinks.id = 'navLinks';

  for (const link of NAV_LINKS) {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.label;
    if (link.href === currentPage) {
      a.className = 'active';
    }
    navLinks.appendChild(a);
  }

  const cartSvg = `
    <svg class="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="8" cy="21" r="1"></circle>
      <circle cx="19" cy="21" r="1"></circle>
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path>
    </svg>
  `;

  const navCart = document.createElement('a');
  navCart.className = 'nav-cart';
  navCart.href = 'cart.html';
  navCart.setAttribute('aria-label', 'Shopping cart');
  navCart.innerHTML = cartSvg;

  const cartBadge = document.createElement('span');
  cartBadge.className = 'cart-count';
  navCart.appendChild(cartBadge);

  const syncCart = (count: number): void => {
    cartBadge.textContent = String(count);
    cartBadge.classList.toggle('show', count > 0);
    navCart.setAttribute(
      'aria-label',
      count > 0 ? `Shopping cart, ${count} item${count === 1 ? '' : 's'}` : 'Shopping cart'
    );
  };

  syncCart(getCartCount());
  onCartChange(syncCart);

  const sunSvg = `
    <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
    </svg>
  `;

  const moonSvg = `
    <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
  `;

  const navTheme = document.createElement('button');
  navTheme.type = 'button';
  navTheme.className = 'nav-theme';
  navTheme.innerHTML = sunSvg + moonSvg;

  const syncTheme = (): void => {
    const isLight = getTheme() === 'light';
    navTheme.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    navTheme.setAttribute('aria-pressed', String(isLight));
  };

  navTheme.addEventListener('click', () => {
    toggleTheme();
    syncTheme();
  });
  syncTheme();

  const barTop = document.createElement('span');
  barTop.className = 'bar bar-top';
  const barMid = document.createElement('span');
  barMid.className = 'bar bar-mid';
  const barBot = document.createElement('span');
  barBot.className = 'bar bar-bot';
  const hamburger = document.createElement('div');
  hamburger.className = 'hamburger';
  hamburger.append(barTop, barMid, barBot);

  const mobileToggle = document.createElement('button');
  mobileToggle.className = 'mobile-toggle';
  mobileToggle.setAttribute('aria-label', 'Open menu');
  mobileToggle.setAttribute('aria-expanded', 'false');
  mobileToggle.id = 'mobileToggle';
  mobileToggle.appendChild(hamburger);

  /* Full-screen glass modal overlay with staggered link reveal */
  const modal = document.createElement('div');
  modal.className = 'nav-modal';
  modal.id = 'navModal';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'nav-modal-close';
  closeBtn.setAttribute('aria-label', 'Close menu');
  closeBtn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  const list = document.createElement('ul');
  list.className = 'nav-modal-list';
  NAV_LINKS.forEach((link) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.label;
    if (link.href === currentPage) {
      a.style.color = 'var(--accent)';
    }
    li.appendChild(a);
    list.appendChild(li);
  });

  modal.append(closeBtn, list);

  const navActions = document.createElement('div');
  navActions.className = 'nav-actions';
  navActions.append(navTheme, navCart, mobileToggle);

  const inner = document.createElement('div');
  inner.className = 'navbar-inner';
  inner.append(brand, navLinks, navActions);

  const navbar = document.createElement('nav');
  navbar.className = 'navbar';
  navbar.setAttribute('aria-label', 'Main navigation');
  navbar.append(inner);

  /* --- Behaviour --- */
  let open = false;

  const setOpen = (isOpen: boolean): void => {
    open = isOpen;
    modal.classList.toggle('open', open);
    mobileToggle.classList.toggle('open', open);
    mobileToggle.setAttribute('aria-expanded', String(open));
  };

  mobileToggle.addEventListener('click', () => setOpen(!open));
  closeBtn.addEventListener('click', () => setOpen(false));

  list.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setOpen(false));
  });

  /* Paint the modal above page content */
  document.body.appendChild(modal);

  return navbar;
}
