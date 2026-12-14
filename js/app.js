import {
  applyTranslations,
  getCurrentLanguage,
  getInitialLanguage,
  setLanguage,
  t
} from './i18n.js';
import {
  DEFAULT_CONFIG,
  generateScripts,
  highlightBatch,
  normalizeWindowsPath
} from './generator.js';
import { initFormValidation } from './validation.js';
import { createToastManager } from './toast.js';
import './site-footer.js';

const form = document.getElementById('generator-form');
const langSelect = document.getElementById('lang-select');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('toggle-password');
const passwordHintEl = document.getElementById('password-hint');
const originInput = document.getElementById('origin-path');
const destInput = document.getElementById('dest-path');
const pasteOriginBtn = document.getElementById('paste-origin');
const pasteDestBtn = document.getElementById('paste-dest');
const resetBtn = document.getElementById('reset-btn');

const setupFilenameEl = document.getElementById('setup-filename');
const launcherFilenameEl = document.getElementById('launcher-filename');
const setupCodeEl = document.getElementById('setup-code');
const launcherCodeEl = document.getElementById('launcher-code');
const copySetupBtn = document.getElementById('copy-setup');
const copyLauncherBtn = document.getElementById('copy-launcher');
const downloadSetupBtn = document.getElementById('download-setup');
const downloadLauncherBtn = document.getElementById('download-launcher');

const toastRegion = document.getElementById('toast-region');
const toastAnnouncer = document.getElementById('toast-announcer');

const scriptActionButtons = [
  copySetupBtn,
  copyLauncherBtn,
  downloadSetupBtn,
  downloadLauncherBtn
];

let lastGeneratedConfig = null;
let currentScripts = {
  setup: { filename: '1_Configurar_Instancia.bat', content: '' },
  launcher: { filename: '2_Abrir_Ragnarok_ragnarok2.bat', content: '' }
};

const validator = initFormValidation(form);
const toast = createToastManager(toastRegion, toastAnnouncer);

function readFormConfig() {
  return {
    username: form.elements.namedItem('username').value,
    computerName: form.elements.namedItem('computerName').value,
    password: form.elements.namedItem('password').value,
    originPath: form.elements.namedItem('originPath').value,
    destPath: form.elements.namedItem('destPath').value,
    createUser: form.elements.namedItem('createUser').checked,
    createTask: form.elements.namedItem('createTask').checked
  };
}

function updatePasswordHint() {
  const cfg = readFormConfig();
  const needPassword = cfg.createUser || cfg.createTask;
  passwordHintEl.textContent = needPassword ? t('passwordHint') : t('passwordHintOptional');
}

function setScriptActionsEnabled(enabled) {
  for (const btn of scriptActionButtons) {
    if (enabled) {
      btn.removeAttribute('aria-disabled');
    } else {
      btn.setAttribute('aria-disabled', 'true');
    }
  }
}

function clearGeneratedScripts() {
  lastGeneratedConfig = null;
  currentScripts = {
    setup: { filename: '1_Configurar_Instancia.bat', content: '' },
    launcher: { filename: '2_Abrir_Ragnarok_ragnarok2.bat', content: '' }
  };
  setupFilenameEl.textContent = currentScripts.setup.filename;
  launcherFilenameEl.textContent = currentScripts.launcher.filename;
  setupCodeEl.textContent = '';
  launcherCodeEl.textContent = '';
  setScriptActionsEnabled(false);
}

function renderGeneratedScripts(cfg, showToast = false) {
  const scripts = generateScripts(cfg, getCurrentLanguage());
  currentScripts = scripts;

  setupFilenameEl.textContent = scripts.setup.filename;
  launcherFilenameEl.textContent = scripts.launcher.filename;
  setupCodeEl.innerHTML = highlightBatch(scripts.setup.content);
  launcherCodeEl.innerHTML = highlightBatch(scripts.launcher.content);
  setScriptActionsEnabled(true);

  if (showToast) {
    toast.show(t('toastGenerated'), 'success');
  }
}

async function pastePathInto(input, triggerBtn) {
  if (!navigator.clipboard?.readText) {
    toast.show(t('toastPasteDenied'), 'error', triggerBtn);
    input.focus();
    return;
  }

  try {
    const raw = await navigator.clipboard.readText();
    const normalized = normalizeWindowsPath(raw);
    if (!normalized) {
      toast.show(t('toastPasteEmpty'), 'info', triggerBtn);
      return;
    }
    input.value = normalized;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    validator.revalidate();
    input.focus();
    toast.show(t('toastPasted'), 'success', triggerBtn);
  } catch {
    toast.show(t('toastPasteDenied'), 'error', triggerBtn);
    input.focus();
  }
}

function normalizeOnDirectPaste(event) {
  const pasted = event.clipboardData?.getData('text/plain');
  if (typeof pasted !== 'string' || !pasted.trim()) return;
  event.preventDefault();
  const normalized = normalizeWindowsPath(pasted);
  const input = event.currentTarget;
  input.value = normalized;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  validator.revalidate();
}

