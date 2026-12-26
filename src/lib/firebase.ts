import { initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';

export const usesEmulator = import.meta.env.MODE === 'emulator';

const CONFIG_KEY = 'firebase-config';
const SIGNED_IN_KEY = 'signed-in';

export const expectsSession = () => localStorage.getItem(SIGNED_IN_KEY) !== null;

/** Remembers whether to expect a session on the next start. */
export function rememberSession(signedIn: boolean) {
  if (signedIn) localStorage.setItem(SIGNED_IN_KEY, '1');
  else localStorage.removeItem(SIGNED_IN_KEY);
}

async function fetchConfig(): Promise<FirebaseOptions> {
  const response = await fetch('/__/firebase/init.json', { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Configuration request failed: ${response.status}`);
  const config = (await response.json()) as FirebaseOptions;
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  return config;
}

/**
 * Firebase Hosting serves the project's own configuration, so one build runs unchanged in any
 * environment. A stored copy is used at once, so a missing or weak connection cannot delay the
 * start, and is refreshed for the next one.
 */
async function loadConfig(): Promise<FirebaseOptions> {
  if (usesEmulator) return { projectId: 'demo-pathfinder', apiKey: 'demo', authDomain: 'localhost' };
  const stored = localStorage.getItem(CONFIG_KEY);
  if (!stored) return fetchConfig();
  fetchConfig().catch(() => {});
  return JSON.parse(stored) as FirebaseOptions;
}

export interface Services {
  auth: Auth;
  db: Firestore;
}

export async function startFirebase(): Promise<Services> {
  const app = initializeApp(await loadConfig());
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    // With a resolver, mobile browsers load Google's script before restoring the session, which
    // stalls on a weak connection. Without a session it is needed early, or popups get blocked.
    popupRedirectResolver: expectsSession()
      ? undefined
      : browserPopupRedirectResolver,
  });
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  if (usesEmulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  return { auth, db };
}
