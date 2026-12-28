import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard de autenticação JWT.
 * Ao usar @UseGuards(JwtAuthGuard) em uma rota ou Controller, o NestJS aciona
 * automaticamente a JwtStrategy ('jwt') para validar o header Authorization: Bearer <token>.
 *
 * Se o token estiver ausente, expirado ou inválido, retorna HTTP 401 Unauthorized.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}