import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'node:crypto';

import { SenhasService } from '../usuarios/senhas.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  private hashComparacao = '';

  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usuarios: UsuariosService,
    private readonly senhas: SenhasService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.hashComparacao = await this.senhas.gerarHash(
      randomBytes(32).toString('hex'),
    );
  }

  async login(dados: LoginDto) {
    const usuario = await this.usuarios.buscarParaLogin(dados.email);

    // Também verifica um hash quando o e-mail não existe.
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

    const accessToken = await this.jwt.signAsync({
      sub: usuario._id.toString(),
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: Number(this.config.get<string>('JWT_TTL_SECONDS') ?? '900'),
      usuario: this.usuarios.paraResposta(usuario),
    };
  }

  async restaurarSessao(token: string) {
    let payload: Record<string, unknown>;

    try {
      payload = await this.jwt.verifyAsync<Record<string, unknown>>(token);
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    if (
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      typeof payload.iat !== 'number'
    ) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    const usuario = await this.usuarios.buscarAtivoPorId(payload.sub);

    if (!usuario) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    const expiresIn = Math.floor(payload.exp - Date.now() / 1000);

    if (expiresIn < 1) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    return {
      accessToken: token,
      tokenType: 'Bearer',
      expiresIn,
      usuario: this.usuarios.paraResposta(usuario),
    };
  }
}
