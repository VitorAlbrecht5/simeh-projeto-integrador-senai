import { Component, HostListener } from '@angular/core';
import { LucideChevronDown, LucideArrowLeftFromLine, LucideLayoutDashboard, LucidePill, LucideClipboardPen, LucideRotateCcwClock, LucideChartColumn, LucideUsers, LucideNetwork, LucideUserRoundCog, LucideLogOut } from '@lucide/angular';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LucideChevronDown, LucideArrowLeftFromLine, LucideLayoutDashboard, LucidePill, LucideClipboardPen, LucideRotateCcwClock, LucideChartColumn, LucideUsers, LucideNetwork, LucideUserRoundCog, LucideLogOut],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {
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

}
