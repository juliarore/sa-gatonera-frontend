import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FilterDropdown } from './filter-dropdown';

@Component({
  imports: [FilterDropdown],
  template: `
    <main tabindex="-1">
      <app-filter-dropdown
        name="age"
        label="Edat"
        [options]="options"
        [selected]="selected()"
        (selectedChange)="selected.set($event)"
      />
    </main>
  `,
})
class Host {
  readonly options = [{ value: 'kitten', label: 'Cadell' }];
  readonly selected = signal<string[]>([]);
}

describe('FilterDropdown', () => {
  async function openDropdown() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const button = root.querySelector('button')!;
    const panel = root.querySelector<HTMLElement>('.filter-dropdown__panel')!;
    button.focus();
    button.click();
    await fixture.whenStable();
    return { fixture, root, button, panel };
  }

  // jsdom no mou el focus amb el ratolí: es reprodueix el que fa el navegador en prémer el text.
  it('stays open and checks the option when its text is clicked', async () => {
    const { fixture, panel } = await openDropdown();
    const label = panel.querySelector('label')!;

    label.parentElement!.closest<HTMLElement>('[tabindex]')!.focus();
    await fixture.whenStable();
    expect(panel.hidden).toBe(false);

    label.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual(['kitten']);
    expect(panel.hidden).toBe(false);
  });

  it('closes when the focus leaves it', async () => {
    const { fixture, root, panel } = await openDropdown();

    root.querySelector('main')!.focus();
    await fixture.whenStable();
    expect(panel.hidden).toBe(true);
  });

  it('closes on Escape and returns the focus to the button', async () => {
    const { fixture, button, panel } = await openDropdown();
    const input = panel.querySelector('input')!;
    input.focus();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(button);
  });

  afterEach(() => document.body.replaceChildren());
});
