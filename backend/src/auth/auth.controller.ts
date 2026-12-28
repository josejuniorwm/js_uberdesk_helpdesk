import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Perfil } from '@prisma/client';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';

/**
 * Tipagem do objeto Request após passar pelo JwtAuthGuard / JwtStrategy.
 */
interface RequestWithUser {
  user: {
    userId: number;
    email: string;
    perfil: Perfil;
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /auth/login
   * Rota pública: valida e-mail e senha (Bcrypt) e devolve o JWT + dados do usuário.
   * @HttpCode(HttpStatus.OK) força HTTP 200 (por padrão o NestJS retorna 201 em @Post).
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  /**
   * GET /auth/me
   * Rota privada: exige token JWT válido (retorna 401 se ausente ou inválido).
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Request() req: RequestWithUser) {
    return this.authService.getMe(req.user.userId);
  }

  /**
   * GET /auth/admin-only
   * Rota de verificação de RBAC: exige JWT válido (401) + perfil ADMIN (403 se for TECNICO ou CLIENTE).
   */
  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Perfil.ADMIN)
  adminOnly(@Request() req: RequestWithUser) {
    return {
      message: 'Acesso autorizado para ADMIN.',
      usuario: req.user,
    };
  }
}