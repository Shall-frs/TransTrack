(() => {
  const TRANSITION_MS = 220;
  const MAX_TOASTS = 2;

  let isNavigating = false;
  let activeModal = null;

  function ensureToastContainer() {
    let container = document.getElementById('tt-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'tt-toast-container';
      container.className = 'tt-toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  
  function showToast(message, type = 'info', duration = 2600) {
    if (!message) return;
    const container = ensureToastContainer();

    // Batasi toast agar tidak menumpuk memenuhi layar
    while (container.children.length >= MAX_TOASTS) {
      container.firstElementChild.remove();
    }

    const toast = document.createElement('div');
    toast.className = `tt-toast tt-toast--${type}`;
    toast.textContent = String(message);
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    const hideTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 220);
    }, duration);

    toast.addEventListener('click', () => {
      clearTimeout(hideTimer);
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 220);
    });
  }

  function removeExistingModal() {
    if (activeModal) {
      activeModal.remove();
      activeModal = null;
    }
  }

  function showPopup(optionsOrTitle, messageArg, typeArg = 'warning') {
    const opts =
      typeof optionsOrTitle === 'object' && optionsOrTitle !== null
        ? optionsOrTitle
        : {
            title: optionsOrTitle || 'Informasi',
            message: messageArg || '',
            type: typeArg,
            buttonText: 'Mengerti',
          };

    const {
      title = 'Informasi',
      message = '',
      type = 'warning',
      buttonText = 'Mengerti',
      onClose = null,
    } = opts;

    removeExistingModal();

    const backdrop = document.createElement('div');
    backdrop.className = 'tt-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    const iconSvg =
      type === 'success'
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>`;

    backdrop.innerHTML = `
      <div class="tt-modal-card">
        <div class="tt-modal-icon ${type === 'success' ? 'success' : ''}">${iconSvg}</div>
        <div class="tt-modal-title"></div>
        <div class="tt-modal-message"></div>
        <button type="button" class="tt-modal-btn"></button>
      </div>
    `;

    backdrop.querySelector('.tt-modal-title').textContent = title;
    backdrop.querySelector('.tt-modal-message').textContent = message;

    const btn = backdrop.querySelector('.tt-modal-btn');
    btn.textContent = buttonText;

    const closeModal = () => {
      backdrop.classList.remove('show');
      setTimeout(() => {
        if (backdrop.parentNode) backdrop.remove();
        if (activeModal === backdrop) activeModal = null;
        if (typeof onClose === 'function') onClose();
      }, 220);
    };

    btn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    document.body.appendChild(backdrop);
    activeModal = backdrop;

    requestAnimationFrame(() => {
      backdrop.classList.add('show');
      btn.focus();
    });
  }

  function getTransitionOverlay() {
    let overlay = document.getElementById('tt-route-transition');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'tt-route-transition';
      overlay.className = 'tt-route-transition';
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  function navigateWithTransition(callback) {
    if (typeof callback !== 'function') return;

    const overlay = getTransitionOverlay();
    if (isNavigating) {
      // Jangan blokir navigasi berikutnya jika user klik cepat
      try {
        callback();
      } finally {
        overlay.classList.remove('active');
        isNavigating = false;
      }
      return;
    }

    isNavigating = true;
    overlay.classList.add('active');

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      try {
        callback();
      } finally {
        requestAnimationFrame(() => {
          overlay.classList.remove('active');
          setTimeout(() => {
            isNavigating = false;
          }, 120);
        });
      }
    };

    const timer = setTimeout(finish, TRANSITION_MS);
    overlay.addEventListener(
      'transitionend',
      () => {
        clearTimeout(timer);
        finish();
      },
      { once: true }
    );
  }

  function validateEmailOrPhone(value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) {
      return {
        valid: false,
        title: 'Data Belum Diisi',
        message: 'Masukkan email (@gmail.com) atau nomor telepon yang valid.',
      };
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const digits = trimmed.replace(/\D/g, '');
    const isPhone = digits.length >= 9 && digits.length <= 15;

    if (!isEmail && !isPhone) {
      return {
        valid: false,
        title: 'Format Tidak Valid',
        message: 'Gunakan email aktif (contoh: nama@gmail.com) atau nomor telepon 9–15 digit.',
      };
    }

    return { valid: true, value: trimmed };
  }
  

  // Expose langsung (tidak nunggu DOMContentLoaded agar modul lain aman)
  window.showToast = showToast;
  window.showPopup = showPopup;
  window.navigateWithTransition = navigateWithTransition;
  window.validateEmailOrPhone = validateEmailOrPhone;

  // Watchdog: bersihkan overlay nyangkut jika ada error di luar
  window.addEventListener('error', () => {
    isNavigating = false;
    document.getElementById('tt-route-transition')?.classList.remove('active');
  });
})();