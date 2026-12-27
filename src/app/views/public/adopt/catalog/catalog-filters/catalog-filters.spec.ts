import { TestBed } from '@angular/core/testing';
import { CatalogFilters } from './catalog-filters';
import { DEFAULT_SORT, EMPTY_FILTERS } from './filter-params';

describe('CatalogFilters dialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
  });

  it('gives the page its scroll back when destroyed with the dialog open', async () => {
    const fixture = TestBed.createComponent(CatalogFilters);
    fixture.componentRef.setInput('filters', EMPTY_FILTERS);
    fixture.componentRef.setInput('characteristics', []);
    fixture.componentRef.setInput('sort', DEFAULT_SORT);
    fixture.componentRef.setInput('sortOptions', []);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.filters__open').click();

    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();

    expect(document.body.style.overflow).toBe('');
  });
});
