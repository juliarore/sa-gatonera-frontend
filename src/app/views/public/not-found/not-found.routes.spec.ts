import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router } from '@angular/router';
import { routes } from '../../../app.routes';

const NOT_FOUND_TITLE = 'Pàgina no trobada | Sa Gatonera Blanes';

function leaf(snapshot: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return snapshot.firstChild ? leaf(snapshot.firstChild) : snapshot;
}

describe('not found route', () => {
  async function titleAt(url: string) {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return leaf(router.routerState.snapshot.root).routeConfig?.title;
  }

  it.each(['/lo-que-sea', '/adopta/no-existe', '/colabora/x', '/adopta/gats-adopcio/a/b'])(
    'shows the not found page at %s',
    async (url) => {
      expect(await titleAt(url)).toBe(NOT_FOUND_TITLE);
    },
  );

  it.each(['/', '/colabora', '/adopta/gats-adopcio/mini'])(
    'does not catch the existing route %s',
    async (url) => {
      expect(await titleAt(url)).not.toBe(NOT_FOUND_TITLE);
    },
  );

  it('does not catch unknown admin urls', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });

    await expect(TestBed.inject(Router).navigateByUrl('/admin/no-existe')).rejects.toThrow(
      /NG04002/,
    );
  });
});
