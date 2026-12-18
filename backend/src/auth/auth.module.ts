import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PerfisGuard } from './guards/perfis.guard';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtGuard } from './guards/jwt.guard';
import { MongooseModule } from '@nestjs/mongoose';
import { Sessao, SessaoSchema } from './schemas/sessao.schema';
import { SessoesService } from './sessoes.service';

@Module({
  imports: [
    UsuariosModule,

    MongooseModule.forFeature([
      {
        name: Sessao.name,
        schema: SessaoSchema,
      },
    ]),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => {
        const secret = config.getOrThrow<string>('JWT_SECRET');

        const ttl = Number(config.get<string>('JWT_TTL_SECONDS') ?? '900');

        if (!/^[a-f\d]{64}$/i.test(secret)) {
          throw new Error(
            'JWT_SECRET deve conter a chave de 64 caracteres gerada no terminal.',
          );
        }

        if (!Number.isInteger(ttl) || ttl < 60 || ttl > 900) {
          throw new Error('JWT_TTL_SECONDS deve ser um número entre 60 e 900.');
        }

        return {
          secret,

          signOptions: {
            algorithm: 'HS256' as const,
            expiresIn: ttl,
            issuer: 'simeh-api',
            audience: 'simeh-web',
          },

          verifyOptions: {
            algorithms: ['HS256' as const],
            issuer: 'simeh-api',
            audience: 'simeh-web',
          },
        };
      },
    }),
  ],

  controllers: [AuthController],

  providers: [
    AuthService,
    SessoesService,
    {
      provide: APP_GUARD,
      useClass: JwtGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PerfisGuard,
    },
  ],
})
export class AuthModule {}
