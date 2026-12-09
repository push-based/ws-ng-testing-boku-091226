import type { Route } from '@angular/router';
import { adminGuard, authGuard } from '@gearbox/data-access';
import { AdminItemPage } from './pages/admin-item';
import { CatalogPage } from './pages/catalog';
import { ItemDetailPage } from './pages/item-detail';
import { LoginPage } from './pages/login';
import { RentalsPage } from './pages/rentals';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  { path: 'login', component: LoginPage, title: 'Log in · Gearbox' },
  {
    path: 'catalog',
    component: CatalogPage,
    canActivate: [authGuard],
    title: 'Catalog · Gearbox',
  },
  {
    path: 'items/:id',
    component: ItemDetailPage,
    canActivate: [authGuard],
    title: 'Item · Gearbox',
  },
  {
    path: 'rentals',
    component: RentalsPage,
    canActivate: [authGuard],
    title: 'My rentals · Gearbox',
  },
  {
    path: 'admin/items/:id',
    component: AdminItemPage,
    canActivate: [adminGuard],
    title: 'Edit item · Gearbox',
  },
  { path: '**', redirectTo: 'catalog' },
];
