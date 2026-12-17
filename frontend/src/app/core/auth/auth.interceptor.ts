

import { DOCUMENT } from '@angular/common';
import {
    HttpErrorResponse,
    HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { API_URL } from '../config/api.config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (
    requisicao,
    next,
) => {
    const documento = inject(DOCUMENT);

    const api = new URL(API_URL);
    const destino = new URL(requisicao.url, documento.baseURI);

    const pertenceApi =
        destino.origin === api.origin &&
        (
            destino.pathname === api.pathname ||
            destino.pathname.startsWith(`${api.pathname}/`)
        );

    const rotaDeSessao = ['login', 'sessao', 'logout'].some(
        (rota) => destino.pathname === `${api.pathname}/auth/${rota}`,
    );

    if (!pertenceApi || rotaDeSessao) {
        return next(requisicao);
    }

    const auth = inject(AuthService);
    const token = auth.obterToken();

    if (!token && auth.usuario()) {
        auth.encerrarAcesso();

        return throwError(
            () => new HttpErrorResponse({ status: 401 }),
        );
    }

    const requisicaoAutenticada = token
        ? requisicao.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`,
            },
        })
        : requisicao;

    return next(requisicaoAutenticada).pipe(
        catchError((erro: unknown) => {
            if (
                erro instanceof HttpErrorResponse &&
                erro.status === 401 &&
                token &&
                auth.token() === token
            ) {
                auth.encerrarAcesso();
            }

            return throwError(() => erro);
        }),
    );
};
