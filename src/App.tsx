import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Characters } from './components/Characters';
import { SignIn } from './components/SignIn';
import { StatusBar } from './components/StatusBar';
import { expectsSession, rememberSession, startFirebase, type Services } from './lib/firebase';
import { assumeUnsent, isSigningOut } from './lib/session';
import { strings } from './strings';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; services: Services; user: User | null };

// Firebase can only be initialized once per page load.
let starting: Promise<Services> | undefined;

export function App() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    (starting ??= startFirebase()).then(
      (services) => {
        if (!active) return;
        let hadSession = expectsSession();
        unsubscribe = onAuthStateChanged(services.auth, (user) => {
          rememberSession(user !== null);
          if (!user && hadSession) {
            // The session expired or was closed in another tab, which may also have removed the
            // local data. Only a fresh start leaves sign-in and storage in a usable state.
            if (!isSigningOut()) location.reload();
            return;
          }
          hadSession = user !== null;
          if (user) assumeUnsent(user.uid);
          setState({ status: 'ready', services, user });
        });
      },
      () => active && setState({ status: 'error' }),
    );
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <>
      <StatusBar />
      {state.status === 'loading' && <p className="center">{strings.loading}</p>}
      {state.status === 'error' && (
        <main className="center" role="alert">
          <p>{strings.startError}</p>
          <button onClick={() => location.reload()}>{strings.retry}</button>
        </main>
      )}
      {state.status === 'ready' &&
        (state.user ? (
          <Characters key={state.user.uid} services={state.services} user={state.user} />
        ) : (
          <SignIn auth={state.services.auth} />
        ))}
    </>
  );
}
