import { CAT_API_FIELD_ERRORS } from './admin-cat.constants';
import { CatFieldError } from './admin-cat.models';
import { errorCode, httpStatus } from '../shared/http.utils';

export function parseSaveError(error: unknown): {
  fieldError: CatFieldError | null;
  status: number;
  code: string | undefined;
} {
  const code = errorCode(error);
  const mapped = code ? CAT_API_FIELD_ERRORS[code] : undefined;

  return { fieldError: mapped ? { ...mapped } : null, status: httpStatus(error), code };
}
