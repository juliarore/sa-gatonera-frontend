import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ADMIN_SECTION_ROLES } from '../../../core/auth/auth.constants';
import { AuthService } from '../../../core/auth/auth.service';
import { hasRole } from '../../../core/auth/auth.utils';
import { RouterLink } from '@angular/router';
import {
  HOME_QUESTIONS,
  SAFETY_QUESTIONS,
} from '../../../shared/adoption/adoption-questions.constants';
import { JOINT_ADOPTION_LABEL } from '../../../shared/cats/cat.constants';
import {
  ADMIN_ADOPTION_REQUESTS_PATH,
  ADMIN_CATS_PATH,
  CATALOG_PATH,
} from '../../../shared/navigation/routes';
import { AdminAdoptionRequestsService } from '../adoption-requests/admin-adoption-requests.service';
import {
  ADOPTION_REQUEST_DETAIL_TEXT,
  ADOPTION_REQUEST_STATUS_DESCRIPTIONS,
  ADOPTION_REQUEST_STATUS_LABELS,
  ADOPTION_REQUEST_STATUS_OPTIONS,
  WILLINGNESS_LABELS,
} from '../adoption-requests/admin-adoption-request.constants';
import {
  AdminAdoptionRequestDetail,
  AdoptionRequestStatus,
} from '../adoption-requests/admin-adoption-request.models';
import { CatStatus } from '../cats/admin-cat.models';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import { REQUEST_DETAIL, RequestDetail, RequestUpdate } from '../shared/requests/request-detail';
import { RequestDeleteButton } from '../shared/requests/request-delete-button';
import { RequestEditButton } from '../shared/requests/request-edit-button';
import { RequestEditForm } from '../shared/requests/request-edit-form';
import { StatusNotice } from '../shared/status-notice/status-notice';
import { BemModifierPipe } from '../shared/bem-modifier.pipe';

@Component({
  selector: 'app-adoption-request-detail',
  imports: [
    BemModifierPipe,
    NgTemplateOutlet,
    RouterLink,
    DeleteDialog,
    RequestDeleteButton,
    RequestEditButton,
    RequestEditForm,
    StatusNotice,
  ],
  templateUrl: './adoption-request-detail.html',
  styleUrl: './adoption-request-detail.scss',
  providers: [
    {
      provide: REQUEST_DETAIL,
      useFactory: () => {
        const service = inject(AdminAdoptionRequestsService);
        return {
          listPath: ADMIN_ADOPTION_REQUESTS_PATH,
          get: (id: string) => service.getById(id),
          update: (id: string, body: RequestUpdate) =>
            service.update(id, { ...body, status: body.status as AdoptionRequestStatus }),
          remove: (id: string) => service.delete(id),
        };
      },
    },
  ],
})
export class AdoptionRequestDetail extends RequestDetail<AdminAdoptionRequestDetail> {
  private readonly user = inject(AuthService).user;

  protected readonly text = ADOPTION_REQUEST_DETAIL_TEXT;
  protected readonly catsPath = ADMIN_CATS_PATH;
  protected readonly catalogPath = CATALOG_PATH;
  protected readonly publicStatus: CatStatus = 'available';
  protected readonly canOpenCats = computed(() => hasRole(this.user(), ADMIN_SECTION_ROLES.cats));
  protected readonly jointAdoptionLabel = JOINT_ADOPTION_LABEL;
  protected readonly homeQuestions = HOME_QUESTIONS;
  protected readonly safetyQuestions = SAFETY_QUESTIONS;
  protected readonly statusLabels = ADOPTION_REQUEST_STATUS_LABELS;
  protected readonly statusOptions = ADOPTION_REQUEST_STATUS_OPTIONS;
  protected readonly statusDescriptions = ADOPTION_REQUEST_STATUS_DESCRIPTIONS;
  protected readonly detailLabels = ADOPTION_REQUEST_DETAIL_TEXT.home.details;
  protected readonly willingnessLabels = WILLINGNESS_LABELS;
}
