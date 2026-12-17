
import { Routes } from '@angular/router';

import {
  authGuard,
  visitanteGuard,
} from './core/auth/auth.guard';

import { LayoutComponent } from './layout/layout.component';
import { LoginComponent } from './login/login.component';

import { InicioComponent } from './painel/inicio/inicio.component';
import { EstoqueComponent } from './painel/estoque/estoque.component';
import { SolicitacoesComponent } from './painel/solicitacoes/solicitacoes.component';
import { HistoricoComponent } from './painel/historico/historico.component';
import { RelatoriosComponent } from './painel/relatorios/relatorios.component';
import { UsuariosComponent } from './painel/usuarios/usuarios.component';
import { SetoresComponent } from './painel/setores/setores.component';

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
      },
      {
        path: 'setores',
        component: SetoresComponent,
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'inicio',
  },
];
