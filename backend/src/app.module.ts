import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { SetoresModule } from './setores/setores.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: '.env',

      validate: (variaveis: Record<string, unknown>) => {
        const conexao = variaveis.MONGODB_URI;

        if (
          typeof conexao !== 'string' ||
          !/^mongodb(\+srv)?:\/\//.test(conexao.trim())
        ) {
          throw new Error(
            'Configure uma MONGODB_URI válida no arquivo backend/.env.',
          );
        }

        return {
          ...variaveis,
          MONGODB_URI: conexao.trim(),
        };
      },
    }),

    MongooseModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
        dbName: 'simeh',
        serverSelectionTimeoutMS: 10000,
        retryAttempts: 2,
        retryDelay: 2000,
      }),
    }),

    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 120,
        },
      ],
    }),
    UsuariosModule,
    AuthModule,
    SetoresModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
