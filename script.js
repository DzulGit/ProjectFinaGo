/**
 * FinaGo Landing Page Interactions
 * Handles: sticky header, mobile nav, smooth scroll, modals,
 * budget simulator, feature details, auth validation, and toasts.
 */
(() => {
  'use strict';

  // -------------------- Helpers --------------------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const header = $('#site-header');
  const hamburger = $('#hamburger');
  const mainNav = $('#main-nav');
  const toastContainer = $('#toast-container');

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconSuccess = '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8 12 2.5 2.5L16 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const iconError = '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    const iconInfo = '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7h.01M12 11v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

    let icon = iconInfo;
    if (type === 'success') icon = iconSuccess;
    if (type === 'error') icon = iconError;

    toast.innerHTML = `${icon}<p class="toast-message">${escapeHtml(message)}</p>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatRupiah(num) {
    const n = Math.max(0, Math.floor(Number(num) || 0));
    return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function parseDigits(str) {
    return String(str || '').replace(/[^\d]/g, '');
  }

  // -------------------- Header scroll --------------------
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 8) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // -------------------- Mobile nav --------------------
  function setNav(open) {
    if (!hamburger || !mainNav) return;
    hamburger.classList.toggle('active', open);
    mainNav.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }

  function closeNav() {
    setNav(false);
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = mainNav.classList.contains('open');
      setNav(!isOpen);
    });
  }

  // Close nav when clicking outside header
  document.addEventListener('click', (e) => {
    if (!mainNav || !hamburger) return;
    const isOpen = mainNav.classList.contains('open');
    if (!isOpen) return;
    if (header && !header.contains(e.target)) {
      closeNav();
    }
  });

  // Reset nav on desktop resize
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 980) {
        closeNav();
      }
    }, 100);
  });

  // -------------------- Smooth scroll --------------------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  function smoothScrollTo(targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  // Handle data-scroll links/buttons
  document.addEventListener('click', (e) => {
    const scrollEl = e.target.closest('[data-scroll]');
    if (!scrollEl) return;
    const targetId = scrollEl.getAttribute('data-scroll');
    if (!targetId) return;
    e.preventDefault();
    closeNav();
    smoothScrollTo(targetId);
    // Update hash without jump
    history.pushState(null, '', '#' + targetId);
  });

  // -------------------- Modal system --------------------
  const modals = $$('.modal');
  let lastFocusedEl = null;

  function getFocusable(container) {
    return $$(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(el => el.offsetParent !== null || container === el);
  }

  function openModal(modalId, triggerEl) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    // Close any other open modals first
    modals.forEach(m => {
      if (m !== modal && m.classList.contains('show')) {
        m.classList.remove('show');
        m.setAttribute('aria-hidden', 'true');
      }
    });

    lastFocusedEl = triggerEl || document.activeElement;
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus first focusable element
    window.requestAnimationFrame(() => {
      const focusables = getFocusable(modal);
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
      }
    });
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');

    // If no other modals open, restore body scroll
    const anyOpen = modals.some(m => m.classList.contains('show'));
    if (!anyOpen) {
      document.body.classList.remove('modal-open');
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus({ preventScroll: true });
      }
    }
  }

  function closeAllModals() {
    modals.forEach(m => {
      m.classList.remove('show');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus({ preventScroll: true });
    }
  }

  // Open modal via data-modal buttons
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-modal]');
    if (!trigger) return;

    // Ignore if it's a link-like scroll that also has data-scroll (shouldn't happen)
    const modalId = trigger.getAttribute('data-modal');
    if (!modalId) return;

    // Special case: auth modal mode
    if (modalId === 'modal-auth') {
      const mode = trigger.getAttribute('data-auth-mode') || 'login';
      setAuthMode(mode);
    }

    e.preventDefault();
    closeNav();
    openModal(modalId, trigger);
  });

  // Close modal via close buttons / overlay
  document.addEventListener('click', (e) => {
    const closeTrigger = e.target.closest('[data-close-modal]');
    if (!closeTrigger) return;
    const modal = closeTrigger.closest('.modal');
    if (modal) closeModal(modal);
  });

  // ESC to close + focus trap
  document.addEventListener('keydown', (e) => {
    const openModalEl = $('.modal.show');
    if (!openModalEl) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(openModalEl);
      return;
    }

    if (e.key === 'Tab') {
      const focusables = getFocusable(openModalEl);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === openModalEl) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  // -------------------- Pricing interactions --------------------
  const contactSalesBtn = $('#contact-sales');
  if (contactSalesBtn) {
    contactSalesBtn.addEventListener('click', () => {
      closeAllModals();
      // Open auth modal in register mode as a friendly "contact" path
      setAuthMode('register');
      openModal('modal-auth', contactSalesBtn);
      showToast('Daftar akun dan tim kami akan menghubungi Anda untuk paket bisnis.', 'success');
    });
  }

  $$('.pricing-card [data-plan-select]').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.getAttribute('data-plan-select') || 'Starter';
      closeAllModals();
      setAuthMode('register');
      openModal('modal-auth', btn);
      showToast(`Paket ${plan} dipilih. Silakan daftar untuk melanjutkan.`, 'success');
    });
  });

  // -------------------- Budget simulator --------------------
  const budgetForm = $('#budget-form');
  const incomeInput = $('#income-input');
  const budgetError = $('#budget-error');
  const budgetTotal = $('#budget-total');
  const amountNeeds = $('#amount-needs');
  const amountWants = $('#amount-wants');
  const amountSavings = $('#amount-savings');
  const barNeeds = $('#bar-needs');
  const barWants = $('#bar-wants');
  const barSavings = $('#bar-savings');

  function setBudgetValues(total) {
    const needs = Math.round(total * 0.5);
    const wants = Math.round(total * 0.3);
    const savings = Math.max(0, total - needs - wants);

    budgetTotal.textContent = formatRupiah(total);
    amountNeeds.textContent = formatRupiah(needs);
    amountWants.textContent = formatRupiah(wants);
    amountSavings.textContent = formatRupiah(savings);

    // Animate bars
    requestAnimationFrame(() => {
      barNeeds.style.width = total > 0 ? '50%' : '0%';
      barWants.style.width = total > 0 ? '30%' : '0%';
      barSavings.style.width = total > 0 ? '20%' : '0%';
    });
  }

  function formatIncomeInput() {
    if (!incomeInput) return;
    const raw = parseDigits(incomeInput.value);
    if (!raw) {
      incomeInput.value = '';
      return;
    }
    const num = Number(raw);
    incomeInput.value = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  if (incomeInput) {
    incomeInput.addEventListener('input', () => {
      const caretEnd = incomeInput.selectionEnd;
      const prevLength = incomeInput.value.length;
      formatIncomeInput();
      // Basic caret preservation (keeps it near the end, which is good for currency)
      const newLength = incomeInput.value.length;
      const delta = newLength - prevLength;
      const newPos = Math.max(0, (caretEnd || 0) + delta);
      try {
        incomeInput.setSelectionRange(newPos, newPos);
      } catch (_) {
        /* ignore */
      }
      if (budgetError) budgetError.textContent = '';
      incomeInput.classList.remove('has-error');
    });

    incomeInput.addEventListener('keydown', (e) => {
      // Allow control keys
      const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];
      if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
      if (!/^\d$/.test(e.key)) {
        e.preventDefault();
      }
    });
  }

  if (budgetForm) {
    budgetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = parseDigits(incomeInput ? incomeInput.value : '');
      const amount = Number(raw);

      if (!raw || amount <= 0) {
        if (budgetError) budgetError.textContent = 'Masukkan nominal pemasukan bulanan yang valid.';
        if (incomeInput) {
          incomeInput.classList.add('has-error');
          incomeInput.focus();
        }
        setBudgetValues(0);
        return;
      }

      if (amount > 1000000000000) {
        if (budgetError) budgetError.textContent = 'Nominal terlalu besar. Periksa kembali angka Anda.';
        if (incomeInput) {
          incomeInput.classList.add('has-error');
          incomeInput.focus();
        }
        return;
      }

      if (budgetError) budgetError.textContent = '';
      if (incomeInput) incomeInput.classList.remove('has-error');
      setBudgetValues(amount);
      showToast('Anggaran berhasil dihitung.', 'success');
    });
  }

  // Initialize budget with a friendly default
  setBudgetValues(0);

  // -------------------- Feature detail modal --------------------
  const featureData = {
    pelacakan: {
      title: 'Pelacakan Otomatis',
      icon: `
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z" stroke="#2563EB" stroke-width="1.8"/>
          <path d="M8 9h4M8 13h2.5M15.5 12.5h.01M17 15a1.5 1.5 0 1 0 0-3" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `,
      description: 'FinaGo mencatat setiap pemasukan dan pengeluaran secara otomatis, lalu mengelompokkannya ke kategori yang tepat. Anda bisa melihat arus kas harian tanpa repot input manual berulang.',
      preview: `
        <div class="preview-card">
          <p class="preview-label">Contoh transaksi terbaru</p>
          <div class="preview-rows">
            <div class="preview-row">
              <div class="preview-row-left">
                <span class="preview-dot" style="background:#16A34A;"></span>
                <div>
                  <p class="preview-name">Gaji Bulanan</p>
                  <p class="preview-meta">Pemasukan • Hari ini</p>
                </div>
              </div>
              <p class="preview-amount income">+Rp 8.500.000</p>
            </div>
            <div class="preview-row">
              <div class="preview-row-left">
                <span class="preview-dot" style="background:#2563EB;"></span>
                <div>
                  <p class="preview-name">Belanja Kebutuhan</p>
                  <p class="preview-meta">Makanan • Kemarin</p>
                </div>
              </div>
              <p class="preview-amount expense">-Rp 350.000</p>
            </div>
            <div class="preview-row">
              <div class="preview-row-left">
                <span class="preview-dot" style="background:#F59E0B;"></span>
                <div>
                  <p class="preview-name">Transportasi</p>
                  <p class="preview-meta">Mobilitas • 2 hari lalu</p>
                </div>
              </div>
              <p class="preview-amount expense">-Rp 75.000</p>
            </div>
          </div>
        </div>
      `,
      points: [
        'Kategorisasi transaksi otomatis berdasarkan jenis pengeluaran.',
        'Ringkasan pemasukan dan pengeluaran real-time setiap hari.',
        'Riwayat transaksi rapi yang mudah dicari dan dipantau.'
      ]
    },
    anggaran: {
      title: 'Anggaran Cerdas',
      icon: `
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3v18M7 7c0-1.657 2.239-3 5-3s5 1.343 5 3-2.239 3-5 3-5 1.343-5 3 2.239 3 5 3 5-1.343 5-3" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `,
      description: 'Tetapkan batas pengeluaran per kategori dan biarkan FinaGo membantu menjaga anggaran Anda tetap sehat. Sistem memberikan rekomendasi alokasi dana berdasarkan pemasukan dan target finansial.',
      preview: `
        <div class="preview-card">
          <p class="preview-label">Contoh pemakaian anggaran bulan ini</p>
          <div class="preview-budget-item">
            <div class="preview-budget-top">
              <span>Kebutuhan</span>
              <span>Rp 3.200.000 / Rp 4.000.000</span>
            </div>
            <div class="preview-budget-track"><div class="preview-budget-fill" style="width:80%;"></div></div>
          </div>
          <div class="preview-budget-item">
            <div class="preview-budget-top">
              <span>Keinginan</span>
              <span>Rp 1.200.000 / Rp 2.400.000</span>
            </div>
            <div class="preview-budget-track"><div class="preview-budget-fill" style="width:50%; background: linear-gradient(90deg,#93C5FD,#60A5FA);"></div></div>
          </div>
          <div class="preview-budget-item">
            <div class="preview-budget-top">
              <span>Tabungan</span>
              <span>Rp 1.600.000 / Rp 1.600.000</span>
            </div>
            <div class="preview-budget-track"><div class="preview-budget-fill" style="width:100%; background: linear-gradient(90deg,#2563EB,#1D4ED8);"></div></div>
          </div>
        </div>
      `,
      points: [
        'Rekomendasi alokasi otomatis (mis. 50/30/20) sesuai pemasukan.',
        'Peringatan saat pengeluaran mendekati batas kategori.',
        'Target tabungan yang terukur dan mudah diikuti.'
      ]
    },
    laporan: {
      title: 'Laporan Visual',
      icon: `
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 19h16M7 16V9m5 7V5m5 11v-7" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      `,
      description: 'Pahami kondisi keuangan Anda lewat grafik yang jelas dan mudah dibaca. Laporan visual FinaGo membantu Anda melihat tren pemasukan, pengeluaran, dan pertumbuhan aset dari waktu ke waktu.',
      preview: `
        <div class="preview-card">
          <p class="preview-label">Contoh arus kas 6 bulan</p>
          <div class="preview-bars" aria-hidden="true">
            <div class="preview-bar-group">
              <div class="preview-bar-pair">
                <div class="preview-bar income" style="height:52%;"></div>
                <div class="preview-bar expense" style="height:38%;"></div>
              </div>
              <span class="preview-bar-label">Jan</span>
            </div>
            <div class="preview-bar-group">
              <div class="preview-bar-pair">
                <div class="preview-bar income" style="height:60%;"></div>
                <div class="preview-bar expense" style="height:42%;"></div>
              </div>
              <span class="preview-bar-label">Feb</span>
            </div>
            <div class="preview-bar-group">
              <div class="preview-bar-pair">
                <div class="preview-bar income" style="height:58%;"></div>
                <div class="preview-bar expense" style="height:50%;"></div>
              </div>
              <span class="preview-bar-label">Mar</span>
            </div>
            <div class="preview-bar-group">
              <div class="preview-bar-pair">
                <div class="preview-bar income" style="height:72%;"></div>
                <div class="preview-bar expense" style="height:46%;"></div>
              </div>
              <span class="preview-bar-label">Apr</span>
            </div>
            <div class="preview-bar-group">
              <div class="preview-bar-pair">
                <div class="preview-bar income" style="height:68%;"></div>
                <div class="preview-bar expense" style="height:40%;"></div>
              </div>
              <span class="preview-bar-label">Mei</span>
            </div>
            <div class="preview-bar-group">
              <div class="preview-bar-pair">
                <div class="preview-bar income" style="height:80%;"></div>
                <div class="preview-bar expense" style="height:44%;"></div>
              </div>
              <span class="preview-bar-label">Jun</span>
            </div>
          </div>
          <div class="preview-legend">
            <span class="preview-legend-item"><span class="legend-swatch" style="background:#2563EB;"></span>Pemasukan</span>
            <span class="preview-legend-item"><span class="legend-swatch" style="background:#BFDBFE;"></span>Pengeluaran</span>
          </div>
        </div>
      `,
      points: [
        'Grafik arus kas yang mudah dipahami dalam sekali lihat.',
        'Pantau tren pengeluaran dan pertumbuhan aset dari waktu ke waktu.',
        'Laporan ringkas untuk membantu keputusan finansial yang lebih baik.'
      ]
    }
  };

  const featureModal = $('#modal-feature');
  const featureModalIcon = $('#feature-modal-icon');
  const featureModalTitle = $('#feature-modal-title');
  const featureModalDesc = $('#feature-modal-desc');
  const featureModalPreview = $('#feature-modal-preview');
  const featureModalPoints = $('#feature-modal-points');

  function openFeatureModal(key, triggerEl) {
    const data = featureData[key];
    if (!data || !featureModal) return;

    featureModalIcon.innerHTML = data.icon;
    featureModalTitle.textContent = data.title;
    featureModalDesc.textContent = data.description;
    featureModalPreview.innerHTML = data.preview;

    featureModalPoints.innerHTML = '';
    data.points.forEach(point => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="point-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4 10-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <span>${escapeHtml(point)}</span>
      `;
      featureModalPoints.appendChild(li);
    });

    openModal('modal-feature', triggerEl);
  }

  $$('.link-more[data-feature]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const key = btn.getAttribute('data-feature');
      openFeatureModal(key, btn);
    });
  });

  // -------------------- Auth modal --------------------
  const authTabs = $$('.auth-tab[data-auth-tab]');
  const authTitle = $('#auth-title');
  const authSubtitle = $('#auth-subtitle');
  const authForm = $('#auth-form');
  const authSubmit = $('#auth-submit');
  const authSwitchText = $('#auth-switch-text');
  const authSwitchBtn = $('#auth-switch-btn');
  const nameGroup = $('#field-name-group');
  const nameInput = $('#auth-name');
  const emailInput = $('#auth-email');
  const passwordInput = $('#auth-password');
  const passwordToggle = $('#password-toggle');
  const errorName = $('#error-name');
  const errorEmail = $('#error-email');
  const errorPassword = $('#error-password');
  const authFeedback = $('#auth-feedback');

  let authMode = 'login'; // 'login' | 'register'

  function clearAuthErrors() {
    [errorName, errorEmail, errorPassword].forEach(el => { if (el) el.textContent = ''; });
    [nameInput, emailInput, passwordInput].forEach(el => { if (el) el.classList.remove('has-error'); });
    if (authFeedback) {
      authFeedback.textContent = '';
      authFeedback.className = 'form-feedback';
    }
  }

  function setAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    clearAuthErrors();
    if (authForm) authForm.reset();

    // Toggle tabs
    authTabs.forEach(tab => {
      const isActive = tab.getAttribute('data-auth-tab') === authMode;
      tab.classList.toggle('active', isActive);
    });

    if (authMode === 'register') {
      if (authTitle) authTitle.textContent = 'Buat akun FinaGo Anda';
      if (authSubtitle) authSubtitle.textContent = 'Mulai kelola keuangan dengan lebih cerdas hari ini.';
      if (authSubmit) authSubmit.textContent = 'Daftar';
      if (authSwitchText) authSwitchText.textContent = 'Sudah punya akun?';
      if (authSwitchBtn) authSwitchBtn.textContent = 'Masuk';
      if (nameGroup) nameGroup.style.display = 'block';
      if (nameInput) nameInput.required = true;
      if (passwordInput) passwordInput.setAttribute('autocomplete', 'new-password');
    } else {
      if (authTitle) authTitle.textContent = 'Masuk ke akun Anda';
      if (authSubtitle) authSubtitle.textContent = 'Kelola keuangan Anda dengan aman bersama FinaGo.';
      if (authSubmit) authSubmit.textContent = 'Masuk';
      if (authSwitchText) authSwitchText.textContent = 'Belum punya akun?';
      if (authSwitchBtn) authSwitchBtn.textContent = 'Daftar sekarang';
      if (nameGroup) nameGroup.style.display = 'none';
      if (nameInput) nameInput.required = false;
      if (passwordInput) passwordInput.setAttribute('autocomplete', 'current-password');
    }

    // Reset password visibility
    if (passwordInput) passwordInput.type = 'password';
    if (passwordToggle) passwordToggle.setAttribute('aria-label', 'Tampilkan kata sandi');
  }

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-auth-tab');
      setAuthMode(mode);
    });
  });

  if (authSwitchBtn) {
    authSwitchBtn.addEventListener('click', () => {
      setAuthMode(authMode === 'login' ? 'register' : 'login');
    });
  }

  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', () => {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      passwordToggle.setAttribute('aria-label', isHidden ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  }

  function showFieldError(input, errorEl, message) {
    if (errorEl) errorEl.textContent = message;
    if (input) input.classList.add('has-error');
  }

  function clearFieldError(input, errorEl) {
    if (errorEl) errorEl.textContent = '';
    if (input) input.classList.remove('has-error');
  }

  // Realtime field cleanup
  if (nameInput) nameInput.addEventListener('input', () => clearFieldError(nameInput, errorName));
  if (emailInput) emailInput.addEventListener('input', () => clearFieldError(emailInput, errorEmail));
  if (passwordInput) passwordInput.addEventListener('input', () => clearFieldError(passwordInput, errorPassword));

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearAuthErrors();

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const passVal = passwordInput ? passwordInput.value : '';

      let ok = true;

      if (authMode === 'register') {
        if (nameVal.length < 2) {
          showFieldError(nameInput, errorName, 'Nama lengkap minimal 2 karakter.');
          ok = false;
        }
      }

      if (!emailVal) {
        showFieldError(emailInput, errorEmail, 'Email wajib diisi.');
        ok = false;
      } else if (!isValidEmail(emailVal)) {
        showFieldError(emailInput, errorEmail, 'Format email tidak valid.');
        ok = false;
      }

      if (!passVal) {
        showFieldError(passwordInput, errorPassword, 'Kata sandi wajib diisi.');
        ok = false;
      } else if (passVal.length < 8) {
        showFieldError(passwordInput, errorPassword, 'Kata sandi minimal 8 karakter.');
        ok = false;
      }

      if (!ok) {
        if (authFeedback) {
          authFeedback.textContent = 'Periksa kembali data yang Anda masukkan.';
          authFeedback.className = 'form-feedback error';
        }
        return;
      }

      // Simulated success (no backend)
      const successMsg = authMode === 'register'
        ? 'Pendaftaran berhasil! Selamat datang di FinaGo.'
        : 'Berhasil masuk. Selamat datang kembali di FinaGo.';

      if (authFeedback) {
        authFeedback.textContent = successMsg;
        authFeedback.className = 'form-feedback';
      }

      showToast(successMsg, 'success');

      // Close modal after a short delay so the user sees confirmation
      window.setTimeout(() => {
        const modal = $('#modal-auth');
        if (modal && modal.classList.contains('show')) {
          closeModal(modal);
        }
        authForm.reset();
        clearAuthErrors();
      }, 900);
    });
  }

  // Expose mode setter for other flows
  window.__finagoSetAuthMode = setAuthMode;
})();
