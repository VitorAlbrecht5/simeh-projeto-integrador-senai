
import { Routes } from '@angular/router';

import {
  authGuard,
  visitanteGuard,
} from './core/auth/auth.guard';

import { LayoutComponent } from './layout/layout.component';
import { LoginComponent } from './login/login.component';
import { usuariosGuard } from './core/auth/usuarios.guard';
import { InicioComponent } from './painel/inicio/inicio.component';
import { EstoqueComponent } from './painel/estoque/estoque.component';
import { SolicitacoesComponent } from './painel/solicitacoes/solicitacoes.component';
import { HistoricoComponent } from './painel/historico/historico.component';
import { RelatoriosComponent } from './painel/relatorios/relatorios.component';
import { UsuariosComponent } from './painel/usuarios/usuarios.component';
import { administradorGuard } from './core/auth/administrador.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [visitanteGuard],
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full',
      },
      {
        path: 'inicio',
        component: InicioComponent,
      },
      {
        path: 'estoque',
        component: EstoqueComponent,
      },
      {
        path: 'solicitacoes',
        component: SolicitacoesComponent,
      },
      {
        path: 'historico',
        component: HistoricoComponent,
      },
      {
        path: 'relatorios',
        component: RelatoriosComponent,
      },
      {
        path: 'usuarios',
        component: UsuariosComponent,
        canActivate: [usuariosGuard],
      },
      {
        path: 'setores',
        canActivate: [administradorGuard],
        loadComponent: () =>
          import('./painel/setores/setores.component')
            .then((modulo) => modulo.SetoresComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'inicio',
  },
];
