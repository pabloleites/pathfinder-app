import { signOut, type User } from 'firebase/auth';
import { useEffect, useState, type SubmitEvent } from 'react';
import {
  MAX_NAME_LENGTH,
  createCharacter,
  normalizeName,
  watchCharacters,
  type Character,
} from '../lib/characters';
import type { Services } from '../lib/firebase';
import { strings } from '../strings';

export function Characters({ services, user }: { services: Services; user: User }) {
  const [characters, setCharacters] = useState<Character[] | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () =>
      watchCharacters(services.db, user.uid, setCharacters, () => setError(strings.loadError)),
    [services.db, user.uid],
  );

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const valid = normalizeName(name);
    if (!valid) return;
    setError(null);
    setName('');
    // Not awaited: the local cache shows the character at once, even while offline.
    createCharacter(services.db, user.uid, valid).catch(() => setError(strings.saveError));
  }

  return (
    <>
      <header>
        <h1>{strings.characters}</h1>
        <button className="secondary" onClick={() => void signOut(services.auth)}>
          {strings.signOut}
        </button>
      </header>
      <main>
        {error && <p role="alert">{error}</p>}
        {!characters && !error && <p>{strings.loading}</p>}
        {characters?.length === 0 && <p>{strings.empty}</p>}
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
          <button>{strings.create}</button>
        </form>
      </main>
    </>
  );
}
