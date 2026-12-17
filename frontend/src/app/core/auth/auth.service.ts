import {
  HttpClient,
  HttpErrorResponse,
} from '@angular/common/http';
import {
  computed,
  inject,
  Injectable,
  OnDestroy,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  catchError,
  finalize,
  map,
  Observable,
  of,
  tap,
  timeout,
} from 'rxjs';

import { API_URL } from '../config/api.config';

export type PerfilUsuario =
  | 'ADMINISTRADOR_SISTEMA'
  | 'RESPONSAVEL_ESTOQUE'
  | 'FUNCIONARIO_ESTOQUE'
  | 'SOLICITANTE';

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  email: string;
  cargo: string | null;
  setorId: string | null;
  perfil: PerfilUsuario;
  administradorPrincipal: boolean;
  fotoUrl: string | null;
}

export interface RespostaLogin {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  usuario: UsuarioAutenticado;
}

@Injectable({ providedIn: 'root' })
export class AuthService implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly sessao = signal<RespostaLogin | null>(null);

  private readonly opcoes = {
    withCredentials: true,
    headers: {
      'X-SIMEH-Client': 'web',
    },
  };

  private expiraEm = 0;
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  readonly usuario = computed(() => this.sessao()?.usuario ?? null);
  readonly token = computed(() => this.sessao()?.accessToken ?? null);

  readonly saindo = signal(false);
  readonly erroSaida = signal('');
  readonly erroRestauracao = signal('');

  entrar(email: string, senha: string): Observable<RespostaLogin> {
    this.limparSessao();
    this.erroRestauracao.set('');

    return this.http
      .post<RespostaLogin>(
        `${API_URL}/auth/login`,
        {
          email: email.trim().toLowerCase(),
          senha,
        },
        this.opcoes,
      )
      .pipe(
        timeout(15000),
        tap((resposta) => this.aplicarSessao(resposta)),
      );
  }

  restaurarSessao(): Observable<boolean> {
    return this.http
      .get<RespostaLogin>(
        `${API_URL}/auth/sessao`,
        this.opcoes,
      )
      .pipe(
        timeout(10000),
        tap((resposta) => this.aplicarSessao(resposta)),
        map(() => true),
        catchError((erro: unknown) => {
          this.limparSessao();

          if (
            !(
              erro instanceof HttpErrorResponse &&
              erro.status === 401
            )
          ) {
            this.erroRestauracao.set(
              'Não foi possível verificar sua sessão. Confira a conexão com o servidor.',
            );
          }

          return of(false);
        }),
      );
  }

  obterToken(): string | null {
    return Date.now() < this.expiraEm
      ? this.token()
      : null;
  }

  limparSessao(): void {
    if (this.temporizador !== null) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
    }

    this.expiraEm = 0;
    this.sessao.set(null);
  }

  encerrarAcesso(): void {
    this.limparSessao();

    void this.router.navigateByUrl('/login', {
      replaceUrl: true,
    });
  }

  sair(): void {
    if (this.saindo()) return;

    this.saindo.set(true);
    this.erroSaida.set('');

    this.http
      .post<void>(
        `${API_URL}/auth/logout`,
        {},
        this.opcoes,
      )
      .pipe(
        timeout(10000),
        finalize(() => this.saindo.set(false)),
      )
      .subscribe({
        next: () => this.encerrarAcesso(),
        error: () => {
          this.erroSaida.set(
            'Não foi possível confirmar a saída. Verifique a conexão e tente novamente.',
          );
        },
      });
  }

  private aplicarSessao(resposta: RespostaLogin): void {
    this.limparSessao();

    this.erroSaida.set('');
    this.erroRestauracao.set('');

    this.expiraEm = Date.now() + resposta.expiresIn * 1000;
    this.sessao.set(resposta);

    this.temporizador = setTimeout(
      () => this.encerrarAcesso(),
      resposta.expiresIn * 1000,
    );
  }

  ngOnDestroy(): void {
    this.limparSessao();
  }
}

