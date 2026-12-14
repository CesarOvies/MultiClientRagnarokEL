import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  DEFAULT_CONFIG,
  escapeBatchEcho,
  escapeBatchQuoted,
  escapeHtml,
  escapeRunasPowershellPath,
  generateScripts,
  highlightBatch,
  normalizeWindowsPath,
  validateConfig
} from '../js/generator.js';
import { SUPPORTED_LANGS, translations } from '../js/i18n.js';

test('default config generates valid CRLF UTF-8 scripts with SID lookup and no block around runas', () => {
  const result = generateScripts({
    ...DEFAULT_CONFIG,
    password: 'MySafePass123'
  }, 'pt-BR');

  assert.equal(result.setup.filename, '1_Configurar_Instancia.bat');
  assert.equal(result.launcher.filename, '2_Abrir_Ragnarok_ragnarok2.bat');

  // CRLF endings and no UTF-8 BOM
  assert.ok(result.setup.content.includes('\r\n'));
  assert.ok(result.launcher.content.includes('\r\n'));
  assert.ok(!result.setup.content.startsWith('\uFEFF'));
  assert.ok(!result.launcher.content.startsWith('\uFEFF'));

  // Setup essentials
  assert.match(result.setup.content, /chcp 65001 >nul/);
  assert.match(result.setup.content, /net session >nul 2>&1/);
  assert.match(result.setup.content, /S-1-5-32-544/);
  assert.match(result.setup.content, /robocopy "%ORIGEM%" "%DESTINO%" \/LEV:1 \/R:1 \/W:1/);
  assert.match(result.setup.content, /mklink \/J "%DESTINO%\\ro_win_Data" "%ORIGEM%\\ro_win_Data"/);
  assert.match(result.setup.content, /icacls "%DESTINO%" \/grant "%USUARIO%":\(OI\)\(CI\)F \/T/);
  assert.match(result.setup.content, /schtasks \/create \/tn "Ragnarok_%USUARIO%"/);

  // Launcher must exit on success rather than wrapping runas in if (...) block
  assert.match(result.launcher.content, /schtasks \/run \/tn "Ragnarok_ragnarok2" >nul 2>&1/);
  assert.match(result.launcher.content, /if %errorlevel% equ 0 exit \/b 0/);
  assert.doesNotMatch(result.launcher.content, /if %errorlevel% neq 0 \(/);
  assert.match(result.launcher.content, /WorkingDirectory 'C:\\Program Files \(x86\)\\XD\\ROLauncher\(2\)'/);
});

test('escapes special batch and PowerShell characters safely', () => {
  assert.equal(escapeBatchQuoted('100%safe(pass)!'), '100%%safe(pass)!');
  assert.equal(
    escapeBatchEcho('a & b | c < d > e %f% ^g (h)'),
    'a ^& b ^| c ^< d ^> e %%f%% ^^g (h)'
  );
  assert.equal(escapeBatchEcho('a (b -> c)', true), 'a ^(b -^> c^)');
  assert.equal(
    escapeRunasPowershellPath("D:\\O'Brien & Co\\RO(2)\\100%"),
    "D:\\O''Brien ^& Co\\RO(2)\\100%%"
  );

  const result = generateScripts({
    ...DEFAULT_CONFIG,
    password: 'P@ss%word(1)&!^$'
  }, 'en-US');

  assert.match(result.setup.content, /set "SENHA=P@ss%%word\(1\)&!\^\$"/);

  // Double quote in password must fail validation
  const bad = validateConfig({ ...DEFAULT_CONFIG, password: 'bad"pass' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.includes('password'));
});

test('escapes apostrophes and ampersands in destination paths for runas PowerShell', () => {
  const result = generateScripts({
    ...DEFAULT_CONFIG,
    password: 'Pass123',
    originPath: "D:\\O'Brien & Games\\RO\\",
    destPath: "D:\\O'Brien & Games\\RO(2)\\"
  }, 'es');

  assert.match(result.setup.content, /set "ORIGEM=D:\\O'Brien & Games\\RO"/);
  assert.match(result.setup.content, /set "DESTINO=D:\\O'Brien & Games\\RO\(2\)"/);
  assert.match(
    result.launcher.content,
    /Start-Process -FilePath 'D:\\O''Brien \^& Games\\RO\(2\)\\GameLauncher\.exe' -WorkingDirectory 'D:\\O''Brien \^& Games\\RO\(2\)' -Verb RunAs/
  );
});

test('respects optional toggles and allows empty password when both are disabled', () => {
  const result = generateScripts({
    ...DEFAULT_CONFIG,
    password: '',
    createUser: false,
    createTask: false
  }, 'en-US');

  assert.doesNotMatch(result.setup.content, /set "SENHA=/);
  assert.doesNotMatch(result.setup.content, /net user/);
  assert.doesNotMatch(result.setup.content, /schtasks \/create/);
  assert.doesNotMatch(result.launcher.content, /schtasks \/run/);
  assert.match(result.launcher.content, /runas \/user:%COMPUTERNAME%\\ragnarok2 \/savecred/);
});

test('uses custom computerName when provided and %COMPUTERNAME% when empty', () => {
  const custom = generateScripts({
    ...DEFAULT_CONFIG,
    computerName: 'GAMING-PC',
    password: 'Pass123'
  });
  assert.match(custom.setup.content, /set "PC_PREFIX=GAMING-PC"/);
  assert.match(custom.launcher.content, /runas \/user:GAMING-PC\\ragnarok2/);

  const auto = generateScripts({
    ...DEFAULT_CONFIG,
    computerName: '',
    password: 'Pass123'
  });
  assert.match(auto.setup.content, /set "PC_PREFIX=%COMPUTERNAME%"/);
  assert.match(auto.launcher.content, /runas \/user:%COMPUTERNAME%\\ragnarok2/);
});

test('rejects invalid paths, identical origin/dest, and invalid Windows usernames', () => {
  assert.equal(normalizeWindowsPath(' C:/Games/RO/// '), 'C:\\Games\\RO');
  assert.equal(
    normalizeWindowsPath('"C:\\Program Files (x86)\\XD\\ROLauncher\\"'),
    'C:\\Program Files (x86)\\XD\\ROLauncher'
  );
  assert.equal(
    validateConfig({
      ...DEFAULT_CONFIG,
      password: 'x',
      originPath: '"C:\\Program Files (x86)\\XD\\ROLauncher\\"'
    }).valid,
    true
  );

  assert.equal(validateConfig({ ...DEFAULT_CONFIG, password: 'x', destPath: DEFAULT_CONFIG.originPath }).valid, false);
  assert.equal(validateConfig({ ...DEFAULT_CONFIG, password: 'x', destPath: 'C:\\Program Files (x86)\\XD\\ROLauncher\\ro_win_Data\\sub' }).valid, false);
  assert.equal(validateConfig({ ...DEFAULT_CONFIG, password: 'x', originPath: 'relative/path' }).valid, false);
  assert.equal(validateConfig({ ...DEFAULT_CONFIG, password: 'x', username: 'bad/user' }).valid, false);
  assert.equal(validateConfig({ ...DEFAULT_CONFIG, password: 'x', username: 'a'.repeat(21) }).valid, false);
  assert.equal(validateConfig({ ...DEFAULT_CONFIG, password: 'x', computerName: 'INVALID PC!' }).valid, false);
});

test('highlightBatch safely escapes HTML and XSS payloads', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  const highlighted = highlightBatch(':: <img src=x onerror=alert(1)>\r\nset "A=<script>"');
  assert.doesNotMatch(highlighted, /<script>|<img/i);
  assert.match(highlighted, /&lt;script&gt;/);
  assert.match(highlighted, /&lt;img src=x onerror=alert\(1\)&gt;/);
});

test('i18n dictionary maintains 100% key parity across pt-BR, en-US, and es', () => {
  const baseKeys = Object.keys(translations['pt-BR']).sort();
  for (const lang of SUPPORTED_LANGS) {
    const keys = Object.keys(translations[lang]).sort();
    assert.deepEqual(keys, baseKeys, `Key mismatch for language ${lang}`);
    for (const key of keys) {
      assert.equal(typeof translations[lang][key], 'string');
      assert.ok(translations[lang][key].trim().length > 0, `Empty translation for ${lang}.${key}`);
    }
  }
});

test('setup admin error block has no unescaped cmd metacharacters and icacls runs before mklink /J', () => {
  for (const lang of SUPPORTED_LANGS) {
    const result = generateScripts({
      ...DEFAULT_CONFIG,
      password: 'MySafePass123'
    }, lang);

    const blockMatch = result.setup.content.match(/if %errorlevel% neq 0 \(\r?\n([\s\S]*?)\r?\n\)/);
    assert.ok(blockMatch, `Missing admin check block for ${lang}`);
    const bodyLines = blockMatch[1].split(/\r?\n/);
    for (const line of bodyLines) {
      assert.doesNotMatch(
        line,
        /(?<!\^)[&|<>()]/,
        `Unescaped cmd metacharacter in ${lang} admin check block: ${line}`
      );
    }

    assert.ok(
      result.setup.content.indexOf('icacls ') < result.setup.content.indexOf('mklink /J'),
      `icacls must run before mklink /J for ${lang}`
    );

    assert.match(result.launcher.content, /\r\nif %errorlevel% neq 0 pause\r\n/);
    assert.doesNotMatch(result.launcher.content, /if %errorlevel% neq 0 \(/);
  }
});

if (process.platform === 'win32') {
  test('cmd.exe parses and executes generated admin check block cleanly in all languages', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcr-bat-test-'));
    try {
      for (const lang of SUPPORTED_LANGS) {
        const result = generateScripts({
          ...DEFAULT_CONFIG,
          password: 'MySafePass123'
        }, lang);
        const blockMatch = result.setup.content.match(/if %errorlevel% neq 0 \(\r?\n[\s\S]*?\r?\n\)/);
        assert.ok(blockMatch, `Missing admin check block for ${lang}`);
        const block = blockMatch[0].replace(/^\s*pause\s*$/m, '    rem');

        const okBat = path.join(tmpDir, `ok_${lang}.bat`);
        fs.writeFileSync(
          okBat,
          ['@echo off', 'chcp 65001 >nul', '(call )', block, 'echo PASSED_OK', ''].join('\r\n'),
          'utf8'
        );
        const okOut = execFileSync('cmd.exe', ['/c', okBat], { cwd: tmpDir, encoding: 'utf8' });
        assert.match(okOut, /PASSED_OK/);

        const failBat = path.join(tmpDir, `fail_${lang}.bat`);
        fs.writeFileSync(
          failBat,
          ['@echo off', 'chcp 65001 >nul', 'cmd /c exit 1', block, 'echo UNREACHABLE', ''].join('\r\n'),
          'utf8'
        );
        let caught;
        try {
          execFileSync('cmd.exe', ['/c', failBat], { cwd: tmpDir, encoding: 'utf8' });
        } catch (err) {
          caught = err;
        }
        assert.ok(caught, `Expected exit 1 for ${lang}`);
        assert.equal(caught.status, 1);
        assert.equal((caught.stderr || '').trim(), '');
        assert.ok(caught.stdout.includes(translations[lang].batAdminErr));
        assert.doesNotMatch(caught.stdout, /UNREACHABLE/);
      }

      const files = fs.readdirSync(tmpDir);
      assert.equal(files.length, SUPPORTED_LANGS.length * 2, `Unexpected stray files: ${files.join(', ')}`);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
}
