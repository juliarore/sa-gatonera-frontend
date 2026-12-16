import { TestBed } from '@angular/core/testing';
import { Event, NavigationEnd, provideRouter, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { MAIN_CONTENT_ID, PageFocusService } from './page-focus.service';

describe('PageFocusService', () => {
  let main: HTMLElement;

  beforeEach(() => {
    main = document.createElement('main');
    main.id = MAIN_CONTENT_ID;
    main.innerHTML =
      '<h1>Page</h1><h2 id="formulari" tabindex="-1">Form</h2><section id="socis"><h2 tabindex="-1">Members</h2></section><section id="plain"></section>';
    document.body.append(main);
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(PageFocusService);
  });

  afterEach(() => main.remove());

  function changePage(anchor: string, focused?: string) {
    const events = TestBed.inject(Router).events as Subject<Event>;
    events.next(new NavigationEnd(1, '/from', '/from'));
    const url = `/to#${anchor}`;
    events.next(new Scroll(new NavigationEnd(2, url, url), null, anchor));
    if (focused) {
      main.querySelector<HTMLElement>(focused)!.focus();
    }
    TestBed.tick();
    return document.activeElement!.textContent;
  }

  it('keeps the focus on the anchor target', () => {
    expect(changePage('formulari', '#formulari')).toBe('Form');
  });

  it('keeps the focus inside the anchor target', () => {
    expect(changePage('socis', '#socis h2')).toBe('Members');
  });

  it('focuses the page heading when the anchor did not take the focus', () => {
    expect(changePage('plain')).toBe('Page');
  });
});
