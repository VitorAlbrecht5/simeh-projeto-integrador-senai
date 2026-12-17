import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.use(cookieParser());

  const config = app.get(ConfigService);

  const porta = Number(config.get<string>('PORT') ?? '3000');
  const frontendUrl = config.getOrThrow<string>('FRONTEND_URL');

  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    throw new Error('PORT deve ser um número entre 1 e 65535.');
  }

  const frontend = new URL(frontendUrl);

  if (
    !['http:', 'https:'].includes(frontend.protocol) ||
    frontend.origin !== frontendUrl
  ) {
    throw new Error(
      'FRONTEND_URL deve conter somente a origem, como http://localhost:4200, sem barra no final.',
    );
  }

  // Todas as rotas passam a começar com /api.
  app.setGlobalPrefix('api');

  app.enableCors({
    origin: frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-SIMEH-Client'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
  );

  app.enableShutdownHooks();

  await app.listen(porta);
}

void bootstrap();
