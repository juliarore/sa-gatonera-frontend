import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { RETURN_URL_PARAM } from './auth.constants';
import { UserRole } from './auth.models';
import { AuthService } from './auth.service';
import { ADMIN_LOGIN_PATH, ADMIN_PATH } from '../../shared/navigation/routes';
import { hasRole, isOwnAccount, safeReturnUrl } from './auth.utils';

export const sessionGuard: CanActivateFn = (_route, state) => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return true;
  }
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.user()) {
    return true;
  }
  return auth.restore().pipe(
    map(
      (user) =>
        !!user ||
        router.createUrlTree([ADMIN_LOGIN_PATH], {
          queryParams: { [RETURN_URL_PARAM]: safeReturnUrl(state.url) },
        }),
    ),
  );
};

export const guestGuard: CanActivateFn = () => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return true;
  }
  const router = inject(Router);
  return inject(AuthService)
    .restore()
    .pipe(map((user) => !user || router.createUrlTree([ADMIN_PATH])));
};

export const roleGuard: CanActivateFn = (route) =>
  hasRole(inject(AuthService).user(), route.data['roles'] as readonly UserRole[] | undefined) ||
  inject(Router).createUrlTree([ADMIN_PATH]);

export const ownAccountGuard =
  (profilePath: string): CanActivateFn =>
  (route) =>
    !isOwnAccount(route.paramMap.get('id') ?? '', inject(AuthService).user()) ||
    inject(Router).createUrlTree([profilePath]);
