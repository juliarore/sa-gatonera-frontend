import { Routes, UrlMatcher } from '@angular/router';
import { ADMIN_SECTION_ROLES } from './core/auth/auth.constants';
import { guestGuard, ownAccountGuard, roleGuard, sessionGuard } from './core/auth/auth.guards';
import { ADMIN_PROFILE_PATH, PAGE_LABELS } from './shared/navigation/routes';
import { ADMIN_LABELS } from './layouts/admin/admin-menu.constants';
import { resultsGuard } from './views/public/adopt/compatibility/results.guards';
const CONTACT_REQUEST_DETAIL_LABEL = 'Detall de la sol·licitud de contacte';

const publicNotFoundMatcher: UrlMatcher = (segments) =>
  segments[0]?.path === 'admin' ? null : { consumed: segments };

const loadUserForm = () => import('./views/admin/user-form/user-form').then((m) => m.UserForm);

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layouts/public/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        title: `${PAGE_LABELS.home} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.home },
        loadComponent: () => import('./views/public/home/home').then((m) => m.Home),
      },
      { path: 'adopta', redirectTo: 'adopta/gats-adopcio', pathMatch: 'full' },
      {
        path: 'adopta/gats-adopcio',
        title: `${PAGE_LABELS.catalog} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.catalog },
        loadComponent: () => import('./views/public/adopt/catalog/catalog').then((m) => m.Catalog),
      },
      {
        path: 'adopta/gats-adopcio/:slug',
        loadComponent: () =>
          import('./views/public/adopt/cat-detail/cat-detail').then((m) => m.CatDetail),
      },
      {
        path: 'adopta/troba-el-teu-company',
        title: `${PAGE_LABELS.findCompanion} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.findCompanion },
        loadComponent: () =>
          import('./views/public/adopt/compatibility/questionnaire/questionnaire').then(
            (m) => m.Questionnaire,
          ),
      },
      {
        path: 'adopta/troba-el-teu-company/resultats',
        title: 'Resultats | Sa Gatonera Blanes',
        canActivate: [resultsGuard],
        loadComponent: () =>
          import('./views/public/adopt/compatibility/results/results').then((m) => m.Results),
      },
      {
        path: 'adopta/proces-adopcio',
        title: `${PAGE_LABELS.adoptionProcess} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.adoptionProcess },
        loadComponent: () =>
          import('./views/public/adopt/process/process').then((m) => m.AdoptionProcessPage),
      },
      {
        path: 'adopta/condicions-adopcio',
        title: `${PAGE_LABELS.adoptionConditions} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.adoptionConditions },
        loadComponent: () =>
          import('./views/public/adopt/conditions/conditions').then(
            (m) => m.AdoptionConditionsPage,
          ),
      },
      {
        path: 'colabora',
        title: `${PAGE_LABELS.collaborateTitle} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.collaborateTitle },
        loadComponent: () =>
          import('./views/public/collaborate/collaborate').then((m) => m.CollaboratePage),
      },
      {
        path: 'actualitat',
        title: `${PAGE_LABELS.news} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.news },
        loadComponent: () => import('./views/public/news/news').then((m) => m.NewsPage),
      },
      {
        path: 'sobre-nosaltres',
        title: `${PAGE_LABELS.about} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.about },
        loadComponent: () => import('./views/public/about/about').then((m) => m.AboutPage),
      },
      {
        path: 'contacte',
        title: `${PAGE_LABELS.contact} | Sa Gatonera Blanes`,
        data: { title: PAGE_LABELS.contact },
        loadComponent: () => import('./views/public/contact/contact').then((m) => m.ContactPage),
      },
      {
        path: 'avis-legal',
        title: `${PAGE_LABELS.legalNotice} | Sa Gatonera Blanes`,
        loadComponent: () =>
          import('./views/public/legal-notice/legal-notice').then((m) => m.LegalNotice),
      },
      {
        path: 'politica-privacitat',
        title: `${PAGE_LABELS.privacyPolicy} | Sa Gatonera Blanes`,
        loadComponent: () =>
          import('./views/public/privacy-policy/privacy-policy').then((m) => m.PrivacyPolicy),
      },
      {
        matcher: publicNotFoundMatcher,
        title: 'Pàgina no trobada | Sa Gatonera Blanes',
        loadComponent: () =>
          import('./views/public/not-found/not-found').then((m) => m.NotFoundPage),
      },
    ],
  },
  {
    path: 'admin/login',
    title: 'Iniciar sessió | Sa Gatonera Blanes',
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
    children: [
      {
        path: '',
        title: `${ADMIN_LABELS.dashboard} | Sa Gatonera Blanes`,
        loadComponent: () => import('./views/admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'profile',
        data: { breadcrumb: ADMIN_LABELS.profile },
        children: [
          {
            path: '',
            title: `${ADMIN_LABELS.profile} | Sa Gatonera Blanes`,
            loadComponent: () => import('./views/admin/profile/profile').then((m) => m.Profile),
          },
          {
            path: 'edit',
            title: 'Editar el perfil | Sa Gatonera Blanes',
            data: { breadcrumb: 'Editar' },
            loadComponent: () =>
              import('./views/admin/profile/profile-edit').then((m) => m.ProfileEdit),
          },
        ],
      },
      {
        path: 'cats',
        data: { breadcrumb: ADMIN_LABELS.cats, roles: ADMIN_SECTION_ROLES.cats },
        canActivate: [roleGuard],
        children: [
          {
            path: '',
            title: 'Gestió dels gats | Sa Gatonera Blanes',
            loadComponent: () => import('./views/admin/cats/cats').then((m) => m.Cats),
          },
          {
            path: 'create',
            title: 'Crear gat | Sa Gatonera Blanes',
            data: { breadcrumb: 'Nou gat' },
            loadComponent: () =>
              import('./views/admin/cat-create/cat-create').then((m) => m.CatCreate),
          },
          {
            path: ':id',
            title: 'Fitxa del gat | Sa Gatonera Blanes',
            data: { breadcrumb: 'Fitxa del gat' },
            loadComponent: () =>
              import('./views/admin/admin-cat-detail/admin-cat-detail').then(
                (m) => m.AdminCatDetail,
              ),
          },
        ],
      },
      {
        path: 'adoption-requests',
        data: {
          breadcrumb: ADMIN_LABELS.adoptionRequests,
          roles: ADMIN_SECTION_ROLES.adoptionRequests,
        },
        canActivate: [roleGuard],
        children: [
          {
            path: '',
            title: "Sol·licituds d'adopció | Sa Gatonera Blanes",
            loadComponent: () =>
              import('./views/admin/adoption-requests/adoption-requests').then(
                (m) => m.AdoptionRequests,
              ),
          },
          {
            path: ':id',
            title: 'Detall de la sol·licitud | Sa Gatonera Blanes',
            data: { breadcrumb: 'Detall de la sol·licitud' },
            loadComponent: () =>
              import('./views/admin/adoption-request-detail/adoption-request-detail').then(
                (m) => m.AdoptionRequestDetail,
              ),
          },
        ],
      },
      {
        path: 'contact-requests',
        data: {
          breadcrumb: ADMIN_LABELS.contactRequests,
          roles: ADMIN_SECTION_ROLES.contactRequests,
        },
        canActivate: [roleGuard],
        children: [
          {
            path: '',
            title: `${ADMIN_LABELS.contactRequests} | Sa Gatonera Blanes`,
            loadComponent: () =>
              import('./views/admin/contact-requests/contact-requests').then(
                (m) => m.ContactRequests,
              ),
          },
          {
            path: ':id',
            title: `${CONTACT_REQUEST_DETAIL_LABEL} | Sa Gatonera Blanes`,
            data: { breadcrumb: CONTACT_REQUEST_DETAIL_LABEL },
            loadComponent: () =>
              import('./views/admin/contact-request-detail/contact-request-detail').then(
                (m) => m.ContactRequestDetail,
              ),
          },
        ],
      },
      {
        path: 'users',
        data: { breadcrumb: ADMIN_LABELS.users, roles: ADMIN_SECTION_ROLES.users },
        canActivate: [roleGuard],
        children: [
          {
            path: '',
            title: `${ADMIN_LABELS.users} | Sa Gatonera Blanes`,
            loadComponent: () => import('./views/admin/users/users').then((m) => m.Users),
          },
          {
            path: 'new',
            title: 'Afegir usuari | Sa Gatonera Blanes',
            data: { breadcrumb: 'Nou usuari', mode: 'create' },
            loadComponent: loadUserForm,
          },
          {
            path: ':id',
            data: { breadcrumb: "Fitxa de l'usuari", namedByPage: true },
            children: [
              {
                path: '',
                title: "Fitxa de l'usuari | Sa Gatonera Blanes",
                canActivate: [ownAccountGuard(ADMIN_PROFILE_PATH)],
                loadComponent: () =>
                  import('./views/admin/user-detail/user-detail').then((m) => m.UserDetail),
              },
              {
                path: 'edit',
                title: "Editar l'usuari | Sa Gatonera Blanes",
                data: { breadcrumb: 'Editar', mode: 'edit' },
                canActivate: [ownAccountGuard(`${ADMIN_PROFILE_PATH}/edit`)],
                loadComponent: loadUserForm,
              },
            ],
          },
        ],
      },
      {
        path: 'news',
        title: 'Publicacions | Sa Gatonera Blanes',
        data: { breadcrumb: ADMIN_LABELS.news, roles: ADMIN_SECTION_ROLES.news },
        canActivate: [roleGuard],
        loadComponent: () => import('./views/admin/news/news').then((m) => m.AdminNews),
      },
    ],
  },
];
