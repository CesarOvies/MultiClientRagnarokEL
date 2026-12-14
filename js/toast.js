import { t } from './i18n.js';

let polyfillLoaded = false;

function ensurePopoverSupport() {
  if (polyfillLoaded) return;
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    polyfillLoaded = true;
    import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {
      // Graceful degradation if offline and polyfill cannot load
    });
  }
}

export function createToastManager(regionEl, liveRegionEl) {
  ensurePopoverSupport();
  let toastSeq = 0;

  const announce = (text) => {
    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(text);
      return;
    }
    if (liveRegionEl) {
      liveRegionEl.textContent = '';
      requestAnimationFrame(() => {
        liveRegionEl.textContent = text;
      });
    }
  };

  const repositionToasts = () => {
    const openToasts = [...regionEl.querySelectorAll('.toast')];
    let offset = 0;
    for (let i = openToasts.length - 1; i >= 0; i -= 1) {
      const node = openToasts[i];
      node.style.setProperty('--toast-offset', `${offset}px`);
      offset += node.offsetHeight + 10;
    }
  };

  const show = (message, variant = 'info', triggerEl = null) => {
    toastSeq += 1;
    const toastId = `toast-item-${toastSeq}`;
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast toast--${variant}`;
    // Use setAttribute before polyfill upgrades; avoid IDL property
    toast.setAttribute('popover', 'manual');

    const textEl = document.createElement('span');
    textEl.className = 'toast__message';
    textEl.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast__close';
    closeBtn.setAttribute('popovertarget', toastId);
    closeBtn.setAttribute('popovertargetaction', 'hide');
    closeBtn.setAttribute('aria-label', t('toastClose'));
    closeBtn.textContent = '×';

    toast.append(textEl, closeBtn);
    regionEl.append(toast);

    let timerId = null;
    const clearTimer = () => {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    };

    const scheduleDismiss = () => {
      clearTimer();
      timerId = setTimeout(() => {
        if (toast.contains(document.activeElement)) return;
        dismiss(false);
      }, 4500);
    };

    const dismiss = (fromUser) => {
      clearTimer();
      if (typeof toast.hidePopover === 'function') {
        try {
          toast.hidePopover();
        } catch {
          // Ignore if already hidden
        }
      }
      if (fromUser && toast.contains(document.activeElement)) {
        const remaining = [...regionEl.querySelectorAll('.toast')].filter((el) => el !== toast);
        const nextBtn = remaining.at(-1)?.querySelector('.toast__close');
        if (nextBtn) {
          nextBtn.focus();
        } else if (triggerEl && typeof triggerEl.focus === 'function' && document.contains(triggerEl)) {
          triggerEl.focus();
        }
      }
      toast.remove();
      repositionToasts();
    };

    closeBtn.addEventListener('click', (event) => {
      event.preventDefault();
      dismiss(true);
    });

    toast.addEventListener('focusin', clearTimer);
    toast.addEventListener('focusout', () => {
      if (!toast.contains(document.activeElement)) {
        scheduleDismiss();
      }
    });

    if (typeof toast.showPopover === 'function') {
      try {
        toast.showPopover();
      } catch {
        toast.classList.add(':popover-open');
      }
    } else {
      toast.classList.add(':popover-open');
    }

    repositionToasts();
    announce(message);
    scheduleDismiss();
  };

  return { show };
}
