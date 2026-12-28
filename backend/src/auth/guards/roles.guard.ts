import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Perfil } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  // Reflector é o utilitário nativo do NestJS para ler metadados (como o nosso @Roles)
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Busca os perfis exigidos no método da rota (handler) ou na classe do Controller
    const requiredRoles = this.reflector.getAllAndOverride<Perfil[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 2. Se a rota não tiver @Roles(...), qualquer usuário autenticado pode acessar
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3. Pega o request.user preenchido anteriormente pelo JwtAuthGuard / JwtStrategy
    const request = context
      .switchToHttp()
      .getRequest<{ user?: { userId: number; email: string; perfil: Perfil } }>();

    const user = request.user;

    // 4. Verifica se o perfil do usuário logado está na lista de perfis permitidos
    if (!user || !requiredRoles.includes(user.perfil)) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar este recurso.',
      );
    }

    return true;
  }
}