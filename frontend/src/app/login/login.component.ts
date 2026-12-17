
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { finalize, TimeoutError } from 'rxjs';

import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, LucideEye, LucideEyeOff],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  email = '';
  senha = '';
  mostrarSenha = false;

  readonly enviando = signal(false);
  readonly mensagemErro = signal(this.auth.erroRestauracao());

  entrar(formulario: NgForm): void {
    if (this.enviando()) return;

    this.mensagemErro.set('');

    if (formulario.invalid) {
      formulario.form.markAllAsTouched();

      this.mensagemErro.set(
        'Informe um e-mail válido e preencha a senha.',
      );

      return;
    }

    this.enviando.set(true);

    this.auth
      .entrar(this.email, this.senha)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.enviando.set(false)),
      )
      .subscribe({
        next: () => {
          this.senha = '';
          this.mostrarSenha = false;

          void this.router.navigateByUrl('/inicio', {
            replaceUrl: true,
          });
        },
        error: (erro: unknown) => {
          this.mensagemErro.set(this.descreverErro(erro));
        },
      });
  }

  private descreverErro(erro: unknown): string {
    if (erro instanceof TimeoutError) {
      return 'O servidor demorou para responder. Tente novamente.';
    }

    if (erro instanceof HttpErrorResponse) {
      switch (erro.status) {
        case 0:
          return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';

        case 400:
          return 'Confira o e-mail e a senha informados.';

        case 401:
          return 'E-mail ou senha inválidos.';

        case 429:
          return 'Muitas tentativas de acesso. Aguarde um minuto e tente novamente.';
      }
    }

    return 'Não foi possível entrar agora. Tente novamente em instantes.';
  }
}
