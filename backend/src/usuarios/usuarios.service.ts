import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import { Usuario } from './schemas/usuario.schema';
import type { UsuarioDocument } from './schemas/usuario.schema';
import type { PerfilUsuario } from './enums/perfil-usuario.enum';

export interface UsuarioPublico {
  id: string;
  nome: string;
  email: string;
  cargo: string | null;
  setorId: string | null;
  perfil: PerfilUsuario;
  administradorPrincipal: boolean;
  fotoUrl: string | null;
}

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarios: Model<Usuario>,
  ) {}

  buscarParaLogin(email: string): Promise<UsuarioDocument | null> {
    return this.usuarios
      .findOne({
        email: email.trim().toLowerCase(),
      })
      .select('+senhaHash')
      .exec();
  }

  async buscarAtivoPorId(id: string): Promise<UsuarioDocument | null> {
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return null;
    }

    return this.usuarios
      .findOne({
        _id: id,
        ativo: true,
      })
      .exec();
  }

  paraResposta(usuario: UsuarioDocument): UsuarioPublico {
    return {
      id: usuario._id.toString(),
      nome: usuario.nome,
      email: usuario.email,
      cargo: usuario.cargo ?? null,
      setorId: usuario.setorId?.toString() ?? null,
      perfil: usuario.perfil,
      administradorPrincipal: usuario.administradorPrincipal === true,
      fotoUrl: usuario.fotoUrl ?? null,
    };
  }
}
