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
    shareReplay,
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
    sessaoExpiraEm: string;

}

@Injectable({ providedIn: 'root' })
export class AuthService implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly sessao =
    signal<RespostaLogin | null>(null);

  private readonly opcoes = {
    withCredentials: true,
    headers: { 'X-SIMEH-Client': 'web' },
  };

  private expiraEm = 0;
  private temporizador:
    ReturnType<typeof setTimeout> | null = null;

  private renovacao: Observable<boolean> | null = null;
  private versao = 0;

  readonly usuario = computed(
    () => this.sessao()?.usuario ?? null,
  );

  readonly token = computed(
    () => this.sessao()?.accessToken ?? null,
  );

  readonly saindo = signal(false);
  readonly erroSaida = signal('');
  readonly erroRestauracao = signal('');

  entrar(
    email: string,
    senha: string,
  ): Observable<RespostaLogin> {
    this.limparSessao();

    const versao = this.versao;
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
        tap((resposta) => {
          if (versao === this.versao) {
            this.aplicarSessao(resposta);
          }
        }),
      );
  }

  restaurarSessao(): Observable<boolean> {
    if (this.saindo()) return of(false);

    const atual = this.sessao();

    if (
      atual &&
      Date.now() >= Date.parse(atual.sessaoExpiraEm)
    ) {
      this.limparSessao();
      return of(false);
    }

    if (this.renovacao) {
      return this.renovacao;
    }

    const versao = this.versao;

    const pedido = this.http
      .get<RespostaLogin>(
        `${API_URL}/auth/sessao`,
        this.opcoes,
      )
      .pipe(
        timeout(10000),
        map((resposta) => {
          if (versao !== this.versao) return false;

          this.aplicarSessao(resposta);
          return true;
        }),
        catchError((erro: unknown) => {
          if (versao !== this.versao) {
            return of(false);
          }

          if (
            erro instanceof HttpErrorResponse &&
            erro.status === 401
          ) {
            this.limparSessao();
          } else {
            this.erroRestauracao.set(
              'Não foi possível verificar sua sessão. Confira a conexão com o servidor.',
            );
          }

          return of(false);
        }),
        finalize(() => {
          if (this.renovacao === pedido) {
            this.renovacao = null;
          }
        }),
        shareReplay({
          bufferSize: 1,
          refCount: false,
        }),
      );

    this.renovacao = pedido;
    return pedido;
  }

  tokenParaRequisicao(
    forcarRenovacao = false,
  ): Observable<string> {
    const token = this.obterToken();

    if (token && !forcarRenovacao) {
      return of(token);
    }

    return this.restaurarSessao().pipe(
      map((ok) => {
        const atualizado = this.obterToken();

        if (ok && atualizado) {
          return atualizado;
        }

        if (this.usuario()) {
          throw new HttpErrorResponse({
            status: 503,
            statusText:
              'Não foi possível renovar o acesso.',
          });
        }

        this.encerrarAcesso();

        throw new HttpErrorResponse({
          status: 401,
        });
      }),
    );
  }

  obterToken(): string | null {
    return Date.now() < this.expiraEm
      ? this.token()
      : null;
  }

  limparSessao(): void {
    this.versao++;
    this.pararTemporizador();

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

    const versao = ++this.versao;
    this.pararTemporizador();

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
        next: () => {
          if (versao === this.versao) {
            this.encerrarAcesso();
          }
        },
        error: () => {
          if (versao !== this.versao) return;

          this.erroSaida.set(
            'Não foi possível confirmar a saída. Verifique a conexão e tente novamente.',
          );

          this.programarRenovacao(30000);
        },
      });
  }

  private aplicarSessao(
    resposta: RespostaLogin,
  ): void {
    this.pararTemporizador();

    this.erroSaida.set('');
    this.erroRestauracao.set('');

    this.expiraEm =
      Date.now() + resposta.expiresIn * 1000;

    this.sessao.set(resposta);

    const segundos = resposta.expiresIn > 60
      ? resposta.expiresIn - 60
      : resposta.expiresIn;

    this.programarRenovacao(
      Math.max(1000, segundos * 1000),
    );
  }

  private programarRenovacao(tempo: number): void {
    this.pararTemporizador();

    this.temporizador = setTimeout(() => {
      this.restaurarSessao().subscribe((ok) => {
        if (ok || this.saindo()) return;

        if (!this.usuario()) {
          this.encerrarAcesso();
        } else {
          this.programarRenovacao(30000);
        }
      });
    }, tempo);
  }

  private pararTemporizador(): void {
    if (this.temporizador !== null) {
      clearTimeout(this.temporizador);
    }

    this.temporizador = null;
  }

  ngOnDestroy(): void {
    this.limparSessao();
  }
}

