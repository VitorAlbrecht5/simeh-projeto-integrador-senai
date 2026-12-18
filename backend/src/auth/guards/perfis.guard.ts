import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import type { PerfilUsuario } from '../../usuarios/enums/perfil-usuario.enum';
import type { UsuarioPublico } from '../../usuarios/usuarios.service';
import { ROTA_PUBLICA } from '../decorators/publica.decorator';
import { PERFIS_PERMITIDOS } from '../decorators/perfis.decorator';

@Injectable()
export class PerfisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const alvos = [contexto.getHandler(), contexto.getClass()];

    const publica = this.reflector.getAllAndOverride<boolean>(
      ROTA_PUBLICA,
      alvos,
    );

    if (publica) {
      return true;
    }

    const requisicao = contexto
      .switchToHttp()
      .getRequest<Request & { usuario?: UsuarioPublico }>();

    if (!requisicao.usuario) {
      throw new UnauthorizedException('Acesso não autorizado.');
    }

    const perfis = this.reflector.getAllAndOverride<PerfilUsuario[]>(
      PERFIS_PERMITIDOS,
      alvos,
    );

    if (perfis === undefined) {
      return true;
    }

    if (!perfis.includes(requisicao.usuario.perfil)) {
      throw new ForbiddenException('Você não tem permissão para esta ação.');
    }

    return true;
  }
}
