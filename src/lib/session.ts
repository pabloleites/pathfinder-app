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

/**
 * Signs out and removes the characters stored on this device. Changes that could not be sent yet
 * are kept, because removing them would lose data; they are sent when their owner signs in again.
 */
export async function signOut({ auth, db }: Services): Promise<void> {
  const synced = await Promise.race([
    waitForPendingWrites(db).then(() => true),
    new Promise<boolean>((resolve) => setTimeout(resolve, 3000, false)),
  ]);
  await firebaseSignOut(auth);
  if (synced) {
    await terminate(db);
    // Fails when the app is open in another tab, which still needs the data.
    await clearIndexedDbPersistence(db).catch(() => {});
  }
  location.reload();
}
