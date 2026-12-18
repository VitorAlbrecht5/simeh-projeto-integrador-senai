import { inject } from '@angular/core';
import {
    CanActivateFn,
    Router,
} from '@angular/router';

import { AuthService } from './auth.service';

export const administradorGuard: CanActivateFn = () =>
    inject(AuthService).usuario()?.perfil === 'ADMINISTRADOR_SISTEMA'
        ? true
        : inject(Router).createUrlTree(['/inicio']);
