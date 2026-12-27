import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject } from '@angular/core';
import { Meta, MetaDefinition, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { DEFAULT_OG_IMAGE, PageSeo } from './page-seo.constants';
import { SITE_URL } from '../site/site-links.constants';
import { SITE_NAME } from './page-title';

const MANAGED_SELECTORS = [
  "name='description'",
  "name='robots'",
  "name='twitter:card'",
  "property='og:title'",
  "property='og:description'",
  "property='og:url'",
  "property='og:type'",
  "property='og:site_name'",
  "property='og:locale'",
  "property='og:image'",
];
const CANONICAL_SELECTOR = "link[rel='canonical']";

export function setPageSeo({ description, noindex = false, image }: PageSeo): void {
  const ogImage = noindex ? image : (image ?? DEFAULT_OG_IMAGE);
  const meta = inject(Meta);
  const document = inject(DOCUMENT);
  const route = inject(ActivatedRoute).snapshot;
  const path = route.pathFromRoot.flatMap((snapshot) => snapshot.url.map((s) => s.path)).join('/');
  const url = `${SITE_URL}/${path}`;
  const title = route.title ?? inject(Title).getTitle();

  const tags: MetaDefinition[] = [
    ...(description ? [{ name: 'description', content: description }] : []),
    { property: 'og:title', content: title },
    ...(description ? [{ property: 'og:description', content: description }] : []),
    { property: 'og:url', content: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'ca_ES' },
    { name: 'twitter:card', content: 'summary_large_image' },
    ...(ogImage
      ? [
          {
            property: 'og:image',
            content: /^https?:\/\//.test(ogImage) ? ogImage : `${SITE_URL}${ogImage}`,
          },
        ]
      : []),
    ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
  ];
  tags.forEach((tag) => meta.updateTag(tag));

  if (!noindex) {
    let canonical = document.head.querySelector<HTMLLinkElement>(CANONICAL_SELECTOR);
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }

  inject(DestroyRef).onDestroy(() => {
    MANAGED_SELECTORS.forEach((selector) => meta.removeTag(selector));
    document.head.querySelector(CANONICAL_SELECTOR)?.remove();
  });
}
