import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';

import { SenhasService } from '../usuarios/senhas.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import type { UsuarioDocument } from '../usuarios/schemas/usuario.schema';
import { LoginDto } from './dto/login.dto';
import type { SessaoDocument } from './schemas/sessao.schema';
import { SessoesService } from './sessoes.service';

@Injectable()
export class AuthService implements OnModuleInit {
  private hashComparacao = '';
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usuarios: UsuariosService,
    private readonly senhas: SenhasService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly sessoes: SessoesService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.hashComparacao = await this.senhas.gerarHash(
      randomBytes(32).toString('hex'),
    );
  }

  async login(dados: LoginDto, segredoAnterior?: string) {
    const usuario = await this.usuarios.buscarParaLogin(dados.email);

    const hashSalvo = usuario?.senhaHash || this.hashComparacao;

    let senhaValida = false;

    try {
      senhaValida = await this.senhas.verificar(dados.senha, hashSalvo);
    } catch {
      this.logger.error('Falha ao verificar um hash de senha armazenado.');
    }

    if (!usuario || !usuario.ativo || !usuario.senhaHash || !senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    await this.sessoes.revogar(segredoAnterior);

    const { segredo, sessao } = await this.sessoes.criar(
      usuario._id.toString(),
    );

    return {
      segredo,
      expiraEm: sessao.expiraEm,
      resposta: await this.emitirAcesso(usuario, sessao),
    };
  }

  async restaurarSessao(segredo: string) {
    const sessao = await this.sessoes.obter(segredo);

    const usuario = await this.usuarios.buscarAtivoPorId(
      sessao.usuarioId.toString(),
    );

    if (!usuario) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    return this.emitirAcesso(usuario, sessao);
  }

  async logout(segredo?: string): Promise<void> {
    await this.sessoes.revogar(segredo);
  }

  private async emitirAcesso(usuario: UsuarioDocument, sessao: SessaoDocument) {
    const restante = Math.floor(
      (sessao.expiraEm.getTime() - Date.now()) / 1000,
    );

    if (restante < 1) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    const expiresIn = Math.min(
      Number(this.config.get<string>('JWT_TTL_SECONDS') ?? '900'),
      restante,
    );

    const accessToken = await this.jwt.signAsync(
      {
        sub: usuario._id.toString(),
        sid: sessao._id.toString(),
      },
      { expiresIn },
    );

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      sessaoExpiraEm: sessao.expiraEm.toISOString(),
      usuario: this.usuarios.paraResposta(usuario),
    };
  }
}
