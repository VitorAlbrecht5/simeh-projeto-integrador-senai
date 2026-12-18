import { Component, HostListener, computed, inject } from '@angular/core';
import { LucideMenu, LucideChevronDown, LucideArrowLeftFromLine, LucideLayoutDashboard, LucidePill, LucideClipboardPen, LucideRotateCcwClock, LucideChartColumn, LucideUsers, LucideNetwork, LucideUserRoundCog, LucideLogOut } from '@lucide/angular';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { AuthService, PerfilUsuario } from '../core/auth/auth.service';
import { perfisGerenciaveis } from '../core/auth/perfis-acesso';

@Component({
  selector: 'app-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, NgTemplateOutlet, LucideMenu, LucideChevronDown, LucideArrowLeftFromLine, LucideLayoutDashboard, LucidePill, LucideClipboardPen, LucideRotateCcwClock, LucideChartColumn, LucideUsers, LucideNetwork, LucideUserRoundCog, LucideLogOut],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {
  readonly auth = inject(AuthService);

  readonly fotoPadrao = '/avatar-padrao.svg';
  readonly usuario = this.auth.usuario;
  readonly podeGerenciarUsuarios = computed(
    () => perfisGerenciaveis(this.usuario()).length > 0,
  );
  readonly podeGerenciarSetores = computed(
    () => this.usuario()?.perfil === 'ADMINISTRADOR_SISTEMA',
  );


  readonly cargoExibido = computed(() => {
    const usuario = this.usuario();

    if (!usuario) return '';

    const perfis: Record<PerfilUsuario, string> = {
      ADMINISTRADOR_SISTEMA: 'Administrador do sistema',
      RESPONSAVEL_ESTOQUE: 'Responsável pelo estoque',
      FUNCIONARIO_ESTOQUE: 'Funcionário do estoque',
      SOLICITANTE: 'Solicitante',
    };

    return usuario.cargo?.trim() || perfis[usuario.perfil];
  });

  usarFotoPadrao(evento: Event): void {
    const imagem = evento.target;

    if (
      imagem instanceof HTMLImageElement &&
      imagem.getAttribute('src') !== this.fotoPadrao
    ) {
      imagem.src = this.fotoPadrao;
    }
  }

  sair(): void {
    this.auth.sair();
  }


  sidebarAberta = true;
  menuPerfilAberto = false;

  alternarSidebar() {
    this.sidebarAberta = !this.sidebarAberta;
  }

  alternarMenuPerfil(event: MouseEvent): void {
    event.stopPropagation();
    this.menuPerfilAberto = !this.menuPerfilAberto;
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  fecharMenuPerfil(): void {
    this.menuPerfilAberto = false;
  }
  fecharMenuMobileAoClicar(evento: MouseEvent, menu: HTMLDialogElement): void {
    const alvo = evento.target;

    if (alvo === menu || (alvo instanceof Element && alvo.closest('a.sidebar-item'))) {
      menu.close();
    }
  }

  fecharMenuMobileNoDesktop(menu: HTMLDialogElement): void {
    if (menu.open && !window.matchMedia('(max-width: 768px)').matches) {
      menu.close();
    }
  }
  async fecharMenuMobile(menu: HTMLDialogElement, evento?: Event): Promise<void> {
    evento?.preventDefault();

    if (!menu.open || menu.classList.contains('fechando')) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      menu.close();
      return;
    }

    const posicaoAtual = getComputedStyle(menu).transform;
    menu.classList.add('fechando');

    const saida = menu.animate(
      [
        { transform: posicaoAtual },
        { transform: 'translateX(-100%)' },
      ],
      { duration: 140, easing: 'ease-in', fill: 'forwards' },
    );

    await Promise.allSettled([saida.finished]);

    menu.close();
    saida.cancel();
    menu.classList.remove('fechando');
  }
}
