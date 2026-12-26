import { catSeoDescription } from './cat-description';

describe('catSeoDescription', () => {
  const cat = {
    name: 'Nina',
    gender: 'female',
    ageLabel: '1 any',
    story: 'Una gateta dolça.',
  } as const;

  it('starts with the fixed sentence and appends the story', () => {
    expect(catSeoDescription(cat)).toBe(
      'Coneix Nina, una gata en adopció a Sa Gatonera, a Blanes (1 any). Una gateta dolça.',
    );
  });

  it('uses the masculine noun for males', () => {
    expect(catSeoDescription({ ...cat, gender: 'male', ageLabel: '9 anys' })).toContain(
      ', un gat en adopció',
    );
  });

  it('returns only the first sentence without story', () => {
    expect(catSeoDescription({ ...cat, story: '  ' })).toBe(
      'Coneix Nina, una gata en adopció a Sa Gatonera, a Blanes (1 any).',
    );
  });

  it('cuts at a word boundary within 155 characters with an ellipsis', () => {
    const result = catSeoDescription({ ...cat, story: 'paraula '.repeat(50) });

    expect(result.length).toBeLessThanOrEqual(155);
    expect(result.endsWith('paraula…')).toBe(true);
  });

  it('does not cut a story that fits', () => {
    const story = 'a'.repeat(155 - 65 - 1);
    const result = catSeoDescription({ ...cat, story });

    expect(result).toHaveLength(155);
    expect(result.endsWith('…')).toBe(false);
  });
});
