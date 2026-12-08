import { Injectable, signal } from '@angular/core';
import { CatRecommendation } from '../../../../shared/cats/public-cats.service';
import { Answers } from './recommendation-request';

interface CompatibilityResult {
  answers: Answers;
  items: CatRecommendation[] | null;
}

@Injectable({ providedIn: 'root' })
export class CompatibilityResultsService {
  readonly result = signal<CompatibilityResult | null>(null);
}
