import {
    HttpClient,
    HttpParams,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type { UsuarioAutenticado } from '../auth/auth.service';
import { API_URL } from '../config/api.config';

export interface UsuarioListado extends UsuarioAutenticado {
    ativo: boolean;
    setorNome?: string | null;
}

export interface ListaUsuarios {
    itens: UsuarioListado[];
    total: number;
    pagina: number;
    limite: number;
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
    private readonly http = inject(HttpClient);

    listar(
        pagina: number,
        limite: number,
    ): Observable<ListaUsuarios> {
        const params = new HttpParams()
            .set('pagina', pagina)
            .set('limite', limite);

        return this.http.get<ListaUsuarios>(
            `${API_URL}/usuarios`,
            { params },
        );
    }
}
