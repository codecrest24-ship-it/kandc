// Configuration
const WHATSAPP_NUMBER = '9198XXXXXX00'; // Replace with real number (e.g. 919812345678)
const LOCAL_STORAGE_KEY = 'kcb_cart';

// Product catalog
const products = [
  {
    id: 'chocolate-truffle-cake',
    name: 'Chocolate Truffle Cake',
    price: 699,
    description: 'Rich dark chocolate sponge layered with silky truffle ganache.',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'red-velvet-cake',
    name: 'Red Velvet Cake',
    price: 749,
    description: 'Classic red velvet with smooth cream cheese frosting.',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'black-forest-cake',
    name: 'Black Forest Cake',
    price: 649,
    description: 'Layers of chocolate, cherries, and whipped cream.',
    image: 'https://images.unsplash.com/photo-1614707267537-4510a43e8376?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'butter-croissants',
    name: 'Butter Croissants (Box of 4)',
    price: 199,
    description: 'Flaky, golden croissants made with French butter.',
    image: 'https://images.unsplash.com/photo-1483695028939-5bb13f8648b0?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'cupcake-box',
    name: 'Cupcake Box (Box of 6)',
    price: 299,
    description: 'An assortment of vanilla, chocolate, and red velvet cupcakes.',
    image: 'https://images.unsplash.com/photo-1511381939415-c1c76e5a3a6e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'custom-birthday-cake',
    name: 'Custom Birthday Cake',
    price: 999,
    description: 'Designed to your theme with personalised flavours and decor.',
    image: 'https://images.unsplash.com/photo-1541769740-0ef945b3914b?auto=format&fit=crop&w=900&q=80',
  },
];

let cart = {};

// DOM helpers
const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => document.querySelectorAll(selector);

// Cart helpers
function loadCart() {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    cart = stored ? JSON.parse(stored) : {};
  } catch (e) {
    cart = {};
  }
}

function saveCart() {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cart));
}

function getCartItemsArray() {
  return Object.values(cart);
}

function getCartCount() {
  return getCartItemsArray().reduce((sum, item) => sum + item.quantity, 0);
}

function getCartSubtotal() {
  return getCartItemsArray().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartCountBadges() {
  const count = getCartCount();
  const desktopBadge = qs('#cart-count');
  const mobileBadge = qs('#cart-count-mobile');
  if (desktopBadge) desktopBadge.textContent = count;
  if (mobileBadge) mobileBadge.textContent = count;
}

function renderCart() {
  const container = qs('#cart-items');
  if (!container) return;

  const items = getCartItemsArray();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-center text-sm text-bark/70">
        <p>Your cart is feeling a little lonely.</p>
        <p class="mt-1">Add something sweet from our menu.</p>
      </div>
    `;
  } else {
    container.innerHTML = items
      .map(
        (item) => `
        <div class="flex gap-3 border border-amber-100 rounded-2xl p-3 bg-white/80">
          <div class="w-16 h-16 rounded-xl overflow-hidden bg-cream/80 flex-shrink-0">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-sm font-medium text-bark line-clamp-1">${item.name}</p>
                <p class="text-xs text-bark/60 mt-0.5">₹${item.price.toLocaleString('en-IN')}</p>
              </div>
              <button
                class="text-xs text-bark/50 hover:text-bark"
                data-remove="${item.id}"
                aria-label="Remove ${item.name} from cart"
              >
                ✕
              </button>
            </div>
            <div class="mt-2 flex items-center justify-between">
              <div class="inline-flex items-center border border-amber-100 rounded-full overflow-hidden bg-cream/80">
                <button class="w-7 h-7 flex items-center justify-center text-xs text-bark/80 hover:bg-cream" data-qty-dec="${item.id}">-</button>
                <span class="w-8 text-center text-xs text-bark font-medium">${item.quantity}</span>
                <button class="w-7 h-7 flex items-center justify-center text-xs text-bark/80 hover:bg-cream" data-qty-inc="${item.id}">+</button>
              </div>
              <p class="text-sm font-semibold text-bark">
                ₹${(item.price * item.quantity).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      `
      )
      .join('');
  }

  const subtotalEl = qs('#cart-subtotal');
  if (subtotalEl) {
    subtotalEl.textContent = `₹${getCartSubtotal().toLocaleString('en-IN')}`;
  }

  // Attach listeners for quantity and remove buttons
  container.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-qty-inc');
      updateItemQuantity(id, 1);
    });
  });

  container.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-qty-dec');
      updateItemQuantity(id, -1);
    });
  });

  container.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove');
      removeFromCart(id);
    });
  });
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  if (!cart[product.id]) {
    cart[product.id] = { ...product, quantity: 1 };
  } else {
    cart[product.id].quantity += 1;
  }

  saveCart();
  updateCartCountBadges();
  renderCart();
  openCart();
}

function updateItemQuantity(productId, delta) {
  const existing = cart[productId];
  if (!existing) return;

  existing.quantity += delta;
  if (existing.quantity <= 0) {
    delete cart[productId];
  }

  saveCart();
  updateCartCountBadges();
  renderCart();
}

function removeFromCart(productId) {
  if (!cart[productId]) return;
  delete cart[productId];
  saveCart();
  updateCartCountBadges();
  renderCart();
}

function openCart() {
  const drawer = qs('#cart-drawer');
  const overlay = qs('#cart-overlay');
  if (!drawer || !overlay) return;

  drawer.classList.remove('translate-x-full');
  overlay.classList.remove('pointer-events-none');
  requestAnimationFrame(() => {
    overlay.classList.add('opacity-100');
  });
}

function closeCart() {
  const drawer = qs('#cart-drawer');
  const overlay = qs('#cart-overlay');
  if (!drawer || !overlay) return;

  drawer.classList.add('translate-x-full');
  overlay.classList.remove('opacity-100');
  overlay.classList.add('pointer-events-none');
}

// WhatsApp helpers
function buildWhatsAppMessage() {
  const items = getCartItemsArray();
  if (items.length === 0) {
    return 'Hello King & Cardinal Bakery, I would like to know more about today\'s specials and custom cake options.';
  }

  const lines = [
    'Hello King & Cardinal Bakery, I would like to order the following items:',
    '',
    ...items.map(
      (item) =>
        `• ${item.quantity} x ${item.name} – ₹${(item.price * item.quantity).toLocaleString('en-IN')}`
    ),
    '',
    `Total: ₹${getCartSubtotal().toLocaleString('en-IN')}`,
  ];

  return lines.join('\n');
}

function openWhatsAppWithCart() {
  const message = buildWhatsAppMessage();
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank');
}

// Menu render
function renderMenu() {
  const grid = qs('#menu-grid');
  if (!grid) return;

  grid.innerHTML = products
    .map(
      (product) => `
      <article class="group bg-white/80 border border-amber-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition js-fade">
        <div class="relative overflow-hidden">
          <img src="${product.image}" alt="${product.name}" class="w-full h-40 object-cover transform group-hover:scale-110 transition duration-700" />
          <div class="absolute inset-0 bg-gradient-to-t from-bark/60 via-bark/0 to-transparent opacity-0 group-hover:opacity-100 transition"></div>
          <div class="absolute bottom-3 left-3 px-2 py-1 rounded-full bg-bark/80 text-cream text-[10px] font-medium tracking-[0.16em] uppercase">
            Bestseller
          </div>
        </div>
        <div class="p-4 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-heading text-base text-bark line-clamp-2">${product.name}</h3>
            <p class="text-sm font-semibold text-bark whitespace-nowrap">
              ₹${product.price.toLocaleString('en-IN')}
            </p>
          </div>
          <p class="text-xs text-bark/70 line-clamp-3">${product.description}</p>
          <div class="pt-2 flex items-center justify-between">
            <button
              class="inline-flex items-center justify-center rounded-full bg-cocoa text-cream px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase shadow-md shadow-cocoa/40 hover:bg-cocoa/90 active:scale-95 transition"
              data-add-to-cart="${product.id}"
            >
              Add to Cart
            </button>
            <p class="text-[11px] text-bark/60">Serves 4–6</p>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  // Attach add-to-cart handlers
  grid.querySelectorAll('[data-add-to-cart]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-add-to-cart');
      addToCart(id);
    });
  });
}

