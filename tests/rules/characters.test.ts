import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;

const db = (uid?: string) =>
  (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

const character = (ownerId: string, extra = {}) => ({
  ownerId,
  name: 'Ana',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-pathfinder',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((c) =>
    setDoc(doc(c.firestore(), 'characters/ana'), character('owner')),
  );
});

describe('characters', () => {
  it('lets the owner read, rename and delete', async () => {
    const ref = doc(db('owner'), 'characters/ana');
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(updateDoc(ref, { name: 'Bea', updatedAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(ref));
  });

  it.each([['another user', 'other'], ['a signed-out visitor', undefined]])(
    'denies %s any access',
    async (_label, uid) => {
      const ref = doc(db(uid), 'characters/ana');
      await assertFails(getDoc(ref));
      await assertFails(updateDoc(ref, { name: 'X', updatedAt: serverTimestamp() }));
      await assertFails(deleteDoc(ref));
      await assertFails(getDocs(collection(db(uid), 'characters')));
    },
  );

  it('lets users list only their own characters', async () => {
    const all = collection(db('owner'), 'characters');
    await assertSucceeds(getDocs(query(all, where('ownerId', '==', 'owner'))));
    await assertFails(getDocs(all));
  });

  it('allows creating only for oneself', async () => {
    await assertSucceeds(setDoc(doc(db('other'), 'characters/b'), character('other')));
    await assertFails(setDoc(doc(db('other'), 'characters/c'), character('owner')));
    await assertFails(setDoc(doc(db(), 'characters/d'), character('owner')));
  });

  it('rejects invalid data', async () => {
    const ref = doc(db('owner'), 'characters/new');
    await assertFails(setDoc(ref, character('owner', { name: '' })));
    await assertFails(setDoc(ref, character('owner', { name: 'a'.repeat(81) })));
    await assertFails(setDoc(ref, character('owner', { name: '   ' })));
    await assertFails(setDoc(ref, character('owner', { name: 7 })));
    await assertFails(setDoc(ref, character('owner', { createdAt: new Date(0) })));
    await assertFails(setDoc(ref, character('owner', { admin: true })));
    await assertFails(setDoc(ref, character('owner', { updatedAt: new Date(0) })));
  });

  it('keeps the owner and creation date fixed', async () => {
    const ref = doc(db('owner'), 'characters/ana');
    await assertFails(updateDoc(ref, { ownerId: 'other', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { createdAt: new Date(0), updatedAt: serverTimestamp() }));
  });

  it('denies every other collection', async () => {
    await assertFails(getDoc(doc(db('owner'), 'secrets/x')));
    await assertFails(setDoc(doc(db('owner'), 'secrets/x'), { a: 1 }));
  });
});
