import { CAT_API_FIELD_ERRORS } from './admin-cat.constants';
import { CatFieldError } from './admin-cat.models';
import { errorCode, httpStatus } from '../shared/http.utils';

export function parseSaveError(
  error: unknown,
  text: { badRequest: string; saveError: string },
): {
  fieldError: CatFieldError | null;
  message: string;
  notFound: boolean;
} {
  const code = errorCode(error);
  const status = httpStatus(error);
  const mapped = code ? CAT_API_FIELD_ERRORS[code] : undefined;

  return {
    fieldError: mapped ? { ...mapped } : null,
    message: status === 400 ? text.badRequest : text.saveError,
    notFound: status === 404 && !code,
  };
}
