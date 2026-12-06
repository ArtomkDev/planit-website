import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const source = await readFile('src/components/auth/AuthActionClient.tsx', 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const redirectSource = await readFile('src/components/auth/AuthActionRedirect.tsx', 'utf8');
const compiledRedirect = ts.transpileModule(redirectSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

const loadActions = ({ operation = 'VERIFY_AND_CHANGE_EMAIL', applyError, storage = new Map() } = {}) => {
  const calls = [];
  class FirebaseError extends Error {
    constructor(code, message) { super(message); this.code = code; }
  }
  const context = vm.createContext({
    exports: {}, URL, TextEncoder, process: { env: {} },
    window: {
      location: { origin: 'https://planitflow.com' },
      crypto: webcrypto,
      sessionStorage: {
        getItem: (key) => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, value),
      },
    },
    require: (name) => {
      if (name === 'firebase/app') return { FirebaseError };
      if (name === '@/lib/firebase') return { auth: {} };
      if (name === '@/lib/site') return { APP_URL: 'https://app.planitflow.com', SITE_URL: 'https://planitflow.com' };
      if (name === 'firebase/auth') return {
        checkActionCode: async (_auth, code) => {
          calls.push(['check', code]);
          return { operation, data: { email: 'new@example.com', previousEmail: 'old@example.com' } };
        },
        applyActionCode: async (_auth, code) => {
          calls.push(['apply', code]);
          if (applyError) throw applyError;
        },
        verifyPasswordResetCode: async (_auth, code) => {
          calls.push(['verifyPassword', code]);
          return 'person@example.com';
        },
      };
      return {};
    },
  });
  vm.runInContext(compiled + '\nexports.actions = { getInitialAction, isSupportedMode, runInitialAction, resolveSafeContinueUrl, resolveAuthActionOptions };', context);
  return { ...context.exports.actions, calls };
};

test('account handler accepts all supported email actions and rejects unknown modes', () => {
  const { isSupportedMode } = loadActions();
  for (const mode of ['resetPassword', 'verifyEmail', 'verifyAndChangeEmail', 'recoverEmail']) {
    assert.equal(isSupportedMode(mode), true);
  }
  for (const mode of [null, '', 'unknown']) assert.equal(isSupportedMode(mode), false);
});

test('email actions continue to the app and reject external or credential-bearing URLs', () => {
  const { resolveSafeContinueUrl } = loadActions();
  assert.equal(resolveSafeContinueUrl(null), 'https://app.planitflow.com');
  assert.equal(resolveSafeContinueUrl('https://planitflow.com/?accountAction=verifyEmail&lang=uk#done'), 'https://app.planitflow.com/?accountAction=verifyEmail&lang=uk#done');
  assert.equal(resolveSafeContinueUrl('https://app.planitflow.com/auth?lang=en'), 'https://app.planitflow.com/auth?lang=en');
  for (const value of ['https://evil.example/', 'javascript:alert(1)', 'https://user:secret@app.planitflow.com/', 'https://app.planitflow.com.evil.example/']) {
    assert.equal(resolveSafeContinueUrl(value), 'https://app.planitflow.com');
  }
});

test('email confirmation, change, and recovery check the signed operation before applying', async () => {
  for (const [mode, operation] of [
    ['verifyEmail', 'VERIFY_EMAIL'],
    ['verifyAndChangeEmail', 'VERIFY_AND_CHANGE_EMAIL'],
    ['recoverEmail', 'RECOVER_EMAIL'],
  ]) {
    const actions = loadActions({ operation });
    const result = await actions.runInitialAction(mode, 'signed-code');
    assert.equal(result.kind, mode);
    assert.deepEqual(actions.calls, [['check', 'signed-code'], ['apply', 'signed-code']]);
    if (mode === 'verifyAndChangeEmail') assert.equal(result.email, 'new@example.com');
  }
});

test('completed email actions survive a language-switch navigation without using the code twice', async () => {
  for (const [mode, operation] of [
    ['verifyEmail', 'VERIFY_EMAIL'],
    ['verifyAndChangeEmail', 'VERIFY_AND_CHANGE_EMAIL'],
    ['recoverEmail', 'RECOVER_EMAIL'],
  ]) {
    const storage = new Map();
    const firstPage = loadActions({ operation, storage });
    const code = 'one-time-code';
    const firstRequest = firstPage.getInitialAction(mode, code);
    assert.equal(firstPage.getInitialAction(mode, code), firstRequest);
    const result = await firstRequest;

    const switchedPage = loadActions({ operation, storage });
    const cached = await switchedPage.getInitialAction(mode, code);
    assert.equal(JSON.stringify(cached), JSON.stringify(result));
    assert.deepEqual(firstPage.calls, [['check', code], ['apply', code]]);
    assert.deepEqual(switchedPage.calls, []);
    assert.equal(storage.size, 1);
    assert.ok([...storage.keys()].every(key => !key.includes(code)));
  }
});

test('add-password copy uses a safe continuation or an explicit passwordAction parameter', () => {
  const { resolveAuthActionOptions } = loadActions();
  const options = (continueUrl, passwordAction) => new URLSearchParams(
    passwordAction ? { continueUrl, passwordAction } : { continueUrl },
  );
  assert.equal(resolveAuthActionOptions(options('https://app.planitflow.com/?passwordAction=addPassword')).addPassword, true);
  assert.equal(resolveAuthActionOptions(options('https://planitflow.com/?passwordAction=addPassword')).addPassword, true);
  assert.equal(resolveAuthActionOptions(options('https://evil.example/?passwordAction=addPassword')).addPassword, false);
  assert.equal(resolveAuthActionOptions(options('https://evil.example/', 'addPassword')).addPassword, true);
});

test('auth redirect recognizes regional link languages and falls back to saved or browser preferences', () => {
  let savedLocale = 'en';
  const navigator = { languages: ['fr-CA', 'uk-UA', 'en-US'] };
  const context = vm.createContext({
    exports: {}, require: () => ({}), navigator,
    window: { localStorage: { getItem: () => savedLocale } },
  });
  vm.runInContext(compiledRedirect + '\nexports.getRedirectLocale = getRedirectLocale;', context);
  const { getRedirectLocale } = context.exports;

  assert.equal(getRedirectLocale('UK_ua'), 'uk');
  assert.equal(getRedirectLocale('en-US'), 'en');
  assert.equal(getRedirectLocale(null), 'en');
  savedLocale = null;
  assert.equal(getRedirectLocale(null), 'uk');
  navigator.languages = ['de-DE', 'en-GB'];
  assert.equal(getRedirectLocale(null), 'en');
  navigator.languages = ['fr-CA'];
  assert.equal(getRedirectLocale(null), 'uk');
});

test('a mismatched mode never applies another account action', async () => {
  const actions = loadActions({ operation: 'RECOVER_EMAIL' });
  await assert.rejects(actions.runInitialAction('verifyAndChangeEmail', 'signed-code'), {
    code: 'auth/invalid-action-code',
  });
  assert.deepEqual(actions.calls, [['check', 'signed-code']]);
});

test('expired actions fail without returning a success result', async () => {
  const actions = loadActions({ applyError: { code: 'auth/expired-action-code' } });
  await assert.rejects(actions.runInitialAction('verifyAndChangeEmail', 'expired-code'), {
    code: 'auth/expired-action-code',
  });
});

test('password reset still validates the code before presenting the password form', async () => {
  const actions = loadActions();
  const result = await actions.runInitialAction('resetPassword', 'reset-code');
  assert.equal(result.email, 'person@example.com');
  assert.deepEqual(actions.calls, [['verifyPassword', 'reset-code']]);
});
