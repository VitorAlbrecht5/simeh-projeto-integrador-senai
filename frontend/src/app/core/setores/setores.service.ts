
import {
    HttpClient,
    HttpParams,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from '../config/api.config';

export interface SetorItem {
    id: string;
    nome: string;
    descricao: string;
    ativo: boolean;
    versao: number;
}

export interface ListaSetores {
    itens: SetorItem[];
    total: number;
    pagina: number;
    limite: number;
}

export interface DadosSetor {
    nome: string;
    descricao: string;
}

@Injectable({ providedIn: 'root' })
export class SetoresService {
    private readonly http = inject(HttpClient);

    listar(
        pagina: number,
        limite: number,
    ): Observable<ListaSetores> {
        return this.http.get<ListaSetores>(
            `${API_URL}/setores`,
            {
                params: new HttpParams()
                    .set('pagina', pagina)
                    .set('limite', limite),
            },
        );
    }

    criar(dados: DadosSetor): Observable<SetorItem> {
        return this.http.post<SetorItem>(
            `${API_URL}/setores`,
            dados,
        );
    }

    editar(
        id: string,
        dados: DadosSetor,
        versao: number,
    ): Observable<SetorItem> {
        return this.http.patch<SetorItem>(
            `${API_URL}/setores/${id}`,
            { ...dados, versao },
        );
    }

    alterarSituacao(
        setor: SetorItem,
    ): Observable<SetorItem> {
        return this.http.patch<SetorItem>(
            `${API_URL}/setores/${setor.id}/ativo`,
            {
                ativo: !setor.ativo,
                versao: setor.versao,
            },
        );
    }
}