async function copyScript(which, triggerBtn) {
  const scriptObj = currentScripts[which];
  if (triggerBtn.getAttribute('aria-disabled') === 'true' || !scriptObj?.content) return;

  let copied = false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(scriptObj.content);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const temp = document.createElement('textarea');
    temp.value = scriptObj.content;
    temp.setAttribute('readonly', '');
    temp.className = 'visually-hidden';
    document.body.append(temp);
    temp.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    temp.remove();
  }

  if (copied) {
    const labelSpan = triggerBtn.querySelector('span');
    if (labelSpan) labelSpan.textContent = t('copiedBtn');
    triggerBtn.dataset.copied = 'true';
    setTimeout(() => {
      if (labelSpan) labelSpan.textContent = t('copyBtn');
      delete triggerBtn.dataset.copied;
    }, 1800);
    toast.show(t('toastCopied', { file: scriptObj.filename }), 'success', triggerBtn);
  } else {
    toast.show(t('toastCopyFail'), 'error', triggerBtn);
  }
}

function downloadScript(which, triggerBtn) {
  const scriptObj = currentScripts[which];
  if (triggerBtn.getAttribute('aria-disabled') === 'true' || !scriptObj?.content) return;

  // UTF-8 without BOM so cmd.exe + chcp 65001 parses @echo off cleanly
  const blob = new Blob([scriptObj.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = scriptObj.filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.show(t('toastDownloaded', { file: scriptObj.filename }), 'success', triggerBtn);
}

function initAccordionControls() {
  const toggleBtn = document.querySelector('[command="--toggle-all"]');
  const accordion = document.getElementById('howto-accordion');
  if (!toggleBtn || !accordion) return;

  const runToggle = (expand) => {
    for (const details of accordion.querySelectorAll(':scope > details')) {
      details.open = expand;
    }
  };

  if (Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement')) {
    document.addEventListener('command', (event) => {
      if (event.command !== '--toggle-all') return;
      const expand = event.source.getAttribute('aria-expanded') !== 'true';
      runToggle(expand);
    }, { capture: true });
  } else {
    toggleBtn.addEventListener('click', () => {
      const expand = toggleBtn.getAttribute('aria-expanded') !== 'true';
      runToggle(expand);
    });
  }

  document.addEventListener('toggle', (event) => {
    if (!event.target.matches('#howto-accordion > details')) return;
    const items = accordion.querySelectorAll(':scope > details');
    toggleBtn.setAttribute('aria-expanded', String([...items].every((d) => d.open)));
  }, { capture: true });
}

function applyLanguageAndSync(lang) {
  setLanguage(lang);
  applyTranslations(document, lang);
  updatePasswordHint();
  const isShown = passwordInput.type === 'text';
  togglePasswordBtn.setAttribute('aria-label', t(isShown ? 'hidePasswordLabel' : 'showPasswordLabel'));
  if (lastGeneratedConfig) {
    renderGeneratedScripts(lastGeneratedConfig, false);
  }
}

togglePasswordBtn.addEventListener('click', () => {
  const show = passwordInput.type === 'password';
  passwordInput.type = show ? 'text' : 'password';
  togglePasswordBtn.setAttribute('aria-pressed', String(show));
  togglePasswordBtn.setAttribute('aria-label', t(show ? 'hidePasswordLabel' : 'showPasswordLabel'));
});

pasteOriginBtn.addEventListener('click', () => pastePathInto(originInput, pasteOriginBtn));
pasteDestBtn.addEventListener('click', () => pastePathInto(destInput, pasteDestBtn));
originInput.addEventListener('paste', normalizeOnDirectPaste);
destInput.addEventListener('paste', normalizeOnDirectPaste);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const firstInvalid = validator.revalidate();
  if (firstInvalid) {
    firstInvalid.focus();
    toast.show(t('toastFormError'), 'error');
    return;
  }
  const cfg = readFormConfig();
  lastGeneratedConfig = cfg;
  renderGeneratedScripts(cfg, true);
});

form.addEventListener('change', (event) => {
  if (event.target.type === 'checkbox') {
    updatePasswordHint();
  }
});

resetBtn.addEventListener('click', () => {
  form.elements.namedItem('username').value = DEFAULT_CONFIG.username;
  form.elements.namedItem('computerName').value = DEFAULT_CONFIG.computerName;
  form.elements.namedItem('password').value = DEFAULT_CONFIG.password;
  form.elements.namedItem('originPath').value = DEFAULT_CONFIG.originPath;
  form.elements.namedItem('destPath').value = DEFAULT_CONFIG.destPath;
  form.elements.namedItem('createUser').checked = DEFAULT_CONFIG.createUser;
  form.elements.namedItem('createTask').checked = DEFAULT_CONFIG.createTask;
  form.dispatchEvent(new Event('reset'));
  updatePasswordHint();
  clearGeneratedScripts();
  toast.show(t('toastReset'), 'info', resetBtn);
});

copySetupBtn.addEventListener('click', () => copyScript('setup', copySetupBtn));
copyLauncherBtn.addEventListener('click', () => copyScript('launcher', copyLauncherBtn));
downloadSetupBtn.addEventListener('click', () => downloadScript('setup', downloadSetupBtn));
downloadLauncherBtn.addEventListener('click', () => downloadScript('launcher', downloadLauncherBtn));

langSelect.addEventListener('change', (event) => {
  applyLanguageAndSync(event.target.value);
});

const initialLang = getInitialLanguage();
langSelect.value = initialLang;
initAccordionControls();
clearGeneratedScripts();
applyLanguageAndSync(initialLang);
