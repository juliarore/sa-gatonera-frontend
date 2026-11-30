import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PRIVACY_CONSENT_TEXT } from '../../forms/public-form';
import { PRIVACY_POLICY_PATH } from '../../navigation/routes';

@Component({
  selector: 'app-privacy-consent',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './privacy-consent.html',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyConsent {
  readonly controlId = input.required<string>();
  readonly errorId = input.required<string>();
  readonly error = input<string>();

  protected readonly text = PRIVACY_CONSENT_TEXT;
  protected readonly privacyPath = PRIVACY_POLICY_PATH;
}
