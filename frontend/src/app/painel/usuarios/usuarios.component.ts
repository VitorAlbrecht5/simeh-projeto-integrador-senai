import { Component, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucidePlus, LucideX } from '@lucide/angular';

export type SituacaoUsuario = 'Ativo' | 'Inativo';
export type PerfilAcesso =
  | 'Administrador do Sistema'
  | 'Responsável pelo Estoque'
  | 'Funcionário do Estoque'
  | 'Solicitante';

export interface UsuarioItem {
  id: number;
  nome: string;
  email: string;
  cargo: string;
  setor: string;
  perfilAcesso: PerfilAcesso;
  situacao: SituacaoUsuario;
  fotoUrl: string | null;
}

@Component({
  selector: 'app-usuarios',
  imports: [FormsModule, LucidePlus, LucideX],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css',
})
export class UsuariosComponent {
  readonly setoresSistema: string[] = [
    'UTI',
    'Farmácia',
    'Administração',
    'Pronto Atendimento',
    'Enfermaria',
  ];

  readonly perfisAcesso: PerfilAcesso[] = [
    'Administrador do Sistema',
    'Responsável pelo Estoque',
    'Funcionário do Estoque',
    'Solicitante',
  ];

  readonly imagemPadraoUrl =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="32" fill="#e5e7eb"/>
        <circle cx="32" cy="24" r="11" fill="#9ca3af"/>
        <path d="M12 54c3.5-9.5 11.5-15 20-15s16.5 5.5 20 15" fill="#9ca3af"/>
      </svg>`
    );

  usuarios: UsuarioItem[] = [
    {
      id: 1,
      nome: 'Maria Silva',
      email: 'maria@example.com',
      cargo: 'Enfermeira',
      setor: 'UTI',
      perfilAcesso: 'Solicitante',
      situacao: 'Ativo',
      fotoUrl: null,
    },
    {
      id: 2,
      nome: 'João Oliveira',
      email: 'joao@example.com',
      cargo: 'Auxiliar de estoque',
      setor: 'Farmácia',
      perfilAcesso: 'Funcionário do Estoque',
      situacao: 'Ativo',
      fotoUrl: null,
    },
    {
      id: 3,
      nome: 'Carlos Mendes',
      email: 'carlos@example.com',
      cargo: 'Farmacêutico',
      setor: 'Farmácia',
      perfilAcesso: 'Responsável pelo Estoque',
      situacao: 'Ativo',
      fotoUrl: null,
    },
    {
      id: 4,
      nome: 'Ana Costa',
      email: 'ana@example.com',
      cargo: 'Assistente administrativa',
      setor: 'Administração',
      perfilAcesso: 'Solicitante',
      situacao: 'Inativo',
      fotoUrl: null,
    },
  ];

  modalAberto = false;
  errosFormulario: string[] = [];

  formFotoPreview: string | null = null;
  formNome = '';
  formEmail = '';
  formCargo = '';
  formSetor = this.setoresSistema[0];
  formPerfilAcesso: PerfilAcesso = 'Solicitante';
  formSituacao: SituacaoUsuario = 'Ativo';

  @HostListener('document:keydown.escape')
  fecharComEsc(): void {
    if (this.modalAberto) {
      this.fecharModal();
    }
  }

  abrirModalNovoUsuario(): void {
    this.formFotoPreview = null;
    this.formNome = '';
    this.formEmail = '';
    this.formCargo = '';
    this.formSetor = this.setoresSistema[0];
    this.formPerfilAcesso = 'Solicitante';
    this.formSituacao = 'Ativo';
    this.errosFormulario = [];
    this.modalAberto = true;
  }

  fecharModal(): void {
    this.modalAberto = false;
    this.errosFormulario = [];
  }

  aoSelecionarImagem(event: Event): void {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    if (!arquivo) {
      return;
    }

    const leitor = new FileReader();
    leitor.onload = () => {
      this.formFotoPreview =
        typeof leitor.result === 'string' ? leitor.result : this.imagemPadraoUrl;
    };
    leitor.readAsDataURL(arquivo);
    input.value = '';
  }

  cadastrarUsuario(): void {
    const erros: string[] = [];
    const nomeLimpo = this.formNome.trim();
    const emailLimpo = this.formEmail.trim().toLowerCase();
    const cargoLimpo = this.formCargo.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nomeLimpo) {
      erros.push('Informe o nome do usuário.');
    }

    if (!emailLimpo) {
      erros.push('Informe o e-mail do usuário.');
    } else if (!emailRegex.test(emailLimpo)) {
      erros.push('Informe um e-mail em formato válido.');
    } else if (
      this.usuarios.some((u) => u.email.trim().toLowerCase() === emailLimpo)
    ) {
      erros.push('Já existe um usuário cadastrado com este e-mail.');
    }

    if (!this.setoresSistema.includes(this.formSetor)) {
      erros.push('Selecione um setor válido.');
    }

    if (!this.perfisAcesso.includes(this.formPerfilAcesso)) {
      erros.push('Selecione um perfil de acesso válido.');
    }

    if (erros.length > 0) {
      this.errosFormulario = erros;
      return;
    }

    const novoId =
      this.usuarios.length > 0
        ? Math.max(...this.usuarios.map((u) => u.id)) + 1
        : 1;

    const novoUsuario: UsuarioItem = {
      id: novoId,
      nome: nomeLimpo,
      email: emailLimpo,
      cargo: cargoLimpo,
      setor: this.formSetor,
      perfilAcesso: this.formPerfilAcesso,
      situacao: this.formSituacao,
      fotoUrl: this.formFotoPreview || this.imagemPadraoUrl,
    };

    this.usuarios = [...this.usuarios, novoUsuario];
    this.fecharModal();
  }

  obterIniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) {
      return '';
    }
    if (partes.length === 1) {
      return partes[0].slice(0, 2).toUpperCase();
    }
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }
}
