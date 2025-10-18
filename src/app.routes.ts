import { Routes } from '@angular/router';
import { LandingComponent } from './components/landing/landing.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { authGuard, adminGuard } from './guards/auth.guard';
import { LayoutComponent } from './components/layout/layout.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      { 
        path: 'nueva-solicitud',
        loadComponent: () => import('./components/solicitud/nueva-solicitud.component').then(m => m.NuevaSolicitudComponent)
      },
      { 
        path: 'cuentas',
        loadComponent: () => import('./components/cuentas/cuentas.component').then(m => m.CuentasComponent)
      },
      { 
        path: 'admin',
        loadComponent: () => import('./components/admin/admin.component').then(m => m.AdminComponent),
        canActivate: [adminGuard]
      },
    ]
  },
  { path: '**', redirectTo: '' }
];
