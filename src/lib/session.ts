import {
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from 'firebase/firestore';
import type { Services } from './firebase';

export async function signIn(auth: Auth): Promise<void> {
  if (import.meta.env.MODE === 'emulator') {
    // The emulator accepts unsigned Google tokens. ?user= lets tests act as several people.
    const user = new URLSearchParams(location.search).get('user') ?? 'prueba';
    const token = JSON.stringify({ sub: user, email: `${user}@example.com`, email_verified: true });
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
    return;
  }
  await signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver);
}

const UNSENT_KEY = 'users-with-unsent-changes';

let signingOut = false;

/** True in the tab running signOut, which reloads by itself once it has finished. */
export const isSigningOut = () => signingOut;

/** Records whether a user leaves unsent changes behind; returns whether anyone still has some. */
function recordUnsent(uid: string, unsent: boolean): boolean {
  const users = new Set(JSON.parse(localStorage.getItem(UNSENT_KEY) ?? '[]') as string[]);
  if (unsent) users.add(uid);
  else users.delete(uid);
  localStorage.setItem(UNSENT_KEY, JSON.stringify([...users]));
  return users.size > 0;
}

/**
 * Signs out and removes the characters stored on this device. Nothing is removed while any user of
 * the device has changes that could not be sent yet, because that would lose them; they are sent
 * when that user signs in again.
 *
 * The caller must prevent further changes while this runs.
 */
export async function signOut({ auth, db }: Services): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || signingOut) return;
  signingOut = true;
  try {
    const synced = await Promise.race([
      waitForPendingWrites(db).then(() => true),
      new Promise<boolean>((resolve) => setTimeout(resolve, 3000, false)),
    ]);
    const keepData = recordUnsent(uid, !synced);
    await firebaseSignOut(auth);
    if (!keepData) {
      await terminate(db);
      // If this fails the data stays on the device, which must not prevent signing out.
      await clearIndexedDbPersistence(db).catch(() => {});
    }
  } catch (error) {
    signingOut = false;
    throw error;
  }
  location.reload();
}
