import type { User } from 'firebase/auth';
import { useEffect, useState, type SubmitEvent } from 'react';
import {
  MAX_NAME_LENGTH,
  createCharacter,
  normalizeName,
  watchCharacters,
  type Character,
} from '../lib/characters';
import type { Services } from '../lib/firebase';
import { signOut } from '../lib/session';
import { strings } from '../strings';

export function Characters({ services, user }: { services: Services; user: User }) {
  const [characters, setCharacters] = useState<Character[] | null>(null);
  const [name, setName] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () =>
      watchCharacters(
        services.db,
        user.uid,
        (list, isConfirmed) => {
          setCharacters(list);
          setConfirmed(isConfirmed);
        },
        () => setLoadFailed(true),
      ),
    [services.db, user.uid],
  );

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const valid = normalizeName(name);
    if (!valid) {
      setError(strings.nameRequired);
      return;
    }
    setError(null);
    setName('');
    // Not awaited: the local cache shows the character at once, even while offline.
    createCharacter(services.db, user.uid, valid).catch(() => {
      setError(strings.saveError);
      setName((current) => current || valid);
    });
  }

  function handleSignOut() {
    // Replaces the form at once: changes made while signing out could be lost.
    setLeaving(true);
    signOut(services).catch(() => {
      setLeaving(false);
      setError(strings.signOutError);
    });
  }

  if (leaving) {
    // Focused so that screen readers announce it; the button that had the focus is gone.
    return (
      <main className="center" tabIndex={-1} ref={(element) => element?.focus()}>
        <p>{strings.signingOut}</p>
      </main>
    );
  }

  return (
    <>
      <header>
        <h1>{strings.characters}</h1>
        <button className="secondary" onClick={handleSignOut}>
          {strings.signOut}
        </button>
      </header>
      <main>
        {loadFailed && (
          <p role="alert">
            {strings.loadError}{' '}
            <button onClick={() => location.reload()}>{strings.retry}</button>
          </p>
        )}
        {!characters && !loadFailed && <p>{strings.loading}</p>}
        {characters?.length === 0 && <p>{confirmed ? strings.empty : strings.notSynced}</p>}
        {characters && characters.length > 0 && (
          <ul className="cards">
            {characters.map((character) => (
              <li key={character.id}>{character.name}</li>
            ))}
          </ul>
        )}
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">{strings.newCharacter}</label>
          <input
            id="name"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            required
            onChange={(event) => setName(event.target.value)}
          />
          {error && <p role="alert">{error}</p>}
          <button>{strings.create}</button>
        </form>
      </main>
    </>
  );
}
