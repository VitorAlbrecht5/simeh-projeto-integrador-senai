import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucidePackagePlus,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideX,
} from '@lucide/angular';

export type TipoMaterial = 'Medicamento' | 'Material hospitalar';
export type SituacaoMaterial = 'Ativo' | 'Inativo';

export interface Material {
  id: number;
  nome: string;
  tipo: TipoMaterial;
  descricao: string;
  unidadeMedida: string;
  quantidadeMinima: number;
  estoqueAtual: number;
  possuiValidade: boolean;
  situacao: SituacaoMaterial;
}

@Component({
  selector: 'app-estoque',
  imports: [
    FormsModule,
    LucidePlus,
    LucidePackagePlus,
    LucideSearch,
    LucidePencil,
    LucideX,
  ],
  templateUrl: './estoque.component.html',
  styleUrl: './estoque.component.css',
})
export class EstoqueComponent {
  // Lista inicial com dados fictícios
  materiais: Material[] = [
    {
      id: 1,
      nome: 'Dipirona Sódica 500mg',
      tipo: 'Medicamento',
      descricao: 'Analgésico e antitérmico de uso oral.',
      unidadeMedida: 'Comprimido',
      quantidadeMinima: 200,
      estoqueAtual: 450,
      possuiValidade: true,
      situacao: 'Ativo',
    },
    {
      id: 2,
      nome: 'Luva de Procedimento Látex (M)',
      tipo: 'Material hospitalar',
      descricao: 'Luva não estéril ambidestra, caixa com 100 unidades.',
      unidadeMedida: 'Caixa',
      quantidadeMinima: 30,
      estoqueAtual: 18,
      possuiValidade: true,
      situacao: 'Ativo',
    },
    {
      id: 3,
      nome: 'Soro Fisiológico 0,9% 500ml',
      tipo: 'Medicamento',
      descricao: 'Solução injetável de cloreto de sódio.',
      unidadeMedida: 'Frasco',
      quantidadeMinima: 80,
      estoqueAtual: 120,
      possuiValidade: true,
      situacao: 'Ativo',
    },
    {
      id: 4,
      nome: 'Seringa Descartável 5ml sem Agulha',
      tipo: 'Material hospitalar',
      descricao: 'Seringa estéril de uso único com bico Luer Slip.',
      unidadeMedida: 'Unidade',
      quantidadeMinima: 300,
      estoqueAtual: 520,
      possuiValidade: true,
      situacao: 'Ativo',
    },
    {
      id: 5,
      nome: 'Termômetro Clínico Digital',
      tipo: 'Material hospitalar',
      descricao: 'Termômetro digital axilar resistente à água.',
      unidadeMedida: 'Unidade',
      quantidadeMinima: 15,
      estoqueAtual: 12,
      possuiValidade: false,
      situacao: 'Inativo',
    },
  ];

  unidadesMedidaOpcoes: string[] = [
    'Unidade',
    'Comprimido',
    'Frasco',
    'Caixa',
    'Ampola',
    'Pacote',
    'Rolo',
  ];

  // Filtros e busca
  termoBusca = '';
  filtroTipo = '';
  filtroSituacao = '';

  // Controle do modal (cadastro e edição)
  modalAberto = false;
  materialEditandoId: number | null = null;

  // Campos do formulário (sem estoqueAtual, conforme requisito)
  formNome = '';
  formTipo: TipoMaterial = 'Medicamento';
  formDescricao = '';
  formUnidadeMedida = 'Unidade';
  formQuantidadeMinima = 0;
  formPossuiValidade = true;
  formSituacao: SituacaoMaterial = 'Ativo';

  get materiaisFiltrados(): Material[] {
    const busca = this.termoBusca.trim().toLowerCase();

    return this.materiais.filter((item) => {
      const correspondeBusca =
        !busca ||
        item.nome.toLowerCase().includes(busca) ||
        item.descricao.toLowerCase().includes(busca);

      const correspondeTipo =
        !this.filtroTipo || item.tipo === this.filtroTipo;

      const correspondeSituacao =
        !this.filtroSituacao || item.situacao === this.filtroSituacao;

      return correspondeBusca && correspondeTipo && correspondeSituacao;
    });
  }

  abrirModalNovoMaterial(): void {
    this.materialEditandoId = null;
    this.formNome = '';
    this.formTipo = 'Medicamento';
    this.formDescricao = '';
    this.formUnidadeMedida = 'Unidade';
    this.formQuantidadeMinima = 0;
    this.formPossuiValidade = true;
    this.formSituacao = 'Ativo'; // Inicia sempre como Ativo
    this.modalAberto = true;
  }

  abrirModalEdicao(material: Material): void {
    this.materialEditandoId = material.id;
    this.formNome = material.nome;
    this.formTipo = material.tipo;
    this.formDescricao = material.descricao;
    this.formUnidadeMedida = material.unidadeMedida;
    this.formQuantidadeMinima = material.quantidadeMinima;
    this.formPossuiValidade = material.possuiValidade;
    this.formSituacao = material.situacao;
    this.modalAberto = true;
  }

  fecharModal(): void {
    this.modalAberto = false;
    this.materialEditandoId = null;
  }

  salvarMaterial(): void {
    if (!this.formNome.trim()) {
      return;
    }

    if (this.materialEditandoId !== null) {
      this.materiais = this.materiais.map((item) =>
        item.id === this.materialEditandoId
          ? {
              ...item,
              nome: this.formNome.trim(),
              tipo: this.formTipo,
              descricao: this.formDescricao.trim(),
              unidadeMedida: this.formUnidadeMedida,
              quantidadeMinima: Number(this.formQuantidadeMinima) || 0,
              possuiValidade: this.formPossuiValidade,
              situacao: this.formSituacao,
            }
          : item
      );
    } else {
      const novoId =
        this.materiais.length > 0
          ? Math.max(...this.materiais.map((m) => m.id)) + 1
          : 1;

      const novoMaterial: Material = {
        id: novoId,
        nome: this.formNome.trim(),
        tipo: this.formTipo,
        descricao: this.formDescricao.trim(),
        unidadeMedida: this.formUnidadeMedida,
        quantidadeMinima: Number(this.formQuantidadeMinima) || 0,
        estoqueAtual: 0, // Novo material inicia com 0 até a entrada de lotes
        possuiValidade: this.formPossuiValidade,
        situacao: this.formSituacao,
      };

      this.materiais = [novoMaterial, ...this.materiais];
    }

    this.fecharModal();
  }

  limparFiltros(): void {
    this.termoBusca = '';
    this.filtroTipo = '';
    this.filtroSituacao = '';
  }
}