/* ==========================================================================
   AVNI ORGANICS — Interactive Drop & Unlock Logic
   ========================================================================== */

(() => {
  const GHEE_GOAL = 5000;
  const HONEY_GOAL = 3000;
  const FREE_SHIP_AT = 999;

  const DEFAULT_STATE = {
    gheeSold: 3420,
    honeySold: 0,
    selectedSize: '500ml',
    selectedPrice: 899,
    cart: [],
    waitlist: [],
  };

  let state = loadState();
  let toastTimer = null;

  function loadState() {
    try {
      const saved = localStorage.getItem('avni_drop_state_v1');
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return { ...DEFAULT_STATE };
  }

  function saveState() {
    try {
      localStorage.setItem('avni_drop_state_v1', JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }

  // Fallback light dismiss for <dialog closedby="any"> on browsers without support
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }

  // Element references
  const tickerTrack = document.getElementById('ticker-track');
  const tickerToggle = document.getElementById('ticker-toggle');
  const tickerLeftNodes = document.querySelectorAll('.ticker-left');

  const heroStatusSticker = document.getElementById('hero-status-sticker');
  const heroPct = document.getElementById('hero-pct');
  const heroFill = document.getElementById('hero-fill');
  const heroBar = document.getElementById('hero-progressbar');
  const heroSoldText = document.getElementById('hero-sold-text');
  const heroLeftText = document.getElementById('hero-left-text');
  const heroAddBtn = document.getElementById('hero-add-btn');

  const stickyName = document.getElementById('sticky-product-name');
  const stickyPrice = document.getElementById('sticky-product-price');
  const stickyAddBtn = document.getElementById('sticky-add-btn');
  const cardAddGhee = document.getElementById('card-add-ghee');

  const gheePct = document.getElementById('ghee-pct');
  const gheeFill = document.getElementById('ghee-fill');
  const gheeBar = document.getElementById('ghee-progressbar');
  const gheeSoldLabel = document.getElementById('ghee-sold-label');
  const gheeLeftLabel = document.getElementById('ghee-left-label');
  const gheeStatusPill = document.getElementById('ghee-status-pill');

  const cardHoney = document.getElementById('card-honey');
  const honeyStatusPill = document.getElementById('honey-status-pill');
  const honeyLockOverlay = document.getElementById('honey-lock-overlay');
  const honeyDesc = document.getElementById('honey-desc');
  const honeyMeterLabel = document.getElementById('honey-meter-label');
  const honeyPct = document.getElementById('honey-pct');
  const honeyFill = document.getElementById('honey-fill');
  const honeyBar = document.getElementById('honey-progressbar');
  const honeySoldLabel = document.getElementById('honey-sold-label');
  const honeyLeftLabel = document.getElementById('honey-left-label');
  const honeyActionBtn = document.getElementById('honey-action-btn');
  const chainChipHoney = document.getElementById('chain-chip-honey');

  const cardGur = document.getElementById('card-gur');
  const gurStatusPill = document.getElementById('gur-status-pill');
  const gurLockOverlay = document.getElementById('gur-lock-overlay');
  const gurDesc = document.getElementById('gur-desc');
  const gurPct = document.getElementById('gur-pct');
  const gurFill = document.getElementById('gur-fill');
  const gurBar = document.getElementById('gur-progressbar');
  const gurSoldLabel = document.getElementById('gur-sold-label');
  const gurLeftLabel = document.getElementById('gur-left-label');
  const gurActionBtn = document.getElementById('gur-action-btn');
  const chainChipGur = document.getElementById('chain-chip-gur');

  const navBagCount = document.getElementById('nav-bag-count');
  const openCartBtn = document.getElementById('open-cart-btn');
  const cartDialog = document.getElementById('cart-dialog');
  const cartItemsEl = document.getElementById('cart-items-container');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartShipHint = document.getElementById('cart-ship-hint');
  const checkoutBtn = document.getElementById('checkout-btn');

  const notifyDialog = document.getElementById('notify-dialog');
  const notifyForm = document.getElementById('notify-form');
  const notifySub = document.getElementById('notify-sub');
  const notifyDropInput = document.getElementById('notify-drop-name');
  const notifyContact = document.getElementById('notify-contact');
  const bannerNotifyBtn = document.getElementById('banner-notify-btn');

  const toastEl = document.getElementById('toast');

  function fmt(n) {
    return n.toLocaleString('en-IN');
  }

  function showToast(message) {
    toastEl.textContent = message;
    if (typeof toastEl.showPopover === 'function') {
      if (!toastEl.matches(':popover-open')) {
        toastEl.showPopover();
      }
    } else {
      toastEl.style.display = 'block';
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (typeof toastEl.hidePopover === 'function' && toastEl.matches(':popover-open')) {
        toastEl.hidePopover();
      } else {
        toastEl.style.display = 'none';
      }
    }, 2600);
  }

  // Confetti burst for unlocks!
  function launchConfetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#193F2C', '#C99D3E', '#ECD18A', '#D1E6C5', '#F9F6EE'];
    const pieces = Array.from({ length: 75 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -8 - Math.random() * 10,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
    }));

    let frame = 0;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.42;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (frame < 110) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  // Render all dynamic unlock percentages & UI states
  function render() {
    const gheeCapped = Math.min(state.gheeSold, GHEE_GOAL);
    const gheeLeft = Math.max(GHEE_GOAL - gheeCapped, 0);
    const gheePercent = (gheeCapped / GHEE_GOAL) * 100;
    const honeyUnlocked = gheeCapped >= GHEE_GOAL;

    const honeyCapped = Math.min(state.honeySold, HONEY_GOAL);
    const honeyLeft = Math.max(HONEY_GOAL - honeyCapped, 0);
    const honeyPercent = (honeyCapped / HONEY_GOAL) * 100;
    const gurUnlocked = honeyUnlocked && honeyCapped >= HONEY_GOAL;

    // Ticker text
    tickerLeftNodes.forEach((node) => {
      if (!honeyUnlocked) {
        node.textContent = `${fmt(gheeLeft)} JARS TO UNLOCK HONEY`;
      } else if (!gurUnlocked) {
        node.textContent = `HONEY UNLOCKED · ${fmt(honeyLeft)} TO UNLOCK GUR`;
      } else {
        node.textContent = 'ALL 3 DROPS UNLOCKED 🎉';
      }
    });

    // Hero progress
    const gheePctStr = `${gheePercent.toFixed(1)}%`;
    heroStatusSticker.textContent = honeyUnlocked ? 'SOLD OUT · 100%' : `${gheePctStr} SOLD`;
    heroPct.textContent = gheePctStr;
    heroFill.style.width = `${gheePercent}%`;
    heroBar.setAttribute('aria-valuenow', String(gheeCapped));
    heroSoldText.innerHTML = `<strong>${fmt(gheeCapped)}</strong> / ${fmt(GHEE_GOAL)} sold`;
    heroLeftText.innerHTML = honeyUnlocked
      ? `<strong>Honey Unlocked! 🍯</strong>`
      : `<strong>${fmt(gheeLeft)}</strong> left to unlock 🍯`;

    // Ghee Card
    gheePct.textContent = gheePctStr;
    gheeFill.style.width = `${gheePercent}%`;
    gheeBar.setAttribute('aria-valuenow', String(gheeCapped));
    gheeSoldLabel.innerHTML = `<strong>${fmt(gheeCapped)}</strong> / ${fmt(GHEE_GOAL)} sold`;
    gheeLeftLabel.textContent = honeyUnlocked ? 'Target hit!' : `${fmt(gheeLeft)} baki hai`;
    gheeStatusPill.textContent = honeyUnlocked ? '✓ HIT 5,000' : '● LIVE NOW';

    // Selected size labels
    heroAddBtn.firstElementChild.textContent = `Add to Bag — ₹${fmt(state.selectedPrice)}`;
    stickyName.textContent = `A2 Ghee · ${state.selectedSize}`;
    stickyPrice.textContent = `₹${fmt(state.selectedPrice)}`;
    cardAddGhee.textContent = `Grab Ghee (${state.selectedSize}) · ₹${fmt(state.selectedPrice)}`;

    // Honey Card
    if (!honeyUnlocked) {
      cardHoney.classList.remove('is-unlocked');
      honeyStatusPill.className = 'status-pill pill-locked';
      honeyStatusPill.textContent = '🔒 LOCKED';
      honeyLockOverlay.firstElementChild.textContent = `Unlocks at 5,000 Ghee (${fmt(gheeLeft)} left)`;
      honeyMeterLabel.textContent = 'UNLOCK READINESS';
      honeyPct.textContent = gheePctStr;
      honeyFill.style.width = `${gheePercent}%`;
      honeyBar.setAttribute('aria-valuenow', String(gheePercent.toFixed(1)));
      honeySoldLabel.innerHTML = `<strong>${fmt(gheeLeft)}</strong> ghee jars away`;
      honeyLeftLabel.textContent = 'Next: 3,000 → Gur';
      honeyDesc.innerHTML = `Unlocks jab Ghee <strong>5,000</strong> hit kare. Phir <strong>3,000 Honey jars</strong> sell hote hi Gur unlock hoga.`;
      honeyActionBtn.textContent = 'Notify Me on Unlock';
      honeyActionBtn.className = 'btn-card btn-card-ghost';
      chainChipHoney.textContent = '02. Honey (Locked)';
      chainChipHoney.classList.remove('is-live');
    } else {
      cardHoney.classList.add('is-unlocked');
      honeyStatusPill.className = 'status-pill pill-live';
      honeyStatusPill.textContent = gurUnlocked ? '✓ HIT 3,000' : '● UNLOCKED';
      honeyMeterLabel.textContent = 'HONEY SOLD PROGRESS';
      const honeyPctStr = `${honeyPercent.toFixed(1)}%`;
      honeyPct.textContent = honeyPctStr;
      honeyFill.style.width = `${honeyPercent}%`;
      honeyBar.setAttribute('aria-valuenow', String(honeyPctStr.replace('%', '')));
      honeySoldLabel.innerHTML = `<strong>${fmt(honeyCapped)}</strong> / ${fmt(HONEY_GOAL)} sold`;
      honeyLeftLabel.textContent = gurUnlocked ? 'Gur Unlocked!' : `${fmt(honeyLeft)} baki hai`;
      honeyDesc.innerHTML = `Drop 02 is <strong>LIVE</strong>! Sell <strong>3,000 Honey jars</strong> to unlock Organic Desi Gur.`;
      honeyActionBtn.textContent = 'Add Honey (500g) · ₹599';
      honeyActionBtn.className = 'btn-card btn-card-primary';
      chainChipHoney.textContent = '02. Honey (Live)';
      chainChipHoney.classList.add('is-live');
    }

    // Gur Card
    const gurPctStr = `${honeyPercent.toFixed(1)}%`;
    gurPct.textContent = gurPctStr;
    gurFill.style.width = `${honeyPercent}%`;
    gurBar.setAttribute('aria-valuenow', String(honeyCapped));
    gurSoldLabel.innerHTML = `<strong>${fmt(honeyCapped)}</strong> / ${fmt(HONEY_GOAL)} honey sold`;
    gurLeftLabel.textContent = gurUnlocked ? 'Unlocked!' : `${fmt(honeyLeft)} baki hai`;

    if (!gurUnlocked) {
      cardGur.classList.remove('is-unlocked');
      gurStatusPill.className = 'status-pill pill-locked';
      gurStatusPill.textContent = '🔒 LOCKED';
      gurLockOverlay.firstElementChild.textContent = honeyUnlocked
        ? `Unlocks at 3,000 Honey (${fmt(honeyLeft)} left)`
        : 'Unlocks at 3,000 Honey';
      gurActionBtn.textContent = 'Notify Me on Unlock';
      gurActionBtn.className = 'btn-card btn-card-ghost';
      chainChipGur.textContent = '03. Gur (Locked)';
      chainChipGur.classList.remove('is-live');
      gurDesc.innerHTML = `Chemical-free golden jaggery blocks. Unlocks automatically once <strong>3,000 Honey jars</strong> sell out.`;
    } else {
      cardGur.classList.add('is-unlocked');
      gurStatusPill.className = 'status-pill pill-live';
      gurStatusPill.textContent = '● UNLOCKED';
      gurDesc.innerHTML = `All drops unlocked! Pure organic <strong>Desi Gur</strong> is now open for orders.`;
      gurActionBtn.textContent = 'Add Desi Gur (1kg) · ₹299';
      gurActionBtn.className = 'btn-card btn-card-primary';
      chainChipGur.textContent = '03. Gur (Live)';
      chainChipGur.classList.add('is-live');
    }

    renderCart();
  }

  function renderCart() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    navBagCount.textContent = String(totalQty);

    if (state.cart.length === 0) {
      cartItemsEl.innerHTML = `<p class="cart-empty">Bag khaali hai. Grab a jar of A2 Ghee first ✨</p>`;
      cartSubtotalEl.textContent = '₹0';
      cartShipHint.textContent = `Add ₹${FREE_SHIP_AT}+ for free shipping.`;
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = '0.5';
      return;
    }

    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';

    let subtotal = 0;
    cartItemsEl.innerHTML = '';
    for (const item of state.cart) {
      subtotal += item.price * item.qty;
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">₹${fmt(item.price)} each</div>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span><strong>${item.qty}</strong></span>
          <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    }

    cartSubtotalEl.textContent = `₹${fmt(subtotal)}`;
    if (subtotal >= FREE_SHIP_AT) {
      cartShipHint.textContent = '✓ Free delivery unlocked!';
    } else {
      cartShipHint.textContent = `Add ₹${fmt(FREE_SHIP_AT - subtotal)} more for free delivery.`;
    }
  }

  function addToCart(id, name, price) {
    const existing = state.cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id, name, price, qty: 1 });
    }
    saveState();
    renderCart();
    showToast(`Added: ${name}`);
  }

  function openNotifyModal(dropName) {
    notifyDropInput.value = dropName;
    notifySub.textContent = `Leave your WhatsApp or email. Jaise hi ${dropName} unlock hoga, seedha ping jayega.`;
    notifyDialog.showModal();
  }

  // Event Listeners
  tickerToggle.addEventListener('click', () => {
    const paused = tickerTrack.classList.toggle('is-paused');
    tickerToggle.textContent = paused ? 'Play' : 'Pause';
    tickerToggle.setAttribute('aria-label', paused ? 'Play ticker' : 'Pause ticker');
  });

  // Size selection
  document.querySelectorAll('.size-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');
      state.selectedSize = btn.dataset.size;
      state.selectedPrice = Number(btn.dataset.price);
      saveState();
      render();
    });
  });

  const handleAddGhee = () => {
    addToCart(
      `ghee-${state.selectedSize}`,
      `Pure A2 Ghee (${state.selectedSize})`,
      state.selectedPrice
    );
  };

  heroAddBtn.addEventListener('click', handleAddGhee);
  stickyAddBtn.addEventListener('click', handleAddGhee);
  cardAddGhee.addEventListener('click', handleAddGhee);

  // Honey button: Notify if locked, Add if unlocked
  honeyActionBtn.addEventListener('click', () => {
    if (state.gheeSold < GHEE_GOAL) {
      openNotifyModal('Raw Forest Honey');
    } else {
      addToCart('honey-500g', 'Raw Forest Honey (500g)', 599);
    }
  });

  // Gur button: Notify if locked, Add if unlocked
  gurActionBtn.addEventListener('click', () => {
    if (state.gheeSold < GHEE_GOAL || state.honeySold < HONEY_GOAL) {
      openNotifyModal('Organic Desi Gur');
    } else {
      addToCart('gur-1kg', 'Organic Desi Gur (1kg)', 299);
    }
  });

  bannerNotifyBtn.addEventListener('click', () => {
    openNotifyModal('Raw Forest Honey & Desi Gur');
  });

  // Cart dialog
  openCartBtn.addEventListener('click', () => {
    renderCart();
    cartDialog.showModal();
  });

  cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const item = state.cart.find((i) => i.id === id);
    if (!item) return;
    if (action === 'inc') {
      item.qty += 1;
    } else if (action === 'dec') {
      item.qty -= 1;
      if (item.qty <= 0) {
        state.cart = state.cart.filter((i) => i.id !== id);
      }
    }
    saveState();
    renderCart();
  });

  // Place Order -> increments live sold counters
  checkoutBtn.addEventListener('click', () => {
    const gheeAdded = state.cart
      .filter((i) => i.id.startsWith('ghee-'))
      .reduce((s, i) => s + i.qty, 0);
    const honeyAdded = state.cart
      .filter((i) => i.id.startsWith('honey-'))
      .reduce((s, i) => s + i.qty, 0);

    const prevHoneyUnlocked = state.gheeSold >= GHEE_GOAL;
    const prevGurUnlocked = prevHoneyUnlocked && state.honeySold >= HONEY_GOAL;

    state.gheeSold = Math.min(state.gheeSold + gheeAdded, GHEE_GOAL);
    state.honeySold = Math.min(state.honeySold + honeyAdded, HONEY_GOAL);
    state.cart = [];
    saveState();
    cartDialog.close();
    render();

    const nowHoneyUnlocked = state.gheeSold >= GHEE_GOAL;
    const nowGurUnlocked = nowHoneyUnlocked && state.honeySold >= HONEY_GOAL;

    if ((!prevHoneyUnlocked && nowHoneyUnlocked) || (!prevGurUnlocked && nowGurUnlocked)) {
      launchConfetti();
      showToast('🎉 New drop unlocked!');
    } else {
      showToast('Order placed! Thank you for joining Drop 01.');
    }
  });

  // Waitlist form submit
  notifyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const contact = notifyContact.value.trim();
    if (!contact) return;
    state.waitlist.push({
      drop: notifyDropInput.value,
      contact,
      at: new Date().toISOString(),
    });
    saveState();
    notifyContact.value = '';
    notifyDialog.close();
    showToast(`Locked in for ${notifyDropInput.value}!`);
  });

  // Sync size pill active state on initial load
  document.querySelectorAll('.size-pill').forEach((btn) => {
    const match = btn.dataset.size === state.selectedSize;
    btn.classList.toggle('is-active', match);
    btn.setAttribute('aria-checked', match ? 'true' : 'false');
  });

  // Reviews marquee pause/play
  const reviewsTrack = document.getElementById('reviews-track');
  const reviewsPauseBtn = document.getElementById('reviews-pause-btn');
  if (reviewsTrack && reviewsPauseBtn) {
    reviewsPauseBtn.addEventListener('click', () => {
      const paused = reviewsTrack.classList.toggle('is-paused');
      reviewsPauseBtn.textContent = paused ? 'Play' : 'Pause';
      reviewsPauseBtn.setAttribute(
        'aria-label',
        paused ? 'Play scrolling reviews' : 'Pause scrolling reviews'
      );
    });
  }

  // Review photo lightbox
  const photoDialog = document.getElementById('photo-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  document.querySelectorAll('[data-photo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lightboxImg.src = btn.dataset.photo;
      lightboxCaption.textContent = btn.dataset.caption || '';
      photoDialog.showModal();
    });
  });

  // Helpful button toggle
  document.querySelectorAll('.helpful-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const base = Number(btn.dataset.count) || 0;
      const active = btn.classList.toggle('is-active');
      btn.textContent = `👍 Helpful (${active ? base + 1 : base})`;
    });
  });

  // Footer newsletter quick signup
  const footerNewsForm = document.getElementById('footer-news-form');
  if (footerNewsForm) {
    footerNewsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('footer-email');
      const email = input.value.trim();
      if (!email) return;
      state.waitlist.push({ drop: 'Honey & Gur Alerts', contact: email, at: new Date().toISOString() });
      saveState();
      input.value = '';
      showToast('You are on the early access list!');
    });
  }

  render();
})();
