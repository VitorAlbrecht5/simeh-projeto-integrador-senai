import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import { PerfilUsuario } from './enums/perfil-usuario.enum';
import { perfisGerenciaveis } from './perfis-gerenciaveis';
import { Usuario } from './schemas/usuario.schema';
import type { UsuarioDocument } from './schemas/usuario.schema';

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

  async listar(pagina: number, limite: number, autor: UsuarioPublico) {
    const filtro =
      autor.perfil === PerfilUsuario.AdministradorSistema
        ? {}
        : {
            perfil: {
              $in: perfisGerenciaveis(autor),
            },
          };

    const [usuarios, total] = await Promise.all([
      this.usuarios
        .find(filtro)
        .sort({ nome: 1, _id: 1 })
        .skip((pagina - 1) * limite)
        .limit(limite)
        .exec(),

      this.usuarios.countDocuments(filtro).exec(),
    ]);

    return {
      itens: usuarios.map((usuario) => ({
        ...this.paraResposta(usuario),
        ativo: usuario.ativo,
      })),
      total,
      pagina,
      limite,
    };
  }

  async alterarAtivo(id: string, ativo: boolean, autor: UsuarioPublico) {
    const alvo = await this.buscarGerenciavel(id, autor);

    return this.atualizarProtegido(alvo, { ativo });
  }

  async alterarPerfil(
    id: string,
    perfil: PerfilUsuario,
    autor: UsuarioPublico,
  ) {
    const alvo = await this.buscarGerenciavel(id, autor);

    if (!perfisGerenciaveis(autor).includes(perfil)) {
      throw new ForbiddenException(
        'Você não pode conceder este perfil de acesso.',
      );
    }

    return this.atualizarProtegido(alvo, { perfil });
  }

  private async buscarGerenciavel(
    id: string,
    autor: UsuarioPublico,
  ): Promise<UsuarioDocument> {
    if (perfisGerenciaveis(autor).length === 0) {
      throw new ForbiddenException('Você não tem permissão para esta ação.');
    }

    if (!/^[a-f\d]{24}$/i.test(id)) {
      throw new BadRequestException('Identificador de usuário inválido.');
    }

    if (id.toLowerCase() === autor.id.toLowerCase()) {
      throw new ForbiddenException(
        'Você não pode alterar seu próprio acesso por esta operação.',
      );
    }

    const alvo = await this.usuarios.findOne({ _id: id }).exec();

    if (!alvo) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    if (alvo.administradorPrincipal) {
      throw new ForbiddenException(
        'O acesso do administrador principal é protegido.',
      );
    }

    if (!perfisGerenciaveis(autor).includes(alvo.perfil)) {
      throw new ForbiddenException(
        'Você não pode gerenciar um usuário deste perfil.',
      );
    }

    return alvo;
  }

  private async atualizarProtegido(
    alvo: UsuarioDocument,
    alteracao: { ativo: boolean } | { perfil: PerfilUsuario },
  ) {
    const atualizado = await this.usuarios
      .findOneAndUpdate(
        {
          _id: alvo._id,
          administradorPrincipal: { $ne: true },
          perfil: alvo.perfil,
          ativo: alvo.ativo,
        },
        {
          $set: alteracao,
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();

    if (!atualizado) {
      throw new ConflictException(
        'O usuário foi alterado. Atualize os dados e tente novamente.',
      );
    }

    return {
      ...this.paraResposta(atualizado),
      ativo: atualizado.ativo,
    };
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
