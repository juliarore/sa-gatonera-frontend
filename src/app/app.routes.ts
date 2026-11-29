import { Routes } from '@angular/router';
import { ADMIN_SECTION_ROLES } from './core/auth/auth.constants';
import { guestGuard, roleGuard, sessionGuard } from './core/auth/auth.guards';
import { ADMIN_LABELS } from './layouts/admin-layout/admin-menu';
const CONTACT_REQUEST_DETAIL_LABEL = 'Detall de la sol·licitud de contacte';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layouts/public-layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        title: 'Inici | Sa Gatonera',
        data: { title: 'Inici' },
        loadComponent: () => import('./views/public/home/home').then((m) => m.Home),
      },
      { path: 'adopta', redirectTo: 'adopta/gats-adopcio', pathMatch: 'full' },
      {
        path: 'adopta/gats-adopcio',
        title: 'Gats en adopció | Sa Gatonera',
        data: { title: 'Gats en adopció' },
        loadComponent: () => import('./views/public/adopt/catalog/catalog').then((m) => m.Catalog),
      },
      {
        path: 'adopta/gats-adopcio/:slug',
        loadComponent: () =>
          import('./views/public/adopt/cat-detail/cat-detail').then((m) => m.CatDetail),
      },
      {
        path: 'adopta/troba-el-teu-company',
        title: 'Troba el teu company de vida | Sa Gatonera',
        data: { title: 'Troba el teu company de vida' },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'adopta/proces-adopcio',
        title: "Procés d'adopció | Sa Gatonera",
        data: { title: "Procés d'adopció" },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'adopta/condicions-adopcio',
        title: "Condicions d'adopció | Sa Gatonera",
        data: { title: "Condicions d'adopció" },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'collabora',
        title: 'Col·labora | Sa Gatonera',
        data: { title: 'Col·labora' },
        loadComponent: () =>
          import('./views/public/collaborate/collaborate').then((m) => m.CollaboratePage),
      },
      {
        path: 'actualitat',
        title: 'Actualitat | Sa Gatonera',
        data: { title: 'Actualitat' },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'sobre-nosaltres',
        title: 'Sobre nosaltres | Sa Gatonera',
        data: { title: 'Sobre nosaltres' },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'contacte',
        title: 'Contacte | Sa Gatonera',
        data: { title: 'Contacte' },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'avis-legal',
        title: 'Avís legal | Sa Gatonera',
        data: { title: 'Avís legal' },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
      {
        path: 'politica-privacitat',
        title: 'Política de privacitat | Sa Gatonera',
        data: { title: 'Política de privacitat' },
        loadComponent: () =>
          import('./views/public/simple-page/simple-page').then((m) => m.SimplePage),
      },
    ],
  },
  {
    path: 'admin/login',
    title: 'Inicia sessió | Sa Gatonera',
    canActivate: [guestGuard],
    loadComponent: () => import('./views/admin/login/login').then((m) => m.Login),
  },
  {
    path: 'admin',
    canActivate: [sessionGuard],
    canActivateChild: [sessionGuard],
    data: { breadcrumb: ADMIN_LABELS.dashboard },
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        title: 'Panell de control | Sa Gatonera',
        loadComponent: () => import('./views/admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'cats',
        data: { breadcrumb: ADMIN_LABELS.cats, roles: ADMIN_SECTION_ROLES.cats },
        canActivate: [roleGuard],
        children: [
          {
            path: '',
            title: 'Gestió dels gats | Sa Gatonera',
            loadComponent: () => import('./views/admin/cats/cats').then((m) => m.Cats),
          },
          {
            path: 'create',
            title: 'Crear gat | Sa Gatonera',
            data: { breadcrumb: 'Nou gat' },
            loadComponent: () =>
              import('./views/admin/cat-create/cat-create').then((m) => m.CatCreate),
          },
          {
            path: ':id',
            title: 'Detall del gat | Sa Gatonera',
            data: { breadcrumb: 'Fitxa del gat' },
            loadComponent: () =>
              import('./views/admin/cat-detail/cat-detail').then((m) => m.CatDetail),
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
            title: "Sol·licituds d'adopció | Sa Gatonera",
            loadComponent: () =>
              import('./views/admin/adoption-requests/adoption-requests').then(
                (m) => m.AdoptionRequests,
              ),
          },
          {
            path: ':id',
            title: 'Detall de la sol·licitud | Sa Gatonera',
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
            title: `${ADMIN_LABELS.contactRequests} | Sa Gatonera`,
            loadComponent: () =>
              import('./views/admin/contact-requests/contact-requests').then(
                (m) => m.ContactRequests,
              ),
          },
          {
            path: ':id',
            title: `${CONTACT_REQUEST_DETAIL_LABEL} | Sa Gatonera`,
            data: { breadcrumb: CONTACT_REQUEST_DETAIL_LABEL },
            loadComponent: () =>
              import('./views/admin/contact-request-detail/contact-request-detail').then(
                (m) => m.ContactRequestDetail,
              ),
          },
        ],
      },
      {
        path: 'news',
        title: 'Publicacions | Sa Gatonera',
        data: { breadcrumb: ADMIN_LABELS.news, roles: ADMIN_SECTION_ROLES.news },
        canActivate: [roleGuard],
        loadComponent: () => import('./views/admin/news/news').then((m) => m.News),
      },
    ],
  },
];
