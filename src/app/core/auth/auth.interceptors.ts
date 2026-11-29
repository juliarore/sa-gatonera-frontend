import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { isApiRequest, isAuthRequest } from './auth.utils';

export const credentialsInterceptor: HttpInterceptorFn = (request, next) =>
  next(isApiRequest(request.url) ? request.clone({ withCredentials: true }) : request);

export const sessionExpiredInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === HttpStatusCode.Unauthorized &&
        isApiRequest(request.url) &&
        !isAuthRequest(request.url)
      ) {
        auth.expireSession();
      }
      return throwError(() => error);
    }),
  );
};
