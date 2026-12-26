import { GoogleAuthProvider, signInWithCredential, signInWithPopup, type Auth } from 'firebase/auth';

export async function signIn(auth: Auth): Promise<void> {
  if (import.meta.env.MODE === 'emulator') {
    // The emulator accepts unsigned Google tokens. ?user= lets tests act as several people.
    const user = new URLSearchParams(location.search).get('user') ?? 'prueba';
    const token = JSON.stringify({ sub: user, email: `${user}@example.com`, email_verified: true });
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
    return;
  }
  await signInWithPopup(auth, new GoogleAuthProvider());
}
