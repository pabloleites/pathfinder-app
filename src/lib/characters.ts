import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  type Firestore,
} from 'firebase/firestore';

export const MAX_NAME_LENGTH = 80;

export interface Character {
  id: string;
  name: string;
}

/** Returns the name as it will be stored, or null when it is not valid. */
export function normalizeName(input: string): string | null {
  const name = input.trim().replace(/\s+/g, ' ');
  return name.length > 0 && name.length <= MAX_NAME_LENGTH ? name : null;
}

export function sortByName(characters: Character[]): Character[] {
  return [...characters].sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
}

/** `confirmed` is false while the list comes only from this device and may be incomplete. */
export function watchCharacters(
  db: Firestore,
  ownerId: string,
  onChange: (characters: Character[], confirmed: boolean) => void,
  onError: (error: Error) => void,
): () => void {
  return onSnapshot(
    query(collection(db, 'characters'), where('ownerId', '==', ownerId)),
    { includeMetadataChanges: true },
    (snapshot) =>
      onChange(
        sortByName(snapshot.docs.map((d) => ({ id: d.id, name: String(d.get('name')) }))),
        !snapshot.metadata.fromCache,
      ),
    onError,
  );
}

/** Resolves when the server confirms the write, which does not happen while offline. */
export async function createCharacter(db: Firestore, ownerId: string, name: string): Promise<void> {
  await addDoc(collection(db, 'characters'), {
    ownerId,
    name,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
