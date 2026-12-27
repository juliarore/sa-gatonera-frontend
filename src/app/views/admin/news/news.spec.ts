import { TestBed } from '@angular/core/testing';
import { AdminNews } from './news';

describe('Admin news', () => {
  it('shows the title and the unavailable subtitle', async () => {
    const fixture = TestBed.createComponent(AdminNews);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.page-header__title')!.textContent).toBe('Publicacions');
    expect(root.querySelector('.page-header__subtitle')!.textContent).toBe(
      'La gestió de publicacions encara no està disponible.',
    );
  });
});
