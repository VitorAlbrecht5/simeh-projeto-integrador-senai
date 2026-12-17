
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.obterToken()) {
        return true;
    }

    auth.limparSessao();

    return router.createUrlTree(['/login']);
};

export const visitanteGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    return auth.obterToken()
        ? router.createUrlTree(['/inicio'])
        : true;
};
