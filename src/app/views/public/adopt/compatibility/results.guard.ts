import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FIND_COMPANION_PATH } from '../../../../shared/navigation/routes';
import { CompatibilityResultsService } from './compatibility-results.service';

export const resultsGuard: CanActivateFn = () => {
  const results = inject(CompatibilityResultsService);
  return (
    !!results.result() || results.hasStoredAnswers() || inject(Router).parseUrl(FIND_COMPANION_PATH)
  );
};
