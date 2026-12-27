import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, ControlEvent, FormGroup } from '@angular/forms';
import { merge, Observable } from 'rxjs';

function controlEvents(control: AbstractControl): Observable<ControlEvent>[] {
  const children = control instanceof FormGroup ? Object.values(control.controls) : [];
  return [control.events, ...children.flatMap(controlEvents)];
}

export function controlChanges(form: FormGroup) {
  return toSignal(merge(...controlEvents(form)));
}
