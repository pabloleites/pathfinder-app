import type { Auth } from 'firebase/auth';
import { useState } from 'react';
import { usesEmulator } from '../lib/firebase';
import { signIn } from '../lib/session';
import { strings } from '../strings';

export function SignIn({ auth }: { auth: Auth }) {
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setFailed(false);
    try {
      await signIn(auth);
    } catch {
      setFailed(true);
    }
  }

  return (
    <main className="center">
      <img src="/icon.svg" alt="" width="96" height="96" className="logo" />
      <h1>{strings.appName}</h1>
      <p>{strings.tagline}</p>
      <button onClick={handleClick}>{usesEmulator ? strings.signInEmulator : strings.signIn}</button>
      {failed && <p role="alert">{strings.signInError}</p>}
      <small>
        {strings.unofficial}
        <br />
        {strings.version} {(import.meta.env.VITE_VERSION ?? 'dev').slice(0, 7)}
      </small>
    </main>
  );
}
