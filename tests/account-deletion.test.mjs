import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

async function loadModule(path) {
  const source = await readFile(path, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  const compiledModule = { exports: {} };
  new Function('exports', 'require', 'module', 'process', outputText)(
    compiledModule.exports,
    createRequire(resolve(path)),
    compiledModule,
    process,
  );
  return compiledModule.exports;
}

const {
  ACCOUNT_REAUTH_MAX_AGE_MS,
  PENDING_DELETION_REDIRECT_TTL_MS,
  createDeletionReceiptId,
  executeServerAccountDeletion,
  getAppleOAuthLocale,
  getLinkedDeletionProviders,
  getRequiredVerificationProviders,
  isValidDeletionReceiptId,
  isVerificationFresh,
  mapAccountDeletionError,
  parsePendingDeletionRedirect,
  serializePendingDeletionRedirect,
  shouldFallbackToRedirect,
} = await loadModule('src/lib/account-deletion.ts');

test('provider resolution prioritizes Apple verification whenever Apple is linked', () => {
  const mixed = getLinkedDeletionProviders([
    { providerId: 'google.com' },
    { providerId: 'password' },
    { providerId: 'apple.com' },
  ]);
  assert.deepEqual(mixed, ['password', 'google.com', 'apple.com']);
  assert.deepEqual(getRequiredVerificationProviders(mixed), ['apple.com']);

  const nonApple = getLinkedDeletionProviders([
    { providerId: 'google.com' },
    { providerId: 'password' },
  ]);
  assert.deepEqual(getRequiredVerificationProviders(nonApple), ['password', 'google.com']);
});

test('verification freshness enforces 5-minute window, matching user, required provider, and Apple token', () => {
  const now = 1_700_000_000_000;
  const freshPassword = { userId: 'u1', providerId: 'password', verifiedAt: now - 60_000 };
  assert.equal(isVerificationFresh(freshPassword, 'u1', ['password'], now), true);
  assert.equal(isVerificationFresh(freshPassword, 'u2', ['password'], now), false);
  assert.equal(isVerificationFresh(freshPassword, 'u1', ['apple.com'], now), false);
  assert.equal(
    isVerificationFresh(
      { ...freshPassword, verifiedAt: now - ACCOUNT_REAUTH_MAX_AGE_MS - 1 },
      'u1',
      ['password'],
      now,
    ),
    false,
  );

  assert.equal(
    isVerificationFresh({ userId: 'u1', providerId: 'apple.com', verifiedAt: now }, 'u1', ['apple.com'], now),
    false,
  );
  assert.equal(
    isVerificationFresh(
      { userId: 'u1', providerId: 'apple.com', verifiedAt: now, appleAccessToken: 'tok-123' },
      'u1',
      ['apple.com'],
      now,
    ),
    true,
  );
  assert.equal(
    isVerificationFresh(
      { userId: 'u1', providerId: 'apple.com', verifiedAt: now, appleAuthorizationRevoked: true },
      'u1',
      ['apple.com'],
      now,
    ),
    true,
  );
});

test('receipt IDs always match Firestore UUID v4 rules', () => {
  const generated = createDeletionReceiptId();
  assert.equal(isValidDeletionReceiptId(generated), true);

  const fallback = createDeletionReceiptId(
    () => 'not-a-uuid',
    (bytes) => {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = i + 1;
      return bytes;
    },
  );
  assert.equal(isValidDeletionReceiptId(fallback), true);
});

test('executeServerAccountDeletion revokes Apple token before creating tombstone and signs out', async () => {
  const steps = [];
  let revokedCallbackCalled = false;

  const result = await executeServerAccountDeletion({
    userId: 'user-apple',
    requiredProviders: ['apple.com'],
    verification: {
      userId: 'user-apple',
      providerId: 'apple.com',
      verifiedAt: 1000,
      appleAccessToken: 'apple-token',
    },
    now: () => 2000,
    createReceiptId: () => '11111111-2222-4333-8444-555555555555',
    revokeAppleAccessToken: async (token) => {
      steps.push(`revoke:${token}`);
    },
    onAppleRevoked: () => {
      revokedCallbackCalled = true;
    },
    getExistingTombstoneState: async () => {
      steps.push('check-tombstone');
      return 'none';
    },
    commitDeletionTombstone: async (uid, receiptId) => {
      steps.push(`commit:${uid}:${receiptId}`);
    },
    signOutCurrentUser: async () => {
      steps.push('sign-out');
    },
  });

  assert.deepEqual(result, {
    status: 'requested',
    receiptId: '11111111-2222-4333-8444-555555555555',
  });
  assert.equal(revokedCallbackCalled, true);
  assert.deepEqual(steps, [
    'revoke:apple-token',
    'check-tombstone',
    'commit:user-apple:11111111-2222-4333-8444-555555555555',
    'sign-out',
  ]);
});

test('executeServerAccountDeletion aborts before writing tombstone if Apple revocation fails', async () => {
  let committed = false;

  await assert.rejects(
    executeServerAccountDeletion({
      userId: 'user-apple',
      requiredProviders: ['apple.com'],
      verification: {
        userId: 'user-apple',
        providerId: 'apple.com',
        verifiedAt: 1000,
        appleAccessToken: 'bad-token',
      },
      now: () => 2000,
      revokeAppleAccessToken: async () => {
        throw new Error('revoke failed');
      },
      getExistingTombstoneState: async () => 'none',
      commitDeletionTombstone: async () => {
        committed = true;
      },
      signOutCurrentUser: async () => {},
    }),
    (error) => error.code === 'account-deletion/apple-revocation-failed',
  );

  assert.equal(committed, false);
});

test('executeServerAccountDeletion handles already-requested and concurrent tombstones gracefully', async () => {
  let signedOut = false;
  const already = await executeServerAccountDeletion({
    userId: 'user-1',
    requiredProviders: ['google.com'],
    verification: { userId: 'user-1', providerId: 'google.com', verifiedAt: 1000 },
    now: () => 2000,
    revokeAppleAccessToken: async () => {},
    getExistingTombstoneState: async () => 'server_managed',
    commitDeletionTombstone: async () => {
      throw new Error('should not commit');
    },
    signOutCurrentUser: async () => {
      signedOut = true;
    },
  });

  assert.deepEqual(already, { status: 'already_requested' });
  assert.equal(signedOut, true);

  let checks = 0;
  const concurrent = await executeServerAccountDeletion({
    userId: 'user-2',
    requiredProviders: ['password'],
    verification: { userId: 'user-2', providerId: 'password', verifiedAt: 1000 },
    now: () => 2000,
    revokeAppleAccessToken: async () => {},
    getExistingTombstoneState: async () => {
      checks += 1;
      return checks > 1 ? 'server_managed' : 'none';
    },
    commitDeletionTombstone: async () => {
      const error = new Error('already exists');
      error.code = 'permission-denied';
      throw error;
    },
    signOutCurrentUser: async () => {},
  });

  assert.deepEqual(concurrent, { status: 'already_requested' });

  await assert.rejects(
    executeServerAccountDeletion({
      userId: 'user-legacy',
      requiredProviders: ['password'],
      verification: { userId: 'user-legacy', providerId: 'password', verifiedAt: 1000 },
      now: () => 2000,
      revokeAppleAccessToken: async () => {},
      getExistingTombstoneState: async () => 'legacy',
      commitDeletionTombstone: async () => {},
      signOutCurrentUser: async () => {},
    }),
    (error) => error.code === 'account-deletion/legacy-marker-exists',
  );
});

test('mapAccountDeletionError maps known codes and keeps unknown codes safe', () => {
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/invalid-credential' }), {
    key: 'invalidCredentials',
    code: 'auth/invalid-credential',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/popup-closed-by-user' }), {
    key: 'popupClosed',
    code: 'auth/popup-closed-by-user',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/requires-recent-login' }), {
    key: 'requiresRecentLogin',
    code: 'auth/requires-recent-login',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'permission-denied' }), {
    key: 'permissionDenied',
    code: 'permission-denied',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/something-new' }), {
    key: 'unknown',
    code: 'auth/something-new',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/operation-not-supported-in-this-environment' }), {
    key: 'unsupportedEnvironment',
    code: 'auth/operation-not-supported-in-this-environment',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/web-storage-unsupported' }), {
    key: 'webStorageUnsupported',
    code: 'auth/web-storage-unsupported',
  });
  assert.deepEqual(mapAccountDeletionError({ code: 'auth/credential-already-in-use' }), {
    key: 'credentialAlreadyInUse',
    code: 'auth/credential-already-in-use',
  });
  assert.deepEqual(mapAccountDeletionError(new Error('raw firebase internal text')), {
    key: 'unknown',
    code: undefined,
  });
});

