import { Component } from '@angular/core';
import { LucidePlus } from '@lucide/angular';

interface SolicitacaoCard {
  id: string;
  data: string;
  dataExibicao: string;
  setor: string;
  solicitante: string;
  resumo: string;
  quantidadeMateriais: number;
  responsavel: {
    nome: string;
    iniciais: string;
    fotoUrl: string | null;
  } | null;
}

@Component({
  selector: 'app-solicitacoes',
  imports: [LucidePlus],
  templateUrl: './solicitacoes.component.html',
  styleUrl: './solicitacoes.component.css',
})
export class SolicitacoesComponent {
  colunas: {
    titulo: string;
    solicitacoes: SolicitacaoCard[];
  }[] = [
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
            quantidadeMateriais: 3,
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
            quantidadeMateriais: 1,
            responsavel: {
              nome: 'Vitor Albrecht',
              iniciais: 'VA',
              fotoUrl: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png",
            },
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

  abrirSolicitacao(id: string): void {
    window.alert(`Abrir detalhes da solicitação #${id}`);
  }

}
