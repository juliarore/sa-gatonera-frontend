export function legalPageSpecs(
  create: () => Promise<HTMLElement>,
  expected: { title: string; sections: number },
): void {
  it('shows a single H1 with the page title', async () => {
    const el = await create();
    const h1 = el.querySelectorAll('h1');
    expect(h1).toHaveLength(1);
    expect(h1[0].textContent).toBe(expected.title);
  });

  it('ends with the last section, with no trailing paragraph', async () => {
    const el = await create();
    expect(el.querySelector('.legal-text')!.lastElementChild!.tagName).toBe('SECTION');
  });

  it('wraps each H2 in its own section', async () => {
    const el = await create();
    const sections = el.querySelectorAll('.legal-text > section');
    expect(sections).toHaveLength(expected.sections);
    sections.forEach((section) => expect(section.querySelectorAll(':scope > h2')).toHaveLength(1));
  });

  it('has no breadcrumb', async () => {
    const el = await create();
    expect(el.querySelector('app-breadcrumb, nav')).toBeNull();
  });
}
