import { inject } from '@angular/core';
import {
    CanActivateFn,
    Router,
} from '@angular/router';

import { AuthService } from './auth.service';
import { perfisGerenciaveis } from './perfis-acesso';

export const usuariosGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    return perfisGerenciaveis(auth.usuario()).length > 0
        ? true
        : router.createUrlTree(['/inicio']);
};
