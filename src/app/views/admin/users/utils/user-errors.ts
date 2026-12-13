import { errorCode } from '../../shared/http-status';
import { USER_SERVER_ERRORS } from '../user.constants';

export function userServerError(error: unknown): { message: string; field?: 'email' } | null {
  const code = errorCode(error);
  return (code && USER_SERVER_ERRORS[code]) || null;
}
