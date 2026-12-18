import { DOCUMENT } from '@angular/common';
import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import {
  catchError,
  switchMap,
  throwError,
} from 'rxjs';

import { API_URL } from '../config/api.config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (
  requisicao,
  next,
) => {
  const api = new URL(API_URL);

  const destino = new URL(
    requisicao.url,
    inject(DOCUMENT).baseURI,
  );

  const pertenceApi =
    destino.origin === api.origin &&
    (
      destino.pathname === api.pathname ||
      destino.pathname.startsWith(`${api.pathname}/`)
    );

  const sessao = ['login', 'sessao', 'logout'].some(
    (rota) =>
      destino.pathname ===
      `${api.pathname}/auth/${rota}`,
  );

  if (!pertenceApi || sessao) {
    return next(requisicao);
  }

  const auth = inject(AuthService);
  const usuarioId = auth.usuario()?.id;

  const comToken = (token: string) =>
    requisicao.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

  return auth.tokenParaRequisicao().pipe(
    switchMap((token) =>
      next(comToken(token)).pipe(
        catchError((erro: unknown) => {
          if (
            !(erro instanceof HttpErrorResponse) ||
            erro.status !== 401 ||
            auth.usuario()?.id !== usuarioId
          ) {
            return throwError(() => erro);
          }

          return auth
            .tokenParaRequisicao(
              auth.token() === token,
            )
            .pipe(
              switchMap((novo) =>
                next(comToken(novo)),
              ),
              catchError((falha: unknown) => {
                if (
                  falha instanceof HttpErrorResponse &&
                  falha.status === 401
                ) {
                  auth.encerrarAcesso();
                }

                return throwError(() => falha);
              }),
            );
        }),
      ),
    ),
  );
};