// Smooth scroll
function setupSmoothScroll() {
  qsa('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        // Close mobile nav on click
        const mobileNav = qs('#mobile-nav');
        if (mobileNav && !mobileNav.classList.contains('hidden')) {
          mobileNav.classList.add('hidden');
        }
      }
    });
  });
}

// Fade-in on scroll
function setupScrollAnimations() {
  const animatedEls = qsa('.js-fade');
  if (!('IntersectionObserver' in window) || animatedEls.length === 0) {
    animatedEls.forEach((el) => {
      el.classList.remove('opacity-0', 'translate-y-6');
    });
    return;
  }

  animatedEls.forEach((el) => {
    el.classList.add('opacity-0', 'translate-y-6', 'transition', 'duration-700');
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('opacity-0', 'translate-y-6');
          entry.target.classList.add('opacity-100', 'translate-y-0');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  animatedEls.forEach((el) => observer.observe(el));
}

// Navbar, cart, and other UI interactions
function setupUI() {
  // Mobile nav toggle
  const mobileToggle = qs('#mobile-nav-toggle');
  const mobileNav = qs('#mobile-nav');
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      mobileNav.classList.toggle('hidden');
    });
  }

  // Cart open buttons
  const openCartDesktop = qs('#open-cart-desktop');
  const openCartMobile = qs('#open-cart-mobile');
  const overlay = qs('#cart-overlay');
  const closeCartBtn = qs('#close-cart');

  if (openCartDesktop) openCartDesktop.addEventListener('click', openCart);
  if (openCartMobile) openCartMobile.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeCart();
      }
    });
  }

  // Hero buttons to scroll to menu
  const heroOrderBtn = qs('#hero-order-btn');
  const heroScrollMenu = qs('#hero-scroll-menu');
  const orderNowNav = qs('#order-now-nav');

  const scrollToMenu = (e) => {
    e.preventDefault();
    const menuSection = qs('#menu');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (heroOrderBtn) heroOrderBtn.addEventListener('click', scrollToMenu);
  if (heroScrollMenu) heroScrollMenu.addEventListener('click', scrollToMenu);
  if (orderNowNav) orderNowNav.addEventListener('click', scrollToMenu);

  // Checkout
  const checkoutBtn = qs('#checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openWhatsAppWithCart();
    });
  }

  // Floating WhatsApp button
  const floatingWhatsApp = qs('#floating-whatsapp');
  if (floatingWhatsApp) {
    floatingWhatsApp.addEventListener('click', (e) => {
      e.preventDefault();
      openWhatsAppWithCart();
    });
  }

  // Footer year
  const yearEl = qs('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  renderMenu();
  renderCart();
  updateCartCountBadges();
  setupSmoothScroll();
  setupScrollAnimations();
  setupUI();
});