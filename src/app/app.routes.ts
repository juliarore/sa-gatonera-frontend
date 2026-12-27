import { Routes, UrlMatcher } from '@angular/router';
import { guestGuard, sessionGuard } from './core/auth/auth.guards';
import { PAGE_LABELS } from './shared/navigation/routes';
import { ADMIN_LABELS } from './layouts/admin/admin-menu.constants';
import { resultsGuard } from './views/public/adopt/compatibility/results.guards';
import { pageTitle } from './shared/seo/page-title';
import { adminRoutes } from './admin.routes';

const publicNotFoundMatcher: UrlMatcher = (segments) =>
  segments[0]?.path === 'admin' ? null : { consumed: segments };

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layouts/public/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        title: pageTitle(PAGE_LABELS.home),
        loadComponent: () => import('./views/public/home/home').then((m) => m.Home),
      },
      { path: 'adopta', redirectTo: 'adopta/gats-adopcio', pathMatch: 'full' },
      {
        path: 'adopta/gats-adopcio',
        title: pageTitle(PAGE_LABELS.catalog),
        loadComponent: () => import('./views/public/adopt/catalog/catalog').then((m) => m.Catalog),
      },
      {
        path: 'adopta/gats-adopcio/:slug',
        loadComponent: () =>
          import('./views/public/adopt/cat-detail/cat-detail').then((m) => m.CatDetail),
      },
      {
        path: 'adopta/troba-el-teu-company',
        title: pageTitle(PAGE_LABELS.findCompanion),
        loadComponent: () =>
          import('./views/public/adopt/compatibility/questionnaire/questionnaire').then(
            (m) => m.Questionnaire,
          ),
      },
      {
        path: 'adopta/troba-el-teu-company/resultats',
        title: pageTitle('Resultats'),
        canActivate: [resultsGuard],
        loadComponent: () =>
          import('./views/public/adopt/compatibility/results/results').then((m) => m.Results),
      },
      {
        path: 'adopta/proces-adopcio',
        title: pageTitle(PAGE_LABELS.adoptionProcess),
        loadComponent: () =>
          import('./views/public/adopt/process/process').then((m) => m.AdoptionProcessPage),
      },
      {
        path: 'adopta/condicions-adopcio',
        title: pageTitle(PAGE_LABELS.adoptionConditions),
        loadComponent: () =>
          import('./views/public/adopt/conditions/conditions').then(
            (m) => m.AdoptionConditionsPage,
          ),
      },
      {
        path: 'colabora',
        title: pageTitle(PAGE_LABELS.collaborateTitle),
        loadComponent: () =>
          import('./views/public/collaborate/collaborate').then((m) => m.CollaboratePage),
      },
      {
        path: 'actualitat',
        title: pageTitle(PAGE_LABELS.news),
        loadComponent: () => import('./views/public/news/news').then((m) => m.NewsPage),
      },
      {
        path: 'sobre-nosaltres',
        title: pageTitle(PAGE_LABELS.about),
        loadComponent: () => import('./views/public/about/about').then((m) => m.AboutPage),
      },
      {
        path: 'contacte',
        title: pageTitle(PAGE_LABELS.contact),
        loadComponent: () => import('./views/public/contact/contact').then((m) => m.ContactPage),
      },
      {
        path: 'avis-legal',
        title: pageTitle(PAGE_LABELS.legalNotice),
        loadComponent: () =>
          import('./views/public/legal-notice/legal-notice').then((m) => m.LegalNotice),
      },
      {
        path: 'politica-privacitat',
        title: pageTitle(PAGE_LABELS.privacyPolicy),
        loadComponent: () =>
          import('./views/public/privacy-policy/privacy-policy').then((m) => m.PrivacyPolicy),
      },
      {
        matcher: publicNotFoundMatcher,
        title: pageTitle(PAGE_LABELS.notFound),
        loadComponent: () =>
          import('./views/public/not-found/not-found').then((m) => m.NotFoundPage),
      },
    ],
  },
  {
    path: 'admin/login',
    title: pageTitle('Iniciar sessió'),
    canActivate: [guestGuard],
    loadComponent: () => import('./views/admin/login/login').then((m) => m.Login),
  },
  {
    path: 'admin',
    canActivate: [sessionGuard],
    canActivateChild: [sessionGuard],
    data: { breadcrumb: ADMIN_LABELS.dashboard },
    loadComponent: () =>
      import('./layouts/admin/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: adminRoutes,
  },
];
