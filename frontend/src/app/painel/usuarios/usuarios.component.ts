import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, Subscription } from 'rxjs';

import { NOMES_PERFIS } from '../../core/auth/perfis-acesso';
import { UsuariosService } from '../../core/usuarios/usuarios.service';
import type { UsuarioListado } from '../../core/usuarios/usuarios.service';

@Component({
  selector: 'app-usuarios',
  imports: [],
  templateUrl: './usuarios.component.html',
  styleUrls: [
    '../../shared/listagem-padrao.css',
    './usuarios.component.css',
  ],

})
export class UsuariosComponent implements OnInit {
  private readonly servico = inject(UsuariosService);
  private readonly destroyRef = inject(DestroyRef);

  private pedido: Subscription | null = null;

  readonly usuarios = signal<UsuarioListado[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');
  readonly pagina = signal(1);
  readonly total = signal(0);

  readonly limite = 20;
  readonly nomesPerfis = NOMES_PERFIS;
  readonly fotoPadrao = '/avatar-padrao.svg';

  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.limite)),
  );

  readonly primeiro = computed(() =>
    this.total()
      ? (this.pagina() - 1) * this.limite + 1
      : 0,
  );

  readonly ultimo = computed(() =>
    Math.min(this.pagina() * this.limite, this.total()),
  );

  ngOnInit(): void {
    this.carregar();
  }

  carregar(pagina = this.pagina()): void {
    this.pedido?.unsubscribe();

    this.carregando.set(true);
    this.erro.set('');

    this.pedido = this.servico
      .listar(pagina, this.limite)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.carregando.set(false)),
      )
      .subscribe({
        next: (resposta) => {
          const ultimaPagina = Math.max(
            1,
            Math.ceil(resposta.total / this.limite),
          );

          if (resposta.pagina > ultimaPagina) {
            this.carregar(ultimaPagina);
            return;
          }

          this.usuarios.set(resposta.itens);
          this.total.set(resposta.total);
          this.pagina.set(resposta.pagina);
        },
        error: (erro: unknown) => {
          this.usuarios.set([]);
          this.total.set(0);

          this.erro.set(
            erro instanceof HttpErrorResponse &&
              erro.status === 403
              ? 'Você não tem permissão para consultar os usuários.'
              : 'Não foi possível carregar os usuários. Tente novamente.',
          );
        },
      });
  }

  mudarPagina(pagina: number): void {
    if (
      !this.carregando() &&
      pagina >= 1 &&
      pagina <= this.totalPaginas()
    ) {
      this.carregar(pagina);
    }
  }

  usarFotoPadrao(evento: Event): void {
    const imagem = evento.target;

    if (
      imagem instanceof HTMLImageElement &&
      imagem.getAttribute('src') !== this.fotoPadrao
    ) {
      imagem.src = this.fotoPadrao;
    }
  }
}
