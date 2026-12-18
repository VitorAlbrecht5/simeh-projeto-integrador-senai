import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { SessoesService } from '../sessoes.service';
import { UsuariosService } from '../../usuarios/usuarios.service';
import type { UsuarioPublico } from '../../usuarios/usuarios.service';
import { ROTA_PUBLICA } from '../decorators/publica.decorator';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly usuarios: UsuariosService,
    private readonly sessoes: SessoesService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const publica = this.reflector.getAllAndOverride<boolean>(ROTA_PUBLICA, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);

    if (publica) {
      return true;
    }

    const requisicao = contexto
      .switchToHttp()
      .getRequest<Request & { usuario: UsuarioPublico }>();

    const token =
      requisicao.headers.authorization?.match(/^Bearer ([^\s]+)$/i)?.[1];

    if (!token) {
      throw new UnauthorizedException('Acesso não autorizado.');
    }

    let payload: Record<string, unknown>;

    try {
      payload = await this.jwt.verifyAsync<Record<string, unknown>>(token);
    } catch {
      throw new UnauthorizedException('Acesso não autorizado.');
    }

    if (
      typeof payload.sub !== 'string' ||
      typeof payload.sid !== 'string' ||
      typeof payload.exp !== 'number' ||
      typeof payload.iat !== 'number'
    ) {
      throw new UnauthorizedException('Acesso não autorizado.');
    }

    const [usuario, sessaoAtiva] = await Promise.all([
      this.usuarios.buscarAtivoPorId(payload.sub),
      this.sessoes.estaAtiva(payload.sid, payload.sub),
    ]);

    if (!usuario || !sessaoAtiva) {
      throw new UnauthorizedException('Acesso não autorizado.');
    }

    requisicao.usuario = this.usuarios.paraResposta(usuario);

    return true;
  }
}
