import { SetMetadata } from '@nestjs/common';
import { Perfil } from '@prisma/client';

/**
 * Chave usada para gravar e ler os metadados de perfis permitidos na rota.
 * Exportamos como constante para o RolesGuard usar exatamente a mesma chave.
 */
export const ROLES_KEY = 'roles';

/**
 * Decorator customizado @Roles(...).
 * Exemplo de uso em um Controller:
 *   @Roles(Perfil.ADMIN)
 *   @Roles(Perfil.ADMIN, Perfil.TECNICO)
 *
 * Ele não bloqueia a rota sozinho — apenas "etiqueta" a rota com os perfis
 * permitidos para que o RolesGuard faça a verificação em tempo de execução.
 */
export const Roles = (...roles: Perfil[]) => SetMetadata(ROLES_KEY, roles);