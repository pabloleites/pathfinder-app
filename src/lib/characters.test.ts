import { describe, expect, it } from 'vitest';
import { MAX_NAME_LENGTH, normalizeName, sortByName } from './characters';

describe('normalizeName', () => {
  it('trims and collapses spaces', () => {
    expect(normalizeName('  Ana   la Roja ')).toBe('Ana la Roja');
  });

  it('rejects empty and overlong names', () => {
    expect(normalizeName('   ')).toBeNull();
    expect(normalizeName('a'.repeat(MAX_NAME_LENGTH))).not.toBeNull();
    expect(normalizeName('a'.repeat(MAX_NAME_LENGTH + 1))).toBeNull();
  });
});

describe('sortByName', () => {
  it('ignores case and accents', () => {
    const names = ['zoe', 'Álvaro', 'beto'].map((name) => ({ id: name, name }));
    expect(sortByName(names).map((c) => c.name)).toEqual(['Álvaro', 'beto', 'zoe']);
  });
});
