import { Component, HostListener } from '@angular/core';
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

export interface LoteMaterial {
  id: number;
  materialId: number;
  identificacao: string;
  quantidadeRecebida: number;
  validade: string | null;
  localizacao: string;
  custoUnitario: number;
  observacao: string;
}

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

  // Lotes iniciais fictícios para visualização dos detalhes
  lotes: LoteMaterial[] = [
    {
      id: 1,
      materialId: 1,
      identificacao: 'LT-2025-010',
      quantidadeRecebida: 150,
      validade: '2026-01-15',
      localizacao: 'Prateleira A1',
      custoUnitario: 0.35,
      observacao: '',
    },
    {
      id: 2,
      materialId: 1,
      identificacao: 'LT-2026-001',
      quantidadeRecebida: 300,
      validade: '2027-11-30',
      localizacao: 'Prateleira A2',
      custoUnitario: 0.38,
      observacao: '',
    },
    {
      id: 3,
      materialId: 2,
      identificacao: 'LT-2026-015',
      quantidadeRecebida: 18,
      validade: '2028-04-20',
      localizacao: 'Armário B1',
      custoUnitario: 24.5,
      observacao: '',
    },
    {
      id: 4,
      materialId: 3,
      identificacao: 'LT-2026-022',
      quantidadeRecebida: 120,
      validade: '2027-08-10',
      localizacao: 'Estante C2',
      custoUnitario: 4.9,
      observacao: '',
    },
    {
      id: 5,
      materialId: 4,
      identificacao: 'LT-2026-030',
      quantidadeRecebida: 520,
      validade: '2028-09-01',
      localizacao: 'Prateleira D1',
      custoUnitario: 0.42,
      observacao: '',
    },
    {
      id: 6,
      materialId: 5,
      identificacao: 'LT-2025-099',
      quantidadeRecebida: 12,
      validade: null,
      localizacao: 'Gaveta E2',
      custoUnitario: 18.0,
      observacao: '',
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

  // Controle do modal (cadastro e edição de material)
  modalAberto = false;
  materialEditandoId: number | null = null;

  // Campos do formulário de material
  formNome = '';
  formTipo: TipoMaterial = 'Medicamento';
  formDescricao = '';
  formUnidadeMedida = 'Unidade';
  formQuantidadeMinima = 0;
  formPossuiValidade = true;
  formSituacao: SituacaoMaterial = 'Ativo';

  // Controle do modal de adicionar lote
  modalLoteAberto = false;
  salvandoLote = false;
  errosLote: string[] = [];

  // Campos do formulário de lote
  loteMaterialId: number | null = null;
  loteIdentificacao = '';
  loteQuantidadeRecebida: number | null = null;
  loteValidade = '';
  loteLocalizacao = '';
  loteCustoUnitario: number | null = 0;
  loteObservacao = '';

  // Controle do modal de detalhes dos lotes
  materialDetalhesLotes: Material | null = null;

  @HostListener('document:keydown.escape')
  fecharModaisComEsc(): void {
    if (this.modalLoteAberto) {
      this.fecharModalLote();
      return;
    }
    if (this.modalAberto) {
      this.fecharModal();
      return;
    }
    if (this.materialDetalhesLotes) {
      this.fecharDetalhesLotes();
    }
  }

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

  get materiaisAtivos(): Material[] {
    return this.materiais.filter((item) => item.situacao === 'Ativo');
  }

  get materialSelecionadoLote(): Material | undefined {
    if (this.loteMaterialId === null) {
      return undefined;
    }
    return this.materiais.find((item) => item.id === Number(this.loteMaterialId));
  }

  get lotesDoMaterialSelecionado(): LoteMaterial[] {
    if (!this.materialDetalhesLotes) {
      return [];
    }
    return this.lotes.filter(
      (lote) => lote.materialId === this.materialDetalhesLotes!.id
    );
  }

  abrirModalNovoMaterial(): void {
    this.materialEditandoId = null;
    this.formNome = '';
    this.formTipo = 'Medicamento';
    this.formDescricao = '';
    this.formUnidadeMedida = 'Unidade';
    this.formQuantidadeMinima = 0;
    this.formPossuiValidade = true;
    this.formSituacao = 'Ativo';
    this.modalAberto = true;
  }

  abrirModalEdicao(material: Material, event?: Event): void {
    event?.stopPropagation();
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
        estoqueAtual: 0,
        possuiValidade: this.formPossuiValidade,
        situacao: this.formSituacao,
      };

      this.materiais = [novoMaterial, ...this.materiais];
    }

    this.fecharModal();
  }

  // Adicionar lote
  abrirModalAdicionarLote(): void {
    this.loteMaterialId = null;
    this.loteIdentificacao = '';
    this.loteQuantidadeRecebida = null;
    this.loteValidade = '';
    this.loteLocalizacao = '';
    this.loteCustoUnitario = 0;
    this.loteObservacao = '';
    this.errosLote = [];
    this.salvandoLote = false;
    this.modalLoteAberto = true;
  }

  fecharModalLote(): void {
    this.modalLoteAberto = false;
    this.salvandoLote = false;
    this.errosLote = [];
  }

  aoTrocarMaterialLote(): void {
    const material = this.materialSelecionadoLote;
    if (material && !material.possuiValidade) {
      this.loteValidade = '';
    }
  }

  salvarLote(): void {
    if (this.salvandoLote) {
      return;
    }

    const erros: string[] = [];
    const material = this.materialSelecionadoLote;

    if (!material) {
      erros.push('Selecione um material ativo.');
    }

    if (!this.loteIdentificacao.trim()) {
      erros.push('Informe a identificação do lote.');
    }

    const quantidade = Number(this.loteQuantidadeRecebida);
    if (
      this.loteQuantidadeRecebida === null ||
      Number.isNaN(quantidade) ||
      quantidade <= 0
    ) {
      erros.push('A quantidade recebida deve ser maior que zero.');
    }

    if (material?.possuiValidade && !this.loteValidade) {
      erros.push('Informe a validade para este material.');
    }

    const custo = Number(this.loteCustoUnitario);
    if (
      this.loteCustoUnitario === null ||
      Number.isNaN(custo) ||
      custo < 0
    ) {
      erros.push('O custo por unidade deve ser zero ou maior.');
    }

    if (erros.length > 0) {
      this.errosLote = erros;
      return;
    }

    this.salvandoLote = true;

    const novoLoteId =
      this.lotes.length > 0 ? Math.max(...this.lotes.map((l) => l.id)) + 1 : 1;

    const novoLote: LoteMaterial = {
      id: novoLoteId,
      materialId: material!.id,
      identificacao: this.loteIdentificacao.trim(),
      quantidadeRecebida: quantidade,
      validade: material!.possuiValidade ? this.loteValidade : null,
      localizacao: this.loteLocalizacao.trim(),
      custoUnitario: custo,
      observacao: this.loteObservacao.trim(),
    };

    this.lotes = [novoLote, ...this.lotes];

    this.materiais = this.materiais.map((item) =>
      item.id === material!.id
        ? { ...item, estoqueAtual: item.estoqueAtual + quantidade }
        : item
    );

    this.fecharModalLote();
  }

  // Detalhes dos lotes ao clicar em um material
  abrirDetalhesLotes(material: Material): void {
    this.materialDetalhesLotes = material;
  }

  fecharDetalhesLotes(): void {
    this.materialDetalhesLotes = null;
  }

  isLoteVencido(validade: string | null): boolean {
    if (!validade) {
      return false;
    }
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const [ano, mes, dia] = validade.split('-').map(Number);
    const dataValidade = new Date(ano, mes - 1, dia);
    return dataValidade < hoje;
  }

  formatarValidade(validade: string | null): string {
    if (!validade) {
      return 'Sem validade';
    }
    const [ano, mes, dia] = validade.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  limparFiltros(): void {
    this.termoBusca = '';
    this.filtroTipo = '';
    this.filtroSituacao = '';
  }
}