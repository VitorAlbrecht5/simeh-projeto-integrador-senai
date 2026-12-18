import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize, Subscription } from 'rxjs';

import { SetoresService } from '../../core/setores/setores.service';
import type { SetorItem } from '../../core/setores/setores.service';

@Component({
  selector: 'app-setores',
  imports: [ReactiveFormsModule],
  templateUrl: './setores.component.html',
  styleUrls: [
   '../../shared/listagem-padrao.css',
    './setores.component.css',
  ],
})
export class SetoresComponent implements OnInit {
  private readonly servico = inject(SetoresService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  private pedido: Subscription | null = null;

  @ViewChild('modalFormulario', { static: true })
  private modalFormulario!: ElementRef<HTMLDialogElement>;

  @ViewChild('modalConfirmacao', { static: true })
  private modalConfirmacao!: ElementRef<HTMLDialogElement>;

  readonly setores = signal<SetorItem[]>([]);
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal('');
  readonly erroModal = signal('');
  readonly erroConfirmacao = signal('');
  readonly sucesso = signal('');

  readonly emEdicao = signal<SetorItem | null>(null);
  readonly emConfirmacao = signal<SetorItem | null>(null);

  readonly pagina = signal(1);
  readonly total = signal(0);
  readonly limite = 20;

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

  readonly formulario = this.fb.nonNullable.group({
    nome: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
      ],
    ],
    descricao: [
      '',
      [Validators.maxLength(300)],
    ],
  });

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
          const ultima = Math.max(
            1,
            Math.ceil(resposta.total / this.limite),
          );

          if (resposta.pagina > ultima) {
            this.carregar(ultima);
            return;
          }

          this.setores.set(resposta.itens);
          this.total.set(resposta.total);
          this.pagina.set(resposta.pagina);
        },
        error: (erro: unknown) => {
          this.setores.set([]);
          this.total.set(0);

          this.erro.set(
            this.descreverErro(
              erro,
              'Não foi possível carregar os setores. Tente novamente.',
            ),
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

  abrirFormulario(
    setor: SetorItem | null = null,
  ): void {
    if (this.salvando()) return;

    this.emEdicao.set(setor);
    this.erroModal.set('');
    this.sucesso.set('');

    this.formulario.reset({
      nome: setor?.nome ?? '',
      descricao: setor?.descricao ?? '',
    });

    this.modalFormulario.nativeElement.showModal();
  }

  fecharFormulario(evento?: Event): void {
    evento?.preventDefault();

    if (this.salvando()) return;

    this.modalFormulario.nativeElement.close();
    this.emEdicao.set(null);
    this.erroModal.set('');
  }

  salvar(): void {
    if (this.salvando()) return;

    this.formulario.controls.nome.setValue(
      this.formulario.controls.nome.value.trim(),
    );

    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) return;

    const dados = this.formulario.getRawValue();
    dados.descricao = dados.descricao.trim();

    const alvo = this.emEdicao();

    const pedido = alvo
      ? this.servico.editar(
        alvo.id,
        dados,
        alvo.versao,
      )
      : this.servico.criar(dados);

    this.salvando.set(true);
    this.erroModal.set('');

    pedido
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: () => {
          this.modalFormulario.nativeElement.close();
          this.emEdicao.set(null);

          this.sucesso.set(
            alvo
              ? 'Setor atualizado.'
              : 'Setor cadastrado.',
          );

          this.carregar(
            alvo ? this.pagina() : 1,
          );
        },
        error: (erro: unknown) => {
          this.erroModal.set(
            this.descreverErro(
              erro,
              'Não foi possível salvar o setor. Tente novamente.',
            ),
          );
        },
      });
  }

  pedirAlteracaoSituacao(setor: SetorItem): void {
    if (this.salvando()) return;

    this.emConfirmacao.set(setor);
    this.erroConfirmacao.set('');
    this.sucesso.set('');

    this.modalConfirmacao.nativeElement.showModal();
  }

  fecharConfirmacao(evento?: Event): void {
    evento?.preventDefault();

    if (this.salvando()) return;

    this.modalConfirmacao.nativeElement.close();
    this.emConfirmacao.set(null);
    this.erroConfirmacao.set('');
  }

  confirmarSituacao(): void {
    const setor = this.emConfirmacao();

    if (!setor || this.salvando()) return;

    this.salvando.set(true);
    this.erroConfirmacao.set('');

    this.servico
      .alterarSituacao(setor)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: (atualizado) => {
          this.modalConfirmacao.nativeElement.close();
          this.emConfirmacao.set(null);

          this.sucesso.set(
            atualizado.ativo
              ? 'Setor ativado.'
              : 'Setor desativado.',
          );

          this.carregar();
        },
        error: (erro: unknown) => {
          this.erroConfirmacao.set(
            this.descreverErro(
              erro,
              'Não foi possível alterar a situação. Tente novamente.',
            ),
          );
        },
      });
  }

  private descreverErro(
    erro: unknown,
    padrao: string,
  ): string {
    if (
      erro instanceof HttpErrorResponse &&
      [400, 403, 404, 409].includes(erro.status)
    ) {
      const corpo = erro.error as
        | { message?: unknown }
        | null;

      if (typeof corpo?.message === 'string') {
        return corpo.message;
      }

      if (Array.isArray(corpo?.message)) {
        return corpo.message
          .filter((mensagem) => typeof mensagem === 'string')
          .join(' ');
      }
    }

    return padrao;
  }
}
