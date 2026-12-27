import { Routes } from '@angular/router';
import { ADMIN_SECTION_ROLES } from './core/auth/auth.constants';
import { ownAccountGuard, roleGuard } from './core/auth/auth.guards';
import { ADMIN_PROFILE_PATH, PAGE_LABELS } from './shared/navigation/routes';
import { ADMIN_LABELS } from './layouts/admin/admin-menu.constants';
import { pageTitle } from './shared/seo/page-title';

const CONTACT_REQUEST_DETAIL_LABEL = 'Detall de la sol·licitud de contacte';

const loadUserForm = () => import('./views/admin/user-form/user-form').then((m) => m.UserForm);

export const adminRoutes: Routes = [
  {
    path: '',
    title: pageTitle(ADMIN_LABELS.dashboard),
    loadComponent: () => import('./views/admin/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'profile',
    data: { breadcrumb: ADMIN_LABELS.profile },
    children: [
      {
        path: '',
        title: pageTitle(ADMIN_LABELS.profile),
        loadComponent: () => import('./views/admin/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'edit',
        title: pageTitle('Editar el perfil'),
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
        title: pageTitle('Gestió dels gats'),
        loadComponent: () => import('./views/admin/cats/cats').then((m) => m.Cats),
      },
      {
        path: 'create',
        title: pageTitle('Crear gat'),
        data: { breadcrumb: 'Nou gat' },
        loadComponent: () => import('./views/admin/cat-create/cat-create').then((m) => m.CatCreate),
      },
      {
        path: ':id',
        title: pageTitle('Fitxa del gat'),
        data: { breadcrumb: 'Fitxa del gat' },
        loadComponent: () =>
          import('./views/admin/admin-cat-detail/admin-cat-detail').then((m) => m.AdminCatDetail),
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
        title: pageTitle("Sol·licituds d'adopció"),
        loadComponent: () =>
          import('./views/admin/adoption-requests/adoption-requests').then(
            (m) => m.AdoptionRequests,
          ),
      },
      {
        path: ':id',
        title: pageTitle('Detall de la sol·licitud'),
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
        title: pageTitle(ADMIN_LABELS.contactRequests),
        loadComponent: () =>
          import('./views/admin/contact-requests/contact-requests').then((m) => m.ContactRequests),
      },
      {
        path: ':id',
        title: pageTitle(CONTACT_REQUEST_DETAIL_LABEL),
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
        title: pageTitle(ADMIN_LABELS.users),
        loadComponent: () => import('./views/admin/users/users').then((m) => m.Users),
      },
      {
        path: 'new',
        title: pageTitle('Afegir usuari'),
        data: { breadcrumb: 'Nou usuari', mode: 'create' },
        loadComponent: loadUserForm,
      },
      {
        path: ':id',
        data: { breadcrumb: "Fitxa de l'usuari", namedByPage: true },
        children: [
          {
            path: '',
            title: pageTitle("Fitxa de l'usuari"),
            canActivate: [ownAccountGuard(ADMIN_PROFILE_PATH)],
            loadComponent: () =>
              import('./views/admin/user-detail/user-detail').then((m) => m.UserDetail),
          },
          {
            path: 'edit',
            title: pageTitle("Editar l'usuari"),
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
    title: pageTitle('Publicacions'),
    data: { breadcrumb: ADMIN_LABELS.news, roles: ADMIN_SECTION_ROLES.news },
    canActivate: [roleGuard],
    loadComponent: () => import('./views/admin/news/news').then((m) => m.AdminNews),
  },
  {
    path: '**',
    title: pageTitle(PAGE_LABELS.notFound),
    loadComponent: () => import('./views/public/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
