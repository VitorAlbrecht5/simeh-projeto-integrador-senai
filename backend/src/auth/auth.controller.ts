import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';

import type { UsuarioPublico } from '../usuarios/usuarios.service';
import { AuthService } from './auth.service';
import { Publica } from './decorators/publica.decorator';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Publica()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({
    default: {
      limit: 5,
      ttl: 60000,
    },
  })
  login(@Body() dados: LoginDto) {
    return this.auth.login(dados);
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  me(
    @Req()
    requisicao: Request & {
      usuario: UsuarioPublico;
    },
  ): UsuarioPublico {
    return requisicao.usuario;
  }
}
