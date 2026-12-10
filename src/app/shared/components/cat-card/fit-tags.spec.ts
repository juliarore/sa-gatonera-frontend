import { fitTags } from './fit-tags';

describe('fitTags', () => {
  it('shows every tag when they fit in the rows', () => {
    expect(fitTags([100, 90, 100, 90], 200, 8, 2)).toBe(4);
  });

  it('fills the free space of each row and hides what does not fit', () => {
    expect(fitTags([120, 60, 100, 90, 80], 200, 8, 2)).toBe(4);
    expect(fitTags([120, 60, 100, 100, 40], 200, 8, 2)).toBe(3);
  });
});
