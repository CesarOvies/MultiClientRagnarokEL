import { t } from './i18n.js';

export const DEFAULT_CONFIG = Object.freeze({
  username: 'ragnarok2',
  computerName: '',
  password: '',
  originPath: 'C:\\Program Files (x86)\\XD\\ROLauncher',
  destPath: 'C:\\Program Files (x86)\\XD\\ROLauncher(2)',
  createUser: true,
  createTask: true
});

const SUBFOLDERS = ['download', 'en-US', 'es-ES', 'pt-BR', 'res', 'zh-CN'];

// Windows SAM forbids \ / " [ ] : ; | = , + * ? < > @ and ASCII control chars
const INVALID_USERNAME_RE = /[\\/"[\]:;|=,+*?<>@\x00-\x1f]/;
const WINDOWS_PATH_RE = /^[A-Za-z]:\\[^<>:"/|?*\r\n\x00-\x1f]+$/;
const COMPUTER_NAME_RE = /^[A-Za-z0-9-]{1,15}$/;

export function normalizeWindowsPath(rawPath) {
  if (typeof rawPath !== 'string') return '';
  let normalized = rawPath.trim();
  if (
    (normalized.startsWith('"') && normalized.endsWith('"')) ||
    (normalized.startsWith("'") && normalized.endsWith("'"))
  ) {
    normalized = normalized.slice(1, -1).trim();
  }
  normalized = normalized.replace(/\//g, '\\');
  while (normalized.length > 3 && normalized.endsWith('\\')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

export function validateWindowsPath(rawPath) {
  const path = normalizeWindowsPath(rawPath);
  if (!path || path.length <= 3) return false;
  if (path.includes('\\\\')) return false;
  return WINDOWS_PATH_RE.test(path);
}

export function validateUsername(rawUsername) {
  if (typeof rawUsername !== 'string') return false;
  const username = rawUsername.trim();
  if (username.length === 0 || username.length > 20) return false;
  if (username.startsWith('.') || username.endsWith('.')) return false;
  return !INVALID_USERNAME_RE.test(username);
}

export function validateComputerName(rawComputerName) {
  if (typeof rawComputerName !== 'string') return true;
  const trimmed = rawComputerName.trim();
  if (trimmed.length === 0) return true;
  return COMPUTER_NAME_RE.test(trimmed);
}

export function validatePassword(rawPassword, required) {
  if (typeof rawPassword !== 'string') return !required;
  if (/["\r\n\x00]/.test(rawPassword)) return false;
  if (required && rawPassword.length === 0) return false;
  return true;
}

export function validateConfig(cfg) {
  const errors = [];
  const origin = normalizeWindowsPath(cfg?.originPath);
  const dest = normalizeWindowsPath(cfg?.destPath);
  const username = (cfg?.username ?? '').trim();
  const computerName = (cfg?.computerName ?? '').trim();
  const password = cfg?.password ?? '';
  const createUser = Boolean(cfg?.createUser);
  const createTask = Boolean(cfg?.createTask);
  const passwordRequired = createUser || createTask;

  if (!validateUsername(username)) errors.push('username');
  if (!validateComputerName(computerName)) errors.push('computerName');
  if (!validatePassword(password, passwordRequired)) errors.push('password');
  if (!validateWindowsPath(origin)) errors.push('originPath');
  if (!validateWindowsPath(dest)) {
    errors.push('destPath');
  } else if (origin && origin.toLowerCase() === dest.toLowerCase()) {
    errors.push('destPath');
  } else if (origin && (dest.toLowerCase().startsWith(`${origin.toLowerCase()}\\ro_win_data`) || origin.toLowerCase().startsWith(`${dest.toLowerCase()}\\ro_win_data`))) {
    errors.push('destPath');
  }

  return {
    valid: errors.length === 0,
    errors,
    normalized: {
      username,
      computerName,
      password,
      originPath: origin,
      destPath: dest,
      createUser,
      createTask
    }
  };
}

/**
 * Escapes `%` as `%%` for values placed inside `set "VAR=..."` (no delayed expansion).
 */
export function escapeBatchQuoted(value) {
  return String(value ?? '').replace(/%/g, '%%');
}

/**
 * Escapes batch metacharacters for unquoted `echo` lines.
 * When `inBlock` is true, also escapes `(` and `)` so they cannot close an `if (...)` / `for (...)` block.
 */
export function escapeBatchEcho(value, inBlock = false) {
  let escaped = String(value ?? '')
    .replace(/\^/g, '^^')
    .replace(/%/g, '%%')
    .replace(/[&|<>]/g, '^$&');
  if (inBlock) {
    escaped = escaped.replace(/[()]/g, '^$&');
  }
  return escaped;
}

/**
 * Escapes a Windows path embedded inside:
 * runas ... "powershell ... \"Start-Process -FilePath '<PATH>' ...\""
 * Inside `runas` outer quotes, cmd.exe sees `\"` as starting an unquoted span,
 * so cmd metacharacters (^ & | < >), batch `%`, and PowerShell single quotes (') must be escaped.
 */
export function escapeRunasPowershellPath(value) {
  return String(value ?? '')
    .replace(/'/g, "''")
    .replace(/%/g, '%%')
    .replace(/\^/g, '^^')
    .replace(/[&|<>]/g, '^$&');
}

export function sanitizeFilenamePart(value) {
  const cleaned = String(value ?? '')
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'ragnarok2';
}

export function generateScripts(rawConfig, lang = 'pt-BR') {
  const { valid, errors, normalized } = validateConfig(rawConfig);
  if (!valid) {
    throw new Error(`Invalid configuration fields: ${errors.join(', ')}`);
  }

  const {
    username,
    computerName,
    password,
    originPath,
    destPath,
    createUser,
    createTask
  } = normalized;

  const escOrigin = escapeBatchQuoted(originPath);
  const escDest = escapeBatchQuoted(destPath);
  const escUser = escapeBatchQuoted(username);
  const escPassword = escapeBatchQuoted(password);
  const pcPrefix = computerName ? escapeBatchQuoted(computerName) : '%COMPUTERNAME%';
  const needPassword = createUser || createTask;
  const safeFileUser = sanitizeFilenamePart(username);

  const setupLines = [
    '@echo off',
    'chcp 65001 >nul',
    'setlocal',
    '',
    'net session >nul 2>&1',
    'if %errorlevel% neq 0 (',
    `    echo ${escapeBatchEcho(t('batAdminErr', null, lang), true)}`,
    '    pause',
    '    exit /b 1',
    ')',
    '',
    `set "ORIGEM=${escOrigin}"`,
    `set "DESTINO=${escDest}"`,
    `set "USUARIO=${escUser}"`,
    `set "PC_PREFIX=${pcPrefix}"`
  ];

  if (needPassword) {
    setupLines.push(`set "SENHA=${escPassword}"`);
  }

  if (createUser) {
    setupLines.push(
      '',
      `echo ${escapeBatchEcho(t('batCreatingUser', null, lang))}`,
      'net user "%USUARIO%" "%SENHA%" /add',
      'set "ADMIN_GROUP=Administradores"',
      'for /f "usebackq delims=" %%G in (`powershell -NoProfile -Command "(New-Object System.Security.Principal.SecurityIdentifier(\'S-1-5-32-544\')).Translate([System.Security.Principal.NTAccount]).Value.Split(\'\\\\\')[-1]"`) do set "ADMIN_GROUP=%%G"',
      'net localgroup "%ADMIN_GROUP%" "%USUARIO%" /add'
    );
  }

  setupLines.push(
    '',
    'if not exist "%DESTINO%" mkdir "%DESTINO%"',
    '',
    `echo ${escapeBatchEcho(t('batCopyingFiles', null, lang))}`,
    'robocopy "%ORIGEM%" "%DESTINO%" /LEV:1 /R:1 /W:1',
    `for %%D in (${SUBFOLDERS.join(' ')}) do (`,
    '    if exist "%ORIGEM%\\%%D" robocopy "%ORIGEM%\\%%D" "%DESTINO%\\%%D" /E /R:1 /W:1',
    ')',
    '',
    `echo ${escapeBatchEcho(t('batApplyingPerms', null, lang))}`,
    'icacls "%DESTINO%" /grant "%USUARIO%":(OI)(CI)F /T',
    '',
    `echo ${escapeBatchEcho(t('batCreatingJunction', null, lang))}`,
    'if not exist "%DESTINO%\\ro_win_Data" (',
    '    mklink /J "%DESTINO%\\ro_win_Data" "%ORIGEM%\\ro_win_Data"',
    ')'
  );

  if (createTask) {
    setupLines.push(
      '',
      `echo ${escapeBatchEcho(t('batCreatingTask', null, lang))}`,
      'schtasks /create /tn "Ragnarok_%USUARIO%" /tr "\\"%DESTINO%\\GameLauncher.exe\\"" /sc once /st 00:00 /ru "%PC_PREFIX%\\%USUARIO%" /rp "%SENHA%" /rl HIGHEST /f'
    );
  }

  setupLines.push(
    '',
    'echo.',
    `echo ${escapeBatchEcho(t('batDone', null, lang))}`,
    'pause',
    ''
  );

  const runasExePath = escapeRunasPowershellPath(`${destPath}\\GameLauncher.exe`);
  const runasWorkDir = escapeRunasPowershellPath(destPath);
  const runasUser = computerName ? escapeBatchQuoted(computerName) : '%COMPUTERNAME%';

  const launcherLines = [
    '@echo off',
    'chcp 65001 >nul'
  ];

  if (createTask) {
    launcherLines.push(
      `:: ${t('batLauncherCommentTask', null, lang)}`,
      `schtasks /run /tn "Ragnarok_${escUser}" >nul 2>&1`,
      'if %errorlevel% equ 0 exit /b 0'
    );
  } else {
    launcherLines.push(`:: ${t('batLauncherCommentRunas', null, lang)}`);
  }

  launcherLines.push(
    `runas /user:${runasUser}\\${escUser} /savecred "powershell -NoProfile -WindowStyle Hidden -Command \\"Start-Process -FilePath '${runasExePath}' -WorkingDirectory '${runasWorkDir}' -Verb RunAs\\""`,
    'if %errorlevel% neq 0 pause',
    ''
  );

  return {
    setup: {
      filename: '1_Configurar_Instancia.bat',
      content: setupLines.join('\r\n')
    },
    launcher: {
      filename: `2_Abrir_Ragnarok_${safeFileUser}.bat`,
      content: launcherLines.join('\r\n')
    }
  };
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const KEYWORDS_RE = /\b(echo|set|setlocal|if|not|exist|mkdir|robocopy|for|in|do|mklink|icacls|net|user|localgroup|schtasks|runas|powershell|pause|exit|chcp|equ|neq|Start-Process)\b/gi;

function highlightBatchCodeSegment(escapedSegment) {
  const tokenPattern = /(&quot;[\s\S]*?&quot;|%%[A-Za-z0-9_]+|%[A-Za-z0-9_]+%|(?<=\s)\/[A-Za-z0-9:?]+|^\s*@?echo\b|\b(?:echo|set|setlocal|if|not|exist|mkdir|robocopy|for|in|do|mklink|icacls|net|user|localgroup|schtasks|runas|powershell|pause|exit|chcp|equ|neq|Start-Process)\b)/gi;
  return escapedSegment.replace(tokenPattern, (match) => {
    if (match.startsWith('&quot;')) {
      const innerHighlighted = match.replace(/(%%[A-Za-z0-9_]+|%[A-Za-z0-9_]+%)/g, '<span class="tok-var">$1</span>');
      return `<span class="tok-str">${innerHighlighted}</span>`;
    }
    if (match.startsWith('%')) {
      return `<span class="tok-var">${match}</span>`;
    }
    if (match.startsWith('/')) {
      return `<span class="tok-flag">${match}</span>`;
    }
    if (KEYWORDS_RE.test(match) || match.trim().toLowerCase() === '@echo') {
      KEYWORDS_RE.lastIndex = 0;
      return `<span class="tok-kw">${match}</span>`;
    }
    return match;
  });
}

export function highlightBatch(scriptText) {
  const lines = String(scriptText ?? '').split(/\r?\n/);
  return lines
    .map((line) => {
      const trimmed = line.trimStart();
      if (trimmed.startsWith('::') || /^rem\b/i.test(trimmed)) {
        return `<span class="tok-comment">${escapeHtml(line)}</span>`;
      }
      if (trimmed.startsWith('@echo off')) {
        return `<span class="tok-kw">${escapeHtml(line)}</span>`;
      }
      return highlightBatchCodeSegment(escapeHtml(line));
    })
    .join('\n');
}
