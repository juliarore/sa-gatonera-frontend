import { HttpErrorResponse } from '@angular/common/http';

export function httpStatus(error: unknown): number {
  return error instanceof HttpErrorResponse ? error.status : 0;
}
