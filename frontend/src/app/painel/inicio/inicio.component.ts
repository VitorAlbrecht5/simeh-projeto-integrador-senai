import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChevronDown } from '@lucide/angular';

interface IndicadorPainel {
  id: string;
  quantidade: number;
  descricao: string;
}

interface AlertaEstoque {
  id: string;
  tipo: 'lote-vencido' | 'estoque-baixo';
  titulo: string;
  material: string;
  detalhe: string;
}

interface SolicitacaoRecente {
  id: string;
  setor: string;
  solicitante: string;
  data: string;
  dataExibicao: string;
  situacao: 'Pendente' | 'Em andamento';
}

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, LucideChevronDown],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent {
  private readonly hoje = new Date();

  readonly dataAtual = [
    this.hoje.getFullYear(),
    String(this.hoje.getMonth() + 1).padStart(2, '0'),
    String(this.hoje.getDate()).padStart(2, '0'),
  ].join('-');

  readonly dataAtualExibicao = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(this.hoje);

  // Dados de exemplo para montar o visual do painel.
  readonly indicadores: IndicadorPainel[] = [
    {
      id: 'pendentes',
      quantidade: 6,
      descricao: 'Pendentes',
    },
    {
      id: 'em-andamento',
      quantidade: 6,
      descricao: 'Em andamento',
    },
    {
      id: 'estoque-baixo',
      quantidade: 2,
      descricao: 'Materiais abaixo do mínimo',
    },
    {
      id: 'lotes-vencidos',
      quantidade: 1,
      descricao: 'Lote vencido',
    },
  ];

  readonly alertasEstoque: AlertaEstoque[] = [
    {
      id: 'alerta-1',
      tipo: 'lote-vencido',
      titulo: 'Lote vencido',
      material: 'Dipirona Sódica 500mg',
      detalhe:
        'LT-2025-010 · 150 comprimidos · Venceu em 15/01/2026',
    },
    {
      id: 'alerta-2',
      tipo: 'estoque-baixo',
      titulo: 'Estoque baixo',
      material: 'Luva de Procedimento Látex (M)',
      detalhe: '18 caixas disponíveis · Mínimo de 30',
    },
    {
      id: 'alerta-3',
      tipo: 'estoque-baixo',
      titulo: 'Estoque baixo',
      material: 'Soro Fisiológico 0,9% 500ml',
      detalhe: '60 frascos disponíveis · Mínimo de 80',
    },
  ];

  readonly solicitacoesRecentes: SolicitacaoRecente[] = [
    {
      id: 'SIMEH00003',
      setor: 'Centro Cirúrgico',
      solicitante: 'Beatriz Ramos',
      data: '2026-12-14',
      dataExibicao: '14/12/2026',
      situacao: 'Pendente',
    },
    {
      id: 'SIMEH00004',
      setor: 'Recepção',
      solicitante: 'Lucas Andrade',
      data: '2026-12-14',
      dataExibicao: '14/12/2026',
      situacao: 'Pendente',
    },
    {
      id: 'SIMEH00008',
      setor: 'Nutrição',
      solicitante: 'Mariana Ferreira',
      data: '2026-12-14',
      dataExibicao: '14/12/2026',
      situacao: 'Em andamento',
    },
    {
      id: 'SIMEH00005',
      setor: 'Laboratório',
      solicitante: 'Camila Ribeiro',
      data: '2026-12-13',
      dataExibicao: '13/12/2026',
      situacao: 'Pendente',
    },
    {
      id: 'SIMEH00009',
      setor: 'Fisioterapia',
      solicitante: 'Diego Pereira',
      data: '2026-12-13',
      dataExibicao: '13/12/2026',
      situacao: 'Em andamento',
    },
  ];
}