test('Apple OAuth locale, redirect fallback detection, and pending redirect parsing work safely', () => {
  assert.equal(getAppleOAuthLocale('uk'), 'uk_UA');
  assert.equal(getAppleOAuthLocale('en'), 'en_US');

  assert.equal(shouldFallbackToRedirect({ code: 'auth/popup-blocked' }), true);
  assert.equal(
    shouldFallbackToRedirect({ code: 'auth/operation-not-supported-in-this-environment' }),
    true,
  );
  assert.equal(shouldFallbackToRedirect({ code: 'auth/popup-closed-by-user' }), false);

  const now = 1_700_000_000_000;
  const serialized = serializePendingDeletionRedirect({
    mode: 'sign-in',
    providerId: 'apple.com',
    startedAt: now - 30_000,
  });
  assert.deepEqual(parsePendingDeletionRedirect(serialized, now), {
    mode: 'sign-in',
    providerId: 'apple.com',
    startedAt: now - 30_000,
  });
  assert.equal(
    parsePendingDeletionRedirect(
      serialized,
      now + PENDING_DELETION_REDIRECT_TTL_MS,
    ),
    null,
  );
  assert.equal(parsePendingDeletionRedirect('{"mode":"invalid"}', now), null);
  assert.equal(parsePendingDeletionRedirect('{broken', now), null);
});
