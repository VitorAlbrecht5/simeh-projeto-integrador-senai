import { Component, ElementRef, ViewChild } from '@angular/core';


interface Responsavel {
  id: string;
  nome: string;
  iniciais: string;
  fotoUrl: string | null;
}


interface MaterialSolicitado {
  nome: string;
  quantidade: number;
  unidade: string;
}


interface SolicitacaoCard {
  id: string;
  data: string;
  dataExibicao: string;
  setor: string;
  solicitante: string;
  resumo: string;
  descricao: string;
  quantidadeMateriais: number;
  materiais: MaterialSolicitado[];
  responsavel: Responsavel | null;
}


type TituloColuna =
  | 'Pendentes'
  | 'Em andamento'
  | 'Concluídas'
  | 'Canceladas';


interface ColunaSolicitacoes {
  titulo: TituloColuna;
  solicitacoes: SolicitacaoCard[];
}


@Component({
  selector: 'app-solicitacoes',
  imports: [],
  templateUrl: './solicitacoes.component.html',
  styleUrl: './solicitacoes.component.css',
})
export class SolicitacoesComponent {
  @ViewChild('modalSolicitacao', { static: true })
  private modalSolicitacao!: ElementRef<HTMLDialogElement>;


  solicitacaoSelecionada: SolicitacaoCard | null = null;
  colunaSelecionada: TituloColuna | null = null;
  responsavelSelecionadoId = '';
  mensagemErro = '';


  responsaveis: Responsavel[] = [
    {
      id: 'usuario-1',
      nome: 'Vitor Albrecht',
      iniciais: 'VA',
      fotoUrl: null,
    },
    {
      id: 'usuario-2',
      nome: 'João',
      iniciais: 'J',
      fotoUrl: null,
    },
  ];


  colunas: ColunaSolicitacoes[] = [
    {
      titulo: 'Pendentes',
      solicitacoes: [
        {
          id: 'SIMEH00001',
          data: '2026-12-10',
          dataExibicao: '10/12/2026',
          setor: 'Enfermagem',
          solicitante: 'Maria Silva',
          resumo: 'Luvas descartáveis e outros materiais',
          descricao:
            'Reposição de materiais para os atendimentos do setor de Enfermagem.',
          quantidadeMateriais: 3,
          materiais: [
            {
              nome: 'Luvas descartáveis — tamanho M',
              quantidade: 2,
              unidade: 'Caixa',
            },
            {
              nome: 'Seringa de 10 ml',
              quantidade: 20,
              unidade: 'Unidade',
            },
            {
              nome: 'Gaze estéril',
              quantidade: 10,
              unidade: 'Pacote',
            },
          ],
          responsavel: null,
        },
      ],
    },
    {
      titulo: 'Em andamento',
      solicitacoes: [
        {
          id: 'SIMEH00002',
          data: '2026-12-10',
          dataExibicao: '10/12/2026',
          setor: 'Pronto atendimento',
          solicitante: 'Ana Costa',
          resumo: 'Reposição de seringas',
          descricao:
            'Reposição de seringas para os atendimentos do Pronto Atendimento.',
          quantidadeMateriais: 1,
          materiais: [
            {
              nome: 'Seringa de 10 ml',
              quantidade: 30,
              unidade: 'Unidade',
            },
          ],
          responsavel: this.responsaveis[0],
        },
      ],
    },
    {
      titulo: 'Concluídas',
      solicitacoes: [],
    },
    {
      titulo: 'Canceladas',
      solicitacoes: [],
    },
  ];


  get situacaoSelecionada(): string {
    switch (this.colunaSelecionada) {
      case 'Pendentes':
        return 'Pendente';
      case 'Em andamento':
        return 'Em andamento';
      case 'Concluídas':
        return 'Concluída';
      case 'Canceladas':
        return 'Cancelada';
      default:
        return '';
    }
  }


  abrirSolicitacao(id: string): void {
    for (const coluna of this.colunas) {
      const solicitacao = coluna.solicitacoes.find(
        (item) => item.id === id,
      );


      if (!solicitacao) {
        continue;
      }


      this.solicitacaoSelecionada = solicitacao;
      this.colunaSelecionada = coluna.titulo;


      // Guarda a escolha separadamente, sem alterar a solicitação.
      this.responsavelSelecionadoId = solicitacao.responsavel?.id ?? '';
      this.mensagemErro = '';


      if (!this.modalSolicitacao.nativeElement.open) {
        this.modalSolicitacao.nativeElement.showModal();
      }


      return;
    }
  }


  selecionarResponsavel(event: Event): void {
    const select = event.target as HTMLSelectElement;


    this.responsavelSelecionadoId = select.value;
    this.mensagemErro = '';
  }


  iniciarAtendimento(): void {
    const solicitacao = this.solicitacaoSelecionada;


    if (!solicitacao || this.colunaSelecionada !== 'Pendentes') {
      return;
    }


    const responsavel = this.responsaveis.find(
      (item) => item.id === this.responsavelSelecionadoId,
    );


    if (!responsavel) {
      this.mensagemErro = 'Selecione um responsável para iniciar.';
      return;
    }


    const origem = this.colunas.find(
      (coluna) => coluna.titulo === 'Pendentes',
    );


    const destino = this.colunas.find(
      (coluna) => coluna.titulo === 'Em andamento',
    );


    if (!origem || !destino) {
      return;
    }


    const existeNaOrigem = origem.solicitacoes.some(
      (item) => item.id === solicitacao.id,
    );


    if (!existeNaOrigem) {
      return;
    }


    const solicitacaoAtualizada: SolicitacaoCard = {
      ...solicitacao,
      responsavel,
    };


    origem.solicitacoes = origem.solicitacoes.filter(
      (item) => item.id !== solicitacao.id,
    );


    destino.solicitacoes = [
      ...destino.solicitacoes,
      solicitacaoAtualizada,
    ];


    this.fecharSolicitacao();
  }


  fecharSolicitacao(): void {
    this.modalSolicitacao.nativeElement.close();
  }


  limparSelecao(): void {
    this.solicitacaoSelecionada = null;
    this.colunaSelecionada = null;
    this.responsavelSelecionadoId = '';
    this.mensagemErro = '';
  }
}

