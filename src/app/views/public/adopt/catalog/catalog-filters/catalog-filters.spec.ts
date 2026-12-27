import { TestBed } from '@angular/core/testing';
import { CatalogFilters } from './catalog-filters';
import { DEFAULT_SORT, EMPTY_FILTERS } from './filter-params';

describe('CatalogFilters dialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  async function openDialog() {
    const fixture = TestBed.createComponent(CatalogFilters);
    fixture.componentRef.setInput('filters', EMPTY_FILTERS);
    fixture.componentRef.setInput('characteristics', []);
    fixture.componentRef.setInput('sort', DEFAULT_SORT);
    fixture.componentRef.setInput('sortOptions', []);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.filters__open').click();
    await fixture.whenStable();
    return fixture;
  }

  it('gives the page its scroll back when destroyed with the dialog open', async () => {
    const fixture = await openDialog();

    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();

    expect(document.body.style.overflow).toBe('');
  });

  it('gives the page its scroll back when closed with the X, without applying', async () => {
    const fixture = await openDialog();
    const apply = vi.fn();
    fixture.componentInstance.filtersApply.subscribe(apply);

    fixture.nativeElement.querySelector('.filters-dialog__close').click();

    expect(document.body.style.overflow).toBe('');
    expect(apply).not.toHaveBeenCalled();
  });

  it('applies the filters and gives the page its scroll back', async () => {
    const fixture = await openDialog();
    const apply = vi.fn();
    fixture.componentInstance.filtersApply.subscribe(apply);

    fixture.nativeElement.querySelector('.filters-dialog__footer button').click();

    expect(apply).toHaveBeenCalledWith({ filters: EMPTY_FILTERS, sort: DEFAULT_SORT });
    expect(document.body.style.overflow).toBe('');
  });
});
