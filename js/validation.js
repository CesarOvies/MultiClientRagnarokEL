import { t } from './i18n.js';
import {
  normalizeWindowsPath,
  validateComputerName,
  validatePassword,
  validateUsername,
  validateWindowsPath
} from './generator.js';

/**
 * Accessible form validation synchronizing CSS :user-invalid with aria-invalid,
 * dynamic aria-describedby error linking, a polite live announcer, and a WeakMap fallback
 * for browsers lacking :user-invalid.
 */
export function initFormValidation(form) {
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.append(announcer);

  let announceTimer;
  let announcedField;
  const flagged = new WeakSet();
  const announced = new WeakSet();
  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports?.('selector(:user-invalid)');
  const fallbackDirty = new WeakMap();

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute('aria-label')}: `);
    });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const applyCustomConstraints = () => {
    const userEl = form.elements.namedItem('username');
    const pcEl = form.elements.namedItem('computerName');
    const passEl = form.elements.namedItem('password');
    const originEl = form.elements.namedItem('originPath');
    const destEl = form.elements.namedItem('destPath');
    const createUserEl = form.elements.namedItem('createUser');
    const createTaskEl = form.elements.namedItem('createTask');

    const needPassword = Boolean(createUserEl?.checked || createTaskEl?.checked);
    if (passEl) {
      passEl.required = needPassword;
      if (!validatePassword(passEl.value, needPassword)) {
        passEl.setCustomValidity(t('passwordError'));
      } else {
        passEl.setCustomValidity('');
      }
    }

    if (userEl) {
      userEl.setCustomValidity(validateUsername(userEl.value) ? '' : t('usernameError'));
    }

    if (pcEl) {
      pcEl.setCustomValidity(validateComputerName(pcEl.value) ? '' : t('computerNameError'));
    }

    if (originEl) {
      originEl.setCustomValidity(validateWindowsPath(originEl.value) ? '' : t('originError'));
    }

    if (destEl) {
      const originNorm = normalizeWindowsPath(originEl?.value || '');
      const destNorm = normalizeWindowsPath(destEl.value);
      let destValid = validateWindowsPath(destNorm);
      if (destValid && originNorm) {
        const oLow = originNorm.toLowerCase();
        const dLow = destNorm.toLowerCase();
        if (oLow === dLow || dLow.startsWith(`${oLow}\\ro_win_data`) || oLow.startsWith(`${dLow}\\ro_win_data`)) {
          destValid = false;
        }
      }
      destEl.setCustomValidity(destValid ? '' : t('destError'));
    }
  };

  const isFieldUserInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(':user-invalid');
    return el.classList.contains('user-invalid-fallback');
  };

  const updateFallbackState = (el) => {
    if (supportsUserInvalid) return;
    const isValid = el.validity.valid;
    el.classList.toggle('user-invalid-fallback', !isValid);
    el.classList.toggle('user-valid-fallback', isValid);
  };

  const syncAria = (el, announce = false) => {
    if (!el?.matches?.('input, select, textarea')) return;
    if (el.type === 'checkbox') return;
    applyCustomConstraints();

    const invalid = isFieldUserInvalid(el);
    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  applyCustomConstraints();
  form.querySelectorAll('input:not([type="checkbox"]), select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
    syncAria(el);
  });

  form.addEventListener('blur', (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.checkValidity) {
      const state = fallbackDirty.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      fallbackDirty.set(el, state);
      if (state.hasInteracted) updateFallbackState(el);
    }
    syncAria(el, true);
  }, true);

  form.addEventListener('input', (e) => {
    const el = e.target;
    applyCustomConstraints();
    if (!supportsUserInvalid && el.checkValidity) {
      const state = fallbackDirty.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      fallbackDirty.set(el, state);
      if (state.hasBlurred) updateFallbackState(el);
    }
    if (el.hasAttribute?.('aria-invalid')) syncAria(el);
  });

  form.addEventListener('change', (e) => {
    const el = e.target;
    applyCustomConstraints();
    if (el.type === 'checkbox') {
      const passEl = form.elements.namedItem('password');
      if (passEl) syncAria(passEl);
      return;
    }
    if (!supportsUserInvalid && el.checkValidity) {
      const state = fallbackDirty.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      fallbackDirty.set(el, state);
      if (state.hasBlurred) updateFallbackState(el);
    }
    syncAria(el, true);
  }, true);

  form.addEventListener('invalid', (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.checkValidity) {
      fallbackDirty.set(el, { hasInteracted: true, hasBlurred: true });
      updateFallbackState(el);
    }
    announced.add(el);
    syncAria(el);
  }, true);

  form.addEventListener('reset', () => {
    setTimeout(() => {
      applyCustomConstraints();
      form.querySelectorAll('input:not([type="checkbox"]), select, textarea').forEach((el) => {
        fallbackDirty.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        announced.delete(el);
        flagged.delete(el);
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
      });
    });
  });

  return {
    revalidate() {
      applyCustomConstraints();
      const firstInvalid = [...form.elements].find((el) => el.willValidate && !el.checkValidity());
      form.querySelectorAll('input:not([type="checkbox"])').forEach((el) => syncAria(el));
      return firstInvalid || null;
    }
  };
}
