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

/**
 * Firebase Hosting serves the project's own configuration, so one build runs unchanged in any
 * environment. The last known configuration is kept so the app can start offline.
 */
async function loadConfig(): Promise<FirebaseOptions> {
  if (usesEmulator) return { projectId: 'demo-pathfinder', apiKey: 'demo', authDomain: 'localhost' };
  try {
    const response = await fetch('/__/firebase/init.json');
    if (!response.ok) throw new Error(`Configuration request failed: ${response.status}`);
    const config = (await response.json()) as FirebaseOptions;
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    return config;
  } catch (error) {
    const stored = localStorage.getItem(CONFIG_KEY);
    if (stored) return JSON.parse(stored) as FirebaseOptions;
    throw error;
  }
}

export interface Services {
  auth: Auth;
  db: Firestore;
}

export async function startFirebase(): Promise<Services> {
  const app = initializeApp(await loadConfig());
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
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
