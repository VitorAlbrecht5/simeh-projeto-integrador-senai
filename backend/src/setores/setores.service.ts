import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import { Setor } from './setor.schema';
import type { SetorDocument } from './setor.schema';
import type { CriarSetorDto, EditarSetorDto } from './setores.dto';

@Injectable()
export class SetoresService implements OnModuleInit {
  constructor(
    @InjectModel(Setor.name)
    private readonly setores: Model<Setor>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.setores.createIndexes();
  }

  async listar(pagina: number, limite: number) {
    const [setores, total] = await Promise.all([
      this.setores
        .find({})
        .sort({ nome: 1, _id: 1 })
        .skip((pagina - 1) * limite)
        .limit(limite)
        .exec(),

      this.setores.countDocuments({}).exec(),
    ]);

    return {
      itens: setores.map((setor) => this.paraResposta(setor)),
      total,
      pagina,
      limite,
    };
  }

  async listarAtivos() {
    const setores = await this.setores
      .find({ ativo: true })
      .sort({ nome: 1, _id: 1 })
      .exec();

    return setores.map((setor) => ({
      id: setor._id.toString(),
      nome: setor.nome,
    }));
  }

  async criar(dados: CriarSetorDto) {
    const nome = dados.nome.replace(/\s+/g, ' ');

    try {
      const setor = await this.setores.create({
        nome,
        chaveNome: this.chave(nome),
        descricao: dados.descricao,
        ativo: true,
      });

      return this.paraResposta(setor);
    } catch (erro) {
      this.tratarDuplicidade(erro);
    }
  }

  async editar(id: string, dados: EditarSetorDto) {
    this.validarId(id);

    if (dados.nome === undefined && dados.descricao === undefined) {
      throw new BadRequestException(
        'Informe o nome ou a descrição para alterar.',
      );
    }

    const alteracao: Partial<Setor> = {};

    if (dados.nome !== undefined) {
      alteracao.nome = dados.nome.replace(/\s+/g, ' ');
      alteracao.chaveNome = this.chave(alteracao.nome);
    }

    if (dados.descricao !== undefined) {
      alteracao.descricao = dados.descricao;
    }

    return this.atualizar(id, dados.versao, alteracao);
  }

  async alterarSituacao(id: string, ativo: boolean, versao: number) {
    this.validarId(id);

    return this.atualizar(id, versao, { ativo });
  }

  private async atualizar(
    id: string,
    versao: number,
    alteracao: Partial<Setor>,
  ) {
    let atualizado: SetorDocument | null;

    try {
      atualizado = await this.setores
        .findOneAndUpdate(
          {
            _id: id,
            __v: versao,
          },
          {
            $set: alteracao,
            $inc: { __v: 1 },
          },
          {
            new: true,
            runValidators: true,
          },
        )
        .exec();
    } catch (erro) {
      this.tratarDuplicidade(erro);
    }

    if (!atualizado) {
      const existe = await this.setores.exists({ _id: id });

      if (!existe) {
        throw new NotFoundException('Setor não encontrado.');
      }

      throw new ConflictException(
        'O setor foi alterado por outra operação. Atualize a lista e tente novamente.',
      );
    }

    return this.paraResposta(atualizado);
  }

  private validarId(id: string): void {
    if (!/^[a-f\d]{24}$/i.test(id)) {
      throw new BadRequestException('Identificador de setor inválido.');
    }
  }

  private chave(nome: string): string {
    const chave = nome
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR');

    if (chave.length < 2) {
      throw new BadRequestException('Informe um nome de setor válido.');
    }

    return chave;
  }

  private tratarDuplicidade(erro: unknown): never {
    if (
      erro &&
      typeof erro === 'object' &&
      'code' in erro &&
      erro.code === 11000
    ) {
      throw new ConflictException(
        'Já existe um setor com este nome. Confira também os setores inativos.',
      );
    }

    throw erro;
  }

  private paraResposta(setor: SetorDocument) {
    return {
      id: setor._id.toString(),
      nome: setor.nome,
      descricao: setor.descricao,
      ativo: setor.ativo,
      versao: setor.__v,
    };
  }
}
