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
  abertoEm?: string;
  setor: string;
  solicitante: string;
  resumo: string;
  descricao: string;
  quantidadeMateriais: number;
  materiais: MaterialSolicitado[];
  responsavel: Responsavel | null;
  movimentacoes?: MovimentacaoSolicitacao[];
}


type TituloColuna =
  | 'Pendentes'
  | 'Em andamento'
  | 'Concluídas'
  | 'Canceladas';


type MovimentacaoSolicitacao = {
  autor: string;
  dataHora: string;
} & (
    | { tipo: 'mudanca-situacao'; destino: TituloColuna; responsavel: string }
    | {
      tipo: 'troca-responsavel';
      responsavelAnterior: string | null;
      novoResponsavel: string;
    }
  );

type EventoHistorico =
  | { tipo: 'abertura'; autor: string; dataHora: string }
  | MovimentacaoSolicitacao;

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


  // Usuário da sessão de teste. Na integração, use a identidade da sessão autenticada.
  private readonly usuarioLogado = this.responsaveis[0];

  private readonly formatoDataHora = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  });

  colunas: ColunaSolicitacoes[] = [
    {
      titulo: 'Pendentes',
      solicitacoes: [
        {
          id: 'SIMEH00001',
          data: '2026-12-10',
          dataExibicao: '10/12/2026',
          abertoEm: '2026-12-10T08:35:00-03:00',
          setor: 'Enfermagem',
          solicitante: 'Maria Silva',
          resumo: 'Luvas descartáveis e outros materiais',
          descricao: 'Reposição de materiais para os atendimentos do setor de Enfermagem.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Luvas descartáveis - tamanho M', quantidade: 2, unidade: 'Caixa' },
            { nome: 'Seringa de 10 ml', quantidade: 20, unidade: 'Unidade' },
            { nome: 'Gaze estéril', quantidade: 10, unidade: 'Pacote' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00003',
          data: '2026-12-14',
          dataExibicao: '14/12/2026',
          abertoEm: '2026-12-14T09:10:00-03:00',
          setor: 'Centro cirúrgico',
          solicitante: 'Beatriz Ramos',
          resumo: 'Reposição para a sala de preparo',
          descricao: 'Repor os materiais de proteção usados na preparação das equipes do turno da manhã.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Avental descartável G', quantidade: 30, unidade: 'Unidade' },
            { nome: 'Touca descartável', quantidade: 2, unidade: 'Pacote' },
            { nome: 'Máscara cirúrgica', quantidade: 3, unidade: 'Caixa' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00004',
          data: '2026-12-14',
          dataExibicao: '14/12/2026',
          abertoEm: '2026-12-14T10:20:00-03:00',
          setor: 'Recepção',
          solicitante: 'Lucas Andrade',
          resumo: 'Papelaria para o balcão',
          descricao: 'O estoque do balcão está abaixo do mínimo para os atendimentos desta semana.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Papel A4', quantidade: 5, unidade: 'Resma' },
            { nome: 'Caneta esferográfica azul', quantidade: 12, unidade: 'Unidade' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00005',
          data: '2026-12-13',
          dataExibicao: '13/12/2026',
          abertoEm: '2026-12-13T13:45:00-03:00',
          setor: 'Laboratório',
          solicitante: 'Camila Ribeiro',
          resumo: 'Insumos para identificação de amostras',
          descricao: 'Separar os insumos para a bancada de triagem de amostras.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Etiqueta para tubo', quantidade: 4, unidade: 'Rolo' },
            { nome: 'Marcador permanente preto', quantidade: 6, unidade: 'Unidade' },
            { nome: 'Suporte para tubos', quantidade: 2, unidade: 'Unidade' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00006',
          data: '2026-12-12',
          dataExibicao: '12/12/2026',
          abertoEm: '2026-12-12T14:50:00-03:00',
          setor: 'Manutenção',
          solicitante: 'Pedro Martins',
          resumo: 'Reposição de lâmpadas no corredor',
          descricao: 'Substituir as lâmpadas queimadas no corredor de acesso aos consultórios.',
          quantidadeMateriais: 1,
          materiais: [
            { nome: 'Lâmpada LED 12 W', quantidade: 8, unidade: 'Unidade' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00007',
          data: '2026-12-11',
          dataExibicao: '11/12/2026',
          abertoEm: '2026-12-11T11:05:00-03:00',
          setor: 'Higienização',
          solicitante: 'Renata Almeida',
          resumo: 'Materiais para limpeza do ambulatório',
          descricao: 'Repor os itens do carrinho de limpeza do segundo andar.',
          quantidadeMateriais: 4,
          materiais: [
            { nome: 'Pano de microfibra', quantidade: 15, unidade: 'Unidade' },
            { nome: 'Saco de lixo 50 L', quantidade: 4, unidade: 'Pacote' },
            { nome: 'Rodo 40 cm', quantidade: 2, unidade: 'Unidade' },
            { nome: 'Balde 12 L', quantidade: 2, unidade: 'Unidade' },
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
          abertoEm: '2026-12-10T08:15:00-03:00',
          setor: 'Pronto atendimento',
          solicitante: 'Ana Costa',
          resumo: 'Reposição de seringas',
          descricao: 'Reposição de seringas para os atendimentos do Pronto Atendimento.',
          quantidadeMateriais: 1,
          materiais: [
            { nome: 'Seringa de 10 ml', quantidade: 30, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[0],
        },
        {
          id: 'SIMEH00008',
          data: '2026-12-14',
          dataExibicao: '14/12/2026',
          abertoEm: '2026-12-14T07:50:00-03:00',
          setor: 'Nutrição',
          solicitante: 'Mariana Ferreira',
          resumo: 'Identificação das refeições',
          descricao: 'Separação dos itens para a cozinha distribuir as refeições do próximo turno.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Etiqueta para bandeja', quantidade: 3, unidade: 'Rolo' },
            { nome: 'Caneta para quadro branco', quantidade: 4, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[1],
        },
        {
          id: 'SIMEH00009',
          data: '2026-12-13',
          dataExibicao: '13/12/2026',
          abertoEm: '2026-12-13T10:40:00-03:00',
          setor: 'Fisioterapia',
          solicitante: 'Diego Pereira',
          resumo: 'Reposição na sala de exercícios',
          descricao: 'Os materiais estão em conferência antes da entrega à sala de exercícios.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Faixa elástica leve', quantidade: 6, unidade: 'Unidade' },
            { nome: 'Faixa elástica média', quantidade: 6, unidade: 'Unidade' },
            { nome: 'Colchonete lavável', quantidade: 3, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[0],
        },
        {
          id: 'SIMEH00010',
          data: '2026-12-12',
          dataExibicao: '12/12/2026',
          abertoEm: '2026-12-12T09:25:00-03:00',
          setor: 'TI',
          solicitante: 'Júlia Moreira',
          resumo: 'Acessórios para três estações',
          descricao: 'Preparar os periféricos para as novas estações da recepção.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Mouse USB', quantidade: 3, unidade: 'Unidade' },
            { nome: 'Teclado USB', quantidade: 3, unidade: 'Unidade' },
            { nome: 'Cabo de rede de 3 m', quantidade: 3, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[1],
        },
        {
          id: 'SIMEH00011',
          data: '2026-12-11',
          dataExibicao: '11/12/2026',
          abertoEm: '2026-12-11T14:00:00-03:00',
          setor: 'Lavanderia',
          solicitante: 'André Santos',
          resumo: 'Reposição de sacos para enxoval',
          descricao: 'Conferir as medidas e encaminhar os sacos para a área de separação.',
          quantidadeMateriais: 1,
          materiais: [
            { nome: 'Saco de tecido para enxoval', quantidade: 12, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[0],
        },
        {
          id: 'SIMEH00012',
          data: '2026-12-10',
          dataExibicao: '10/12/2026',
          abertoEm: '2026-12-10T15:35:00-03:00',
          setor: 'Radiologia',
          solicitante: 'Fernanda Rocha',
          resumo: 'Materiais para a sala de exame',
          descricao: 'Separar os materiais e combinar a entrega entre os atendimentos.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Lençol de papel 70 cm', quantidade: 6, unidade: 'Rolo' },
            { nome: 'Protetor descartável para maca', quantidade: 2, unidade: 'Pacote' },
          ],
          responsavel: this.responsaveis[1],
        },
      ],
    },
    {
      titulo: 'Concluídas',
      solicitacoes: [
        {
          id: 'SIMEH00013',
          data: '2026-12-13',
          dataExibicao: '13/12/2026',
          abertoEm: '2026-12-13T08:50:00-03:00',
          setor: 'Farmácia',
          solicitante: 'Rafael Gomes',
          resumo: 'Organização das prateleiras',
          descricao: 'Os materiais foram entregues e recebidos pela equipe da farmácia.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Organizador plástico pequeno', quantidade: 10, unidade: 'Unidade' },
            { nome: 'Etiqueta de prateleira', quantidade: 2, unidade: 'Rolo' },
          ],
          responsavel: this.responsaveis[0],
        },
        {
          id: 'SIMEH00014',
          data: '2026-12-12',
          dataExibicao: '12/12/2026',
          abertoEm: '2026-12-12T09:45:00-03:00',
          setor: 'Almoxarifado',
          solicitante: 'Patrícia Melo',
          resumo: 'Identificação das caixas de estoque',
          descricao: 'As caixas foram identificadas na conferência semanal.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Etiqueta adesiva A6', quantidade: 3, unidade: 'Pacote' },
            { nome: 'Fita adesiva transparente', quantidade: 8, unidade: 'Rolo' },
          ],
          responsavel: this.responsaveis[1],
        },
        {
          id: 'SIMEH00015',
          data: '2026-12-11',
          dataExibicao: '11/12/2026',
          abertoEm: '2026-12-11T10:55:00-03:00',
          setor: 'Administração',
          solicitante: 'Carla Nunes',
          resumo: 'Arquivamento de formulários',
          descricao: 'As pastas foram entregues ao arquivo administrativo.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Pasta catálogo', quantidade: 12, unidade: 'Unidade' },
            { nome: 'Envelope kraft A4', quantidade: 25, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[0],
        },
        {
          id: 'SIMEH00016',
          data: '2026-12-09',
          dataExibicao: '09/12/2026',
          abertoEm: '2026-12-09T11:20:00-03:00',
          setor: 'Odontologia',
          solicitante: 'Bruno Teixeira',
          resumo: 'Reposição de kits descartáveis',
          descricao: 'Os itens foram conferidos e recebidos pela equipe do consultório.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Babador descartável', quantidade: 4, unidade: 'Pacote' },
            { nome: 'Copo descartável 50 ml', quantidade: 3, unidade: 'Pacote' },
            { nome: 'Campo descartável', quantidade: 2, unidade: 'Caixa' },
          ],
          responsavel: this.responsaveis[1],
        },
        {
          id: 'SIMEH00017',
          data: '2026-12-08',
          dataExibicao: '08/12/2026',
          abertoEm: '2026-12-08T13:05:00-03:00',
          setor: 'Ambulatório',
          solicitante: 'Sofia Lima',
          resumo: 'Reposição para a sala de curativos',
          descricao: 'O setor confirmou o recebimento dos três materiais.',
          quantidadeMateriais: 3,
          materiais: [
            { nome: 'Gaze não estéril', quantidade: 8, unidade: 'Pacote' },
            { nome: 'Atadura de crepe 10 cm', quantidade: 12, unidade: 'Unidade' },
            { nome: 'Fita microporosa 25 mm', quantidade: 6, unidade: 'Rolo' },
          ],
          responsavel: this.responsaveis[0],
        },
      ],
    },
    {
      titulo: 'Canceladas',
      solicitacoes: [
        {
          id: 'SIMEH00018',
          data: '2026-12-14',
          dataExibicao: '14/12/2026',
          abertoEm: '2026-12-14T08:05:00-03:00',
          setor: 'Recepção',
          solicitante: 'Isabela Castro',
          resumo: 'Segunda via de etiquetas',
          descricao: 'Pedido duplicado. O setor confirmou que a solicitação anterior já atendia à demanda.',
          quantidadeMateriais: 1,
          materiais: [
            { nome: 'Etiqueta para crachá provisório', quantidade: 2, unidade: 'Pacote' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00019',
          data: '2026-12-12',
          dataExibicao: '12/12/2026',
          abertoEm: '2026-12-12T14:15:00-03:00',
          setor: 'Manutenção',
          solicitante: 'Marcelo Duarte',
          resumo: 'Fixação de suportes na sala 4',
          descricao: 'A instalação foi cancelada após a mudança de local dos suportes.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Parafuso 5 × 40 mm', quantidade: 20, unidade: 'Unidade' },
            { nome: 'Bucha nº 8', quantidade: 20, unidade: 'Unidade' },
          ],
          responsavel: this.responsaveis[1],
        },
        {
          id: 'SIMEH00020',
          data: '2026-12-11',
          dataExibicao: '11/12/2026',
          abertoEm: '2026-12-11T10:30:00-03:00',
          setor: 'Nutrição',
          solicitante: 'Helena Dias',
          resumo: 'Bandejas para treinamento',
          descricao: 'O treinamento foi adiado e os materiais já disponíveis serão usados na nova data.',
          quantidadeMateriais: 1,
          materiais: [
            { nome: 'Bandeja plástica', quantidade: 10, unidade: 'Unidade' },
          ],
          responsavel: null,
        },
        {
          id: 'SIMEH00021',
          data: '2026-12-10',
          dataExibicao: '10/12/2026',
          abertoEm: '2026-12-10T15:10:00-03:00',
          setor: 'Radiologia',
          solicitante: 'Gustavo Vieira',
          resumo: 'Reposição de papel para impressora',
          descricao: 'A equipe cancelou o pedido após confirmar que havia papel suficiente no armário.',
          quantidadeMateriais: 1,
          materiais: [
            { nome: 'Papel A4', quantidade: 2, unidade: 'Resma' },
          ],
          responsavel: this.responsaveis[0],
        },
        {
          id: 'SIMEH00022',
          data: '2026-12-09',
          dataExibicao: '09/12/2026',
          abertoEm: '2026-12-09T16:20:00-03:00',
          setor: 'Administração',
          solicitante: 'Larissa Mendes',
          resumo: 'Materiais para reunião presencial',
          descricao: 'A reunião passou para o formato remoto.',
          quantidadeMateriais: 2,
          materiais: [
            { nome: 'Bloco de anotações', quantidade: 15, unidade: 'Unidade' },
            { nome: 'Caneta esferográfica preta', quantidade: 15, unidade: 'Unidade' },
          ],
          responsavel: null,
        },
      ],
    },
  ];

  termoPesquisa = '';

  get colunasFiltradas(): ColunaSolicitacoes[] {
    const termo = this.normalizarPesquisa(this.termoPesquisa).trim();

    if (!termo) {
      return this.colunas;
    }

    const palavras = termo.split(/\s+/);

    return this.colunas.map((coluna) => ({
      ...coluna,
      solicitacoes: coluna.solicitacoes.filter((solicitacao) => {
        const texto = this.normalizarPesquisa([
          solicitacao.id,
          solicitacao.setor,
          solicitacao.solicitante,
          solicitacao.resumo,
          solicitacao.responsavel?.nome ?? '',
          ...solicitacao.materiais.map((material) => material.nome),
        ].join(' '));

        return palavras.every((palavra) => texto.includes(palavra));
      }),
    }));
  }

  private normalizarPesquisa(texto: string): string {
    return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  }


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


  get historicoSelecionado(): EventoHistorico[] {
    const solicitacao = this.solicitacaoSelecionada;

    if (!solicitacao) {
      return [];
    }

    return [
      {
        tipo: 'abertura',
        autor: solicitacao.solicitante,
        dataHora: solicitacao.abertoEm ?? solicitacao.data,
      },
      ...(solicitacao.movimentacoes ?? []),
    ];
  }

  exibirDataHistorico(dataHora: string): string {
    // Os chamados antigos podem ter apenas a data de abertura.
    if (dataHora.length === 10) {
      return dataHora.split('-').reverse().join('/') + ' · Horário indisponível';
    }

    return this.formatoDataHora.format(new Date(dataHora));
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


    const atual = origem.solicitacoes.find((item) => item.id === solicitacao.id);

    if (!atual) {
      return;
    }

    const solicitacaoAtualizada: SolicitacaoCard = {
      ...atual,
      responsavel,
      movimentacoes: [
        ...(atual.movimentacoes ?? []),
        {
          tipo: 'mudanca-situacao',
          destino: destino.titulo,
          responsavel: responsavel.nome,
          autor: this.usuarioLogado.nome,
          dataHora: new Date().toISOString(),
        },
      ],
    };


    origem.solicitacoes = origem.solicitacoes.filter(
      (item) => item.id !== solicitacao.id,
    );


    destino.solicitacoes = [
      ...destino.solicitacoes,
      solicitacaoAtualizada,
    ];


    this.solicitacaoSelecionada = solicitacaoAtualizada;
    this.colunaSelecionada = destino.titulo;
    void this.fecharSolicitacao();
  }


  async fecharSolicitacao(event?: Event): Promise<void> {
    event?.preventDefault();

    const modal = this.modalSolicitacao.nativeElement;

    if (!modal.open || modal.classList.contains('fechando')) {
      return;
    }

    modal.classList.add('fechando');

    const animacoes = modal.getAnimations();

    if (animacoes.length > 0) {
      await Promise.allSettled(animacoes.map((animacao) => animacao.finished));
    }

    modal.close();
    modal.classList.remove('fechando');
  }


  limparSelecao(): void {
    this.solicitacaoSelecionada = null;
    this.colunaSelecionada = null;
    this.responsavelSelecionadoId = '';
    this.mensagemErro = '';
  }

  fecharAoClicarFora(event: MouseEvent): void {
    const modal = this.modalSolicitacao.nativeElement;

    if (event.target !== modal) {
      return;
    }

    const { left, right, top, bottom } = modal.getBoundingClientRect();
    const clicouFora =
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom;

    if (clicouFora) {
      void this.fecharSolicitacao();
    }
  }

  get podeEditarResponsavel(): boolean {
    return (
      this.colunaSelecionada === 'Pendentes' ||
      this.colunaSelecionada === 'Em andamento'
    );
  }

  trocarResponsavel(): void {
    const solicitacao = this.solicitacaoSelecionada;

    if (!solicitacao || this.colunaSelecionada !== 'Em andamento') {
      return;
    }

    const responsavel = this.responsaveis.find(
      (item) => item.id === this.responsavelSelecionadoId,
    );

    if (!responsavel) {
      this.mensagemErro = 'Selecione um responsável válido.';
      return;
    }

    const coluna = this.colunas.find((item) => item.titulo === 'Em andamento');
    const atual = coluna?.solicitacoes.find((item) => item.id === solicitacao.id);

    if (!coluna || !atual || atual.responsavel?.id === responsavel.id) {
      return;
    }

    const atualizada: SolicitacaoCard = {
      ...atual,
      responsavel,
      movimentacoes: [
        ...(atual.movimentacoes ?? []),
        {
          tipo: 'troca-responsavel',
          responsavelAnterior: atual.responsavel?.nome ?? null,
          novoResponsavel: responsavel.nome,
          autor: this.usuarioLogado.nome,
          dataHora: new Date().toISOString(),
        },
      ],
    };

    coluna.solicitacoes = coluna.solicitacoes.map((item) =>
      item.id === atual.id ? atualizada : item,
    );

    this.solicitacaoSelecionada = atualizada;
    void this.fecharSolicitacao();
  }
}

