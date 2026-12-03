import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'bemModifier' })
export class BemModifierPipe implements PipeTransform {
  transform(value: string): string {
    return value.replaceAll('_', '-');
  }
}
