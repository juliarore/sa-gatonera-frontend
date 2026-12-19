import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { NewsPage } from './news';

describe('NewsPage', () => {
  async function create() {
    const fixture = TestBed.createComponent(NewsPage);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows only the title and a single line, without header photo or breadcrumb', async () => {
    const element = await create();

    expect(element.querySelector('h1')!.textContent).toBe('Actualitat');
    expect(element.querySelectorAll('p')).toHaveLength(1);
    expect(element.querySelector('p')!.textContent).toBe('Properament...');
    expect(element.querySelector('img, nav, a, button')).toBeNull();
  });

  it('sets the meta description', async () => {
    await create();

    expect(TestBed.inject(Meta).getTag("name='description'")?.content).toBe(
      "Novetats i notícies de Sa Gatonera, l'associació de gats de Blanes.",
    );
  });
});
