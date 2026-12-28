import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { RolesGuard } from './guards/roles.guard.js';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      // Mesma chave usada na JwtStrategy para assinar e validar o token
      secret: process.env.JWT_SECRET ?? 'uberdesk_secret_dev_2026',
      signOptions: {
        // Cast necessário nas versões recentes do @types/jsonwebtoken para aceitar string do .env
        expiresIn: (process.env.JWT_EXPIRES_IN ?? '8h') as any,
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, RolesGuard],
  // Exportamos para outros módulos (ex: ChamadosModule) poderem reutilizar se precisarem
  exports: [AuthService, JwtModule, RolesGuard],
})
export class AuthModule {}