import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';

import type { UsuarioPublico } from '../usuarios/usuarios.service';
import { AuthService } from './auth.service';
import { Publica } from './decorators/publica.decorator';
import { LoginDto } from './dto/login.dto';

const COOKIE_SESSAO = 'simeh_sessao';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Publica()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(
    @Body() dados: LoginDto,
    @Req() requisicao: Request,
    @Res({ passthrough: true }) resposta: Response,
  ) {
    this.validarCliente(requisicao);

    const resultado = await this.auth.login(
      dados,
      this.obterCookie(requisicao),
    );

    resposta.cookie(COOKIE_SESSAO, resultado.segredo, {
      ...this.opcoesCookie(),
      maxAge: Math.max(0, resultado.expiraEm.getTime() - Date.now()),
    });

    return resultado.resposta;
  }

  @Publica()
  @Get('sessao')
  @Header('Cache-Control', 'no-store')
  async sessao(
    @Req() requisicao: Request,
    @Res({ passthrough: true }) resposta: Response,
  ) {
    this.validarCliente(requisicao);

    const cookies = requisicao.cookies as Record<string, unknown> | undefined;

    const token = cookies?.[COOKIE_SESSAO];

    try {
      if (typeof token !== 'string') {
        throw new UnauthorizedException('Sessão inválida ou expirada.');
      }

      return await this.auth.restaurarSessao(token);
    } catch (erro) {
      if (erro instanceof UnauthorizedException) {
        resposta.clearCookie(COOKIE_SESSAO, this.opcoesCookie());
      }

      throw erro;
    }
  }

  @Publica()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  async logout(
    @Req() requisicao: Request,
    @Res({ passthrough: true }) resposta: Response,
  ): Promise<void> {
    this.validarCliente(requisicao);

    await this.auth.logout(this.obterCookie(requisicao));

    resposta.clearCookie(COOKIE_SESSAO, this.opcoesCookie());
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  me(@Req() requisicao: Request & { usuario: UsuarioPublico }): UsuarioPublico {
    return requisicao.usuario;
  }

  private validarCliente(requisicao: Request): void {
    const origem = requisicao.get('Origin');
    const permitida = this.config.getOrThrow<string>('FRONTEND_URL');

    if (
      requisicao.get('X-SIMEH-Client') !== 'web' ||
      (origem !== undefined && origem !== permitida)
    ) {
      throw new ForbiddenException('Origem da requisição não permitida.');
    }
  }

  private opcoesCookie(): CookieOptions {
    const frontend = this.config.getOrThrow<string>('FRONTEND_URL');

    return {
      httpOnly: true,
      secure:
        this.config.get<string>('NODE_ENV') === 'production' ||
        new URL(frontend).protocol === 'https:',
      sameSite: 'strict',
      path: '/api/auth',
    };
  }

  private obterCookie(requisicao: Request): string | undefined {
    const cookies = requisicao.cookies as Record<string, unknown> | undefined;

    const valor = cookies?.[COOKIE_SESSAO];

    return typeof valor === 'string' ? valor : undefined;
  }
}
