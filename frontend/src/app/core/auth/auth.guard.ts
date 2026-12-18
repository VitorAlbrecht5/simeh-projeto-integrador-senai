import { inject } from '@angular/core';
import {
    CanActivateFn,
    Router,
} from '@angular/router';
import {
    catchError,
    map,
    of,
} from 'rxjs';

import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.obterToken()) {
        return true;
    }

    if (!auth.usuario()) {
        return router.createUrlTree(['/login']);
    }

    return auth.tokenParaRequisicao().pipe(
        map(() => true),
        catchError(() =>
            of(
                auth.usuario()
                    ? false
                    : router.createUrlTree(['/login']),
            ),
        ),
    );
};

export const visitanteGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.obterToken()) {
        return router.createUrlTree(['/inicio']);
    }

    if (!auth.usuario()) {
        return true;
    }

    return auth.tokenParaRequisicao().pipe(
        map(() =>
            router.createUrlTree(['/inicio']),
        ),
        catchError(() => of(true)),
    );
};

