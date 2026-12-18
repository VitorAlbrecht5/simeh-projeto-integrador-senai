import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHash, randomBytes } from 'node:crypto';
import type { Model } from 'mongoose';

import { Sessao } from './schemas/sessao.schema';

@Injectable()
export class SessoesService {
  constructor(
    @InjectModel(Sessao.name)
    private readonly sessoes: Model<Sessao>,
  ) {}

  async criar(usuarioId: string) {
    const segredo = randomBytes(32).toString('hex');

    const sessao = await this.sessoes.create({
      usuarioId,
      segredoHash: this.hash(segredo),
      expiraEm: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    return { segredo, sessao };
  }

  async obter(segredo: string) {
    if (!/^[a-f\d]{64}$/i.test(segredo)) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    const sessao = await this.sessoes
      .findOne({
        segredoHash: this.hash(segredo),
        expiraEm: { $gt: new Date() },
      })
      .exec();

    if (!sessao) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    return sessao;
  }

  async estaAtiva(id: string, usuarioId: string): Promise<boolean> {
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return false;
    }

    const sessao = await this.sessoes
      .findOne({
        _id: id,
        usuarioId,
        expiraEm: { $gt: new Date() },
      })
      .exec();

    return !!sessao;
  }

  async revogar(segredo?: string): Promise<void> {
    if (!segredo || !/^[a-f\d]{64}$/i.test(segredo)) {
      return;
    }

    await this.sessoes
      .deleteOne({
        segredoHash: this.hash(segredo),
      })
      .exec();
  }

  private hash(segredo: string): string {
    return createHash('sha256').update(segredo).digest('hex');
  }
}
