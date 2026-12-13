import { CAT_API_FIELD_ERRORS } from '../cat.constants';
import { CatFieldError } from '../cat.models';
import { errorCode, httpStatus } from '../../shared/http-status';

export function parseSaveError(error: unknown): {
  fieldError: CatFieldError | null;
  status: number;
  code: string | undefined;
} {
  const code = errorCode(error);
  const mapped = code ? CAT_API_FIELD_ERRORS[code] : undefined;

  return { fieldError: mapped ? { ...mapped } : null, status: httpStatus(error), code };
}
