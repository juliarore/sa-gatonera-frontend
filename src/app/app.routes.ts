import { Routes } from '@angular/router';
import { ADMIN_SECTION_ROLES } from './core/auth/auth.constants';
import { guestGuard, roleGuard, sessionGuard } from './core/auth/auth.guards';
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
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        title: 'Panell de control | Sa Gatonera',
        data: { title: 'Panell de control' },
        loadComponent: () => import('./views/admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'cats',
        title: 'Gestió dels gats | Sa Gatonera',
        data: { title: 'Gestió dels gats', roles: ADMIN_SECTION_ROLES.cats },
        canActivate: [roleGuard],
        loadComponent: () => import('./views/admin/cats/cats').then((m) => m.Cats),
      },
      {
        path: 'cats/create',
        title: 'Crear gat | Sa Gatonera',
        data: { title: 'Crear gat', roles: ADMIN_SECTION_ROLES.cats },
        canActivate: [roleGuard],
        loadComponent: () => import('./views/admin/cat-create/cat-create').then((m) => m.CatCreate),
      },
      {
        path: 'cats/:id',
        title: 'Detall del gat | Sa Gatonera',
        data: { title: 'Detall del gat', roles: ADMIN_SECTION_ROLES.cats },
        canActivate: [roleGuard],
        loadComponent: () => import('./views/admin/cat-detail/cat-detail').then((m) => m.CatDetail),
      },
      {
        path: 'adoption-requests',
        title: "Sol·licituds d'adopció | Sa Gatonera",
        data: { title: "Sol·licituds d'adopció", roles: ADMIN_SECTION_ROLES.adoptionRequests },
        canActivate: [roleGuard],
        loadComponent: () =>
          import('./views/admin/adoption-requests/adoption-requests').then(
            (m) => m.AdoptionRequests,
          ),
      },
      {
        path: 'adoption-requests/:id',
        title: 'Detall de la sol·licitud | Sa Gatonera',
        data: { title: 'Detall de la sol·licitud', roles: ADMIN_SECTION_ROLES.adoptionRequests },
        canActivate: [roleGuard],
        loadComponent: () =>
          import('./views/admin/adoption-request-detail/adoption-request-detail').then(
            (m) => m.AdoptionRequestDetail,
          ),
      },
      {
        path: 'news',
        title: 'Publicacions | Sa Gatonera',
        data: { title: 'Publicacions', roles: ADMIN_SECTION_ROLES.news },
        canActivate: [roleGuard],
        loadComponent: () => import('./views/admin/news/news').then((m) => m.News),
      },
    ],
  },
];
