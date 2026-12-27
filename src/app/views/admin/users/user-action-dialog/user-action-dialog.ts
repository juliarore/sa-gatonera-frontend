import { Component, computed, inject, input, output } from '@angular/core';
import { map, Observable } from 'rxjs';
import { DELETE_DIALOG_TEXT, DeleteDialog } from '../../shared/delete-dialog/delete-dialog';
import { AdminUsersService } from '../admin-users.service';
import { userServerError } from '../user-server-error.utils';
import { USER_ACTIONS_TEXT } from '../admin-user.constants';
import { AdminUser, UserAction } from '../admin-user.models';

const DIALOGS = {
  deactivate: {
    question: USER_ACTIONS_TEXT.deactivateQuestion,
    errorMessage: USER_ACTIONS_TEXT.deactivateError,
    confirmLabel: USER_ACTIONS_TEXT.deactivateConfirm,
    busyLabel: USER_ACTIONS_TEXT.deactivating,
    danger: true,
  },
  reactivate: {
    question: USER_ACTIONS_TEXT.reactivateQuestion,
    errorMessage: USER_ACTIONS_TEXT.reactivateError,
    confirmLabel: USER_ACTIONS_TEXT.reactivateConfirm,
    busyLabel: USER_ACTIONS_TEXT.reactivating,
    danger: false,
  },
  delete: {
    question: USER_ACTIONS_TEXT.deleteQuestion,
    errorMessage: USER_ACTIONS_TEXT.deleteError,
    confirmLabel: DELETE_DIALOG_TEXT.confirm,
    busyLabel: DELETE_DIALOG_TEXT.deleting,
    danger: true,
  },
} as const;

@Component({
  imports: [DeleteDialog],
  selector: 'app-user-action-dialog',
  templateUrl: './user-action-dialog.html',
})
export class UserActionDialog {
  private readonly service = inject(AdminUsersService);

  readonly user = input.required<AdminUser>();
  readonly action = input.required<UserAction>();

  readonly done = output<UserAction>();
  readonly gone = output<void>();
  readonly cancelled = output<void>();

  protected readonly dialog = computed(() => DIALOGS[this.action()]);
  protected readonly errorFor = (error: unknown) => userServerError(error)?.message ?? null;

  protected readonly run = (): Observable<void> => {
    const { id } = this.user();
    const action = this.action();
    return action === 'delete'
      ? this.service.delete(id)
      : this.service.setStatus(id, action === 'reactivate').pipe(map(() => undefined));
  };
}
