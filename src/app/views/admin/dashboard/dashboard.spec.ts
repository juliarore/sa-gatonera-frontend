import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { AuthUser, UserRole } from '../../../core/auth/auth.models';
import { AuthService } from '../../../core/auth/auth.service';
import { NEW_PHOTO_BASE, variantSrcset } from '../../../shared/cats/cat-photo.testing';
import { imageUrl } from '../../../shared/cats/image-url';
import { AdminDashboardService } from './admin-dashboard.service';
import { CAT_STATS, DASHBOARD_TEXT } from './dashboard.constants';
import { AdminDashboard, DashboardCatCounts } from './dashboard.models';
import { Dashboard } from './dashboard';
import { EXAMPLE_USER } from '../../../testing/example-users.testing';

const COUNTS: DashboardCatCounts = {
  available: 4,
  fostered: 2,
  reserved: 1,
  adopted: 7,
  urgent: 3,
};

const CATS = {
  featuredCats: [],
  urgentCats: [],
};

const REQUESTS = {
  adoptionRequests: { pendingCount: 0, recentPending: [] },
  contactRequests: { pendingCount: 0, recentPending: [] },
};

const PAYLOADS: Record<UserRole, AdminDashboard> = {
  admin: { catCounts: COUNTS, cats: CATS, ...REQUESTS },
  cat_manager: { catCounts: COUNTS, cats: CATS },
  request_manager: { catCounts: COUNTS, ...REQUESTS },
  content_manager: { catCounts: COUNTS },
};

const LINKED_ROLES: UserRole[] = ['admin', 'cat_manager'];
const UNLINKED_ROLES: UserRole[] = ['request_manager', 'content_manager'];

describe('Dashboard', () => {
  async function render(role: UserRole) {
    const user: AuthUser = { id: '1', name: EXAMPLE_USER.name, email: EXAMPLE_USER.email, role };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: signal(user).asReadonly() } },
        { provide: AdminDashboardService, useValue: { get: () => of(PAYLOADS[role]) } },
      ],
    });
    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const stats = Array.from(root.querySelectorAll<HTMLElement>('.stats > li'));
    return { root, stats };
  }

  async function renderCards(role: UserRole) {
    const { stats } = await render(role);
    expect(stats).toHaveLength(CAT_STATS.length);
    return stats.map((item, index) => ({ item, stat: CAT_STATS[index] }));
  }

  describe.each(LINKED_ROLES)('stat cards for %s', (role) => {
    it('are links to the filtered cat list with an accessible name', async () => {
      for (const { item, stat } of await renderCards(role)) {
        const card = item.querySelector<HTMLAnchorElement>('a.stat');
        expect(card).not.toBeNull();
        const url = new URL(card!.href, 'http://x');
        expect(url.pathname).toBe('/admin/cats');
        expect(Object.fromEntries(url.searchParams)).toEqual(stat.queryParams);
        expect(card!.getAttribute('aria-label')).toBe(stat.accessibleName(COUNTS[stat.key]));
      }
    });
  });

  describe.each(UNLINKED_ROLES)('stat cards for %s', (role) => {
    it('show the same number without link, pointer or focus', async () => {
      for (const { item, stat } of await renderCards(role)) {
        const card = item.querySelector<HTMLElement>('.stat')!;
        expect(item.querySelector('a, button, [tabindex]')).toBeNull();
        expect(card.tagName).toBe('DIV');
        expect(card.classList.contains('raise')).toBe(false);
        expect(card.querySelector('.stat__value')!.textContent).toBe(String(COUNTS[stat.key]));
        expect(card.querySelector('.visually-hidden')!.textContent).toBe(
          stat.accessibleName(COUNTS[stat.key]),
        );
        expect(card.querySelector('.stat__label')!.getAttribute('aria-hidden')).toBe('true');
        expect(card.querySelector('.stat__value')!.getAttribute('aria-hidden')).toBe('true');
      }
    });
  });

  it.each([
    ['admin', true, true, true],
    ['cat_manager', true, true, false],
    ['request_manager', true, false, true],
    ['content_manager', true, false, false],
  ] as const)(
    'dashboard of %s: counters=%s, cat panels=%s, pending requests=%s',
    async (role, counters, catPanels, pending) => {
      const { root, stats } = await render(role);
      expect(stats.length > 0).toBe(counters);
      expect(root.textContent).not.toContain(DASHBOARD_TEXT.noSections);
      expect(!!root.querySelector('#urgent-title')).toBe(catPanels);
      expect(!!root.querySelector('#featured-title')).toBe(catPanels);
      expect(!!root.querySelector('a[href="/admin/cats/create"]')).toBe(catPanels);
      expect(!!root.querySelector('#pending-title')).toBe(pending);
    },
  );

  describe('cat photos', () => {
    const cat = (id: string, coverImageBase: string | null) => ({
      id,
      slug: id,
      name: id,
      status: 'available' as const,
      isUrgent: true,
      coverImageUrl: `/uploads/cats/${id}-1272.jpg`,
      coverImageAlt: null,
      coverImageBase,
    });

    async function renderPhotos() {
      const cats = {
        urgentCats: [cat('nala', NEW_PHOTO_BASE), cat('bruna', null)],
        featuredCats: [cat('nala', NEW_PHOTO_BASE), cat('bruna', null)],
      };
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          {
            provide: AuthService,
            useValue: {
              user: signal({
                id: '1',
                name: EXAMPLE_USER.name,
                email: EXAMPLE_USER.email,
                role: 'admin',
              }).asReadonly(),
            },
          },
          {
            provide: AdminDashboardService,
            useValue: { get: () => of({ ...PAYLOADS.admin, cats }) },
          },
        ],
      });
      const fixture = TestBed.createComponent(Dashboard);
      await fixture.whenStable();
      return fixture.nativeElement as HTMLElement;
    }

    it('uses the 480 variant for new photos and the original for old ones', async () => {
      const root = await renderPhotos();
      const base = imageUrl(NEW_PHOTO_BASE);

      for (const selector of ['.avatar', '.featured__media']) {
        const [fresh, old] = Array.from(root.querySelectorAll(selector));
        const img = fresh.querySelector('picture img')!;

        expect(fresh.querySelector('picture source')!.getAttribute('srcset')).toBe(
          variantSrcset(NEW_PHOTO_BASE, 'webp', [480]),
        );
        expect(fresh.querySelector('source[type="image/avif"]')).toBeNull();
        expect(img.getAttribute('src')).toBe(`${base}-480.jpg`);
        expect(old.querySelector('picture')).toBeNull();
        expect(old.querySelector('img')!.getAttribute('src')).toBe(
          imageUrl('/uploads/cats/bruna-1272.jpg'),
        );
      }
    });
  });
});
