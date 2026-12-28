import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Ativa a validação automática dos DTOs (class-validator) em todas as rotas
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Remove campos extras que não estão no DTO
      forbidNonWhitelisted: true, // Retorna HTTP 400 se enviarem campos não permitidos
      transform: true,            // Converte tipos automaticamente (ex: string para number)
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();