import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

async function compile(file) {
  const source = await readFile('src/lib/' + file + '.ts', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  return new Function('exports', 'require', 'sessionStorage', 'process', compiled.outputText);
}

const policy = await compile('account-deletion');
const client = await compile('account-deletion-client');
const fail = code => Object.assign(new Error(code), { code });
const recent = Date.now() - 5000;

function setup({
  providers = ['password'], apple = true, created = false, popupError, revocationError,
  appleAccessToken = 'test-only',
} = {}) {
  const data = new Map(), writes = [], calls = [], records = new Map();
  const storage = {
    getItem: k => data.get(k) ?? null, removeItem: k => data.delete(k), setItem: (k, v) => data.set(k, v),
  };
  const user = {
    uid: 'demo-user', email: 'student@example.org', providerData: providers.map(providerId => ({ providerId })),
    time: recent, provider: providers[0],
    getIdTokenResult: async () => ({ authTime: new Date(user.time).toISOString(), signInProvider: user.provider }),
    reload: async () => { calls.push('reload'); },
  };
  const auth = {};
  function login(providerId, operationType = 'signIn') {
    auth.currentUser = user;
    user.provider = providerId;
    return { operationType, user, providerId };
  }
  class Provider {
    constructor(id = 'google.com') { this.id = id; }
    setCustomParameters() { return this; }
    addScope() {}
    static credentialFromResult() { return { accessToken: appleAccessToken }; }
  }
  const sdk = {
    inMemoryPersistence: 'volatile',
    initializeAuth: (_, options) => { assert.equal(options.persistence, 'volatile'); return auth; },
    signInWithEmailAndPassword: async () => login('password'),
    signInWithPopup: async (_, p) => {
      if (popupError) throw fail(popupError);
      return login(p.id);
    },
    signInWithRedirect: async () => { calls.push('redirect'); },
    getRedirectResult: async () => login(providers[0]),
    reauthenticateWithPopup: async (_, p) => login(p.id, 'reauthenticate'),
    OAuthProvider: Provider, GoogleAuthProvider: Provider,
    getAdditionalUserInfo: () => ({ isNewUser: created }),
    revokeAccessToken: async (_, token) => {
      assert.equal(token, appleAccessToken);
      calls.push('revoke');
      if (revocationError) throw fail(revocationError);
    },
    deleteUser: async () => calls.push('rollback'),
    signOut: async () => { auth.currentUser = null; calls.push('signOut'); },
  };
  const db = {
    getFirestore: () => ({}), doc: (_, ...path) => path.join('/'), serverTimestamp: () => 'SERVER_TIME',
    getDoc: async path => ({ exists: () => records.has(path), data: () => records.get(path) }),
    writeBatch: () => ({
      set: (path, value) => writes.push([path, value]),
      commit: async () => { calls.push('commit'); await db.commit(); },
    }),
    commit: async () => {},
  };
  const api = {}, helpers = {};
  policy(helpers, null, storage, { env: { NEXT_PUBLIC_FIREBASE_APPLE_WEB_ENABLED: String(apple) } });
  const modules = {
    'firebase/auth': sdk, 'firebase/app': { initializeApp: options => ({ options }) },
    'firebase/firestore/lite': db, './firebase-app': { app: { options: { projectId: 'demo-test' } } },
    './account-deletion': helpers,
  };
  client(api, key => modules[key], storage);
  return { api, helpers, auth, calls, writes, records, user, db, data };
}

test('the signed-in owner must confirm and only the minimal marker and receipt are sent together', async () => {
  const { api, calls, writes, helpers } = setup();
  const session = await api.passwordLogin('student@example.org', 'test');
  await assert.rejects(session.submit(false), { code: 'deletion/confirmation' });
  assert.deepEqual(calls, []);
  assert.deepEqual(await session.submit(true), { status: 'accepted' });
  const id = writes[0][1].receiptId;
  assert.match(id, helpers.receiptPattern);
  assert.deepEqual(writes, [
    ['deleted_accounts/demo-user', { requestedAt: 'SERVER_TIME', serverManaged: true, receiptId: id }],
    ['account_deletion_receipts/' + id, { accepted: true }],
  ]);
  assert.deepEqual(calls, ['reload', 'commit']);
  await session.close();
  await assert.rejects(session.submit(true), { code: 'deletion/expired' });
});

test('expired, changed or different identities cannot submit', async () => {
  for (const mutate of [
    ({ user }) => { user.time = Date.now() - 301000; },
    ({ user }) => { user.provider = 'custom'; },
    ({ user }) => { user.uid = 'different'; },
    ({ user }) => { user.email = 'other@example.org'; },
    ({ auth }) => { auth.currentUser = null; },
    ({ user }) => { user.reload = async () => { user.providerData = []; }; },
  ]) {
    const ctx = setup();
    const session = await ctx.api.passwordLogin('student@example.org', 'test');
    mutate(ctx);
    await assert.rejects(session.submit(true), { code: 'deletion/expired' });
    assert.deepEqual(ctx.writes, []);
  }
});

test('existing server-managed and legacy deletions do not trigger a new write', async () => {
  for (const serverManaged of [false, true]) {
    const ctx = setup();
    ctx.records.set('deleted_accounts/demo-user', { serverManaged });
    const session = await ctx.api.passwordLogin('student@example.org', 'test');
    if (serverManaged) assert.equal((await session.submit(true)).status, 'existing');
    else await assert.rejects(session.submit(true), { code: 'deletion/legacy' });
    assert.deepEqual(ctx.writes, []);
  }
});

test('direct Apple sign-in and redirect both wait for explicit deletion confirmation', async () => {
  for (const popupError of [undefined, 'auth/popup-blocked']) {
    const { api, calls, writes, data } = setup({ providers: ['apple.com'], popupError });
    const login = await api.socialLogin('apple.com', 'uk');
    const session = popupError ? await api.resumeLogin() : login;
    assert.equal(session.account.needsApple, false);
    await assert.rejects(session.submit(false), { code: 'deletion/confirmation' });
    assert.equal(data.size, 0);
    assert.deepEqual(writes, []);
    assert.deepEqual(calls, popupError ? ['redirect'] : []);
    await session.submit(true);
    assert.deepEqual(calls.slice(-3), ['reload', 'revoke', 'commit']);
    await session.close();
  }
});

test('missing Apple access token or cancelled sign-in leaves the existing account intact', async () => {
  const missing = setup({ providers: ['apple.com'], appleAccessToken: null });
  await assert.rejects(missing.api.socialLogin('apple.com', 'en'), { code: 'deletion/apple' });
  assert.equal(missing.auth.currentUser, null);
  assert.deepEqual(missing.calls, ['signOut']);
  assert.deepEqual(missing.writes, []);

  const cancelled = setup({ providers: ['apple.com'], popupError: 'auth/popup-closed-by-user' });
  await assert.rejects(cancelled.api.socialLogin('apple.com', 'uk'), { code: 'auth/popup-closed-by-user' });
  assert.deepEqual(cancelled.calls, []);
  assert.deepEqual(cancelled.writes, []);
});

test('Apple verification and revocation precede the commit, including mixed accounts', async () => {
  for (const revocationError of [null, 'auth/internal-error']) {
    const ctx = setup({ providers: ['password', 'apple.com'], revocationError });
    const first = await ctx.api.passwordLogin('student@example.org', 'test');
    assert.equal(first.account.needsApple, true);
    await assert.rejects(first.submit(true), { code: 'deletion/confirmation' });
    assert.deepEqual(ctx.writes, []);
    const session = await first.verifyApple('uk');
    assert.equal(session.account.needsApple, false);
    assert.deepEqual(ctx.calls, []);
    if (revocationError) {
      await assert.rejects(session.submit(true), { code: 'deletion/apple' });
      assert.deepEqual(ctx.writes, []);
    } else {
      await session.submit(true);
      assert.deepEqual(ctx.calls, ['reload', 'revoke', 'commit']);
    }
  }
});

test('a disabled or newly linked Apple provider cannot be bypassed', async () => {
  const { api, writes, user } = setup({ apple: false });
  await assert.rejects(api.socialLogin('apple.com', 'uk'), { code: 'deletion/apple' });
  const session = await api.passwordLogin('student@example.org', 'test');
  user.reload = async () => { user.providerData.push({ providerId: 'apple.com' }); };
  await assert.rejects(session.submit(true), { code: 'deletion/apple' });
  assert.deepEqual(writes, []);
});

test('a blocked Google popup resumes sign-in without an automatic deletion', async () => {
  const ctx = setup({ providers: ['google.com'], popupError: 'auth/popup-blocked' });
  await ctx.api.socialLogin('google.com', 'en');
  assert.deepEqual(ctx.calls, ['redirect']);
  assert.deepEqual(ctx.helpers.pendingDeletion(), { redirect: true });
  const session = await ctx.api.resumeLogin();
  assert.equal(ctx.helpers.pendingDeletion(), null);
  assert.deepEqual(ctx.writes, []);
  await session.submit(true);
  assert.deepEqual(ctx.calls, ['redirect', 'reload', 'commit']);
});

test('only a newly provisioned social sign-in is rolled back, never sent to cloud cleanup', async () => {
  for (const created of [false, true]) {
    const ctx = setup({ providers: ['google.com'], created });
    const login = ctx.api.socialLogin('google.com', 'uk');
    if (created) {
      await assert.rejects(login, { code: 'deletion/no-account' });
      assert.deepEqual(ctx.calls, ['rollback', 'signOut']);
    } else {
      await (await login).close();
      assert.deepEqual(ctx.calls, ['signOut']);
    }
    assert.deepEqual(ctx.writes, []);
  }
});

test('a lost response is reconciled via receipt or concurrent marker without submitting twice', async () => {
  for (const status of ['accepted', 'existing', 'uncertain', 'permission-denied']) {
    const { api, db, writes, calls, records, helpers, data } = setup();
    db.commit = async () => {
      if (status === 'accepted') records.set(...writes[1]);
      if (status === 'existing') records.set(...writes[0]);
      throw fail(status === 'permission-denied' ? status : 'unavailable');
    };
    const session = await api.passwordLogin('student@example.org', 'test');
    if (status === 'permission-denied') {
      await assert.rejects(session.submit(true), { code: 'permission-denied' });
      assert.equal(helpers.pendingDeletion(), null);
    } else {
      const result = await session.submit(true);
      assert.equal(result.status, status);
      if (status === 'uncertain') {
        assert.deepEqual([...data.values()], [result.receipt]);
        assert.deepEqual(helpers.pendingDeletion(), { receipt: result.receipt });
        records.set(...writes[1]);
        assert.equal(await api.receiptAccepted(result.receipt), true);
      }
    }
    assert.deepEqual(calls, ['reload', 'commit']);
  }
});
