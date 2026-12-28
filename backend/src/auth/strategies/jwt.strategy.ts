import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Perfil } from '@prisma/client';

/**
 * Formato exato do payload que gravamos dentro do token lá no AuthService.login()
 */
export interface JwtPayload {
  sub: number;
  email: string;
  perfil: Perfil;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // 1. Onde buscar o token: no header "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // 2. Rejeita automaticamente tokens expirados (retorna HTTP 401)
      ignoreExpiration: false,

      // 3. Mesma chave secreta usada para assinar o token no AuthModule
      secretOrKey: process.env.JWT_SECRET ?? 'uberdesk_secret_dev_2026',
    });
  }

  /**
   * Só é chamado pelo Passport DEPOIS que a assinatura e a expiração do JWT
   * forem validadas com sucesso.
   * O objeto retornado aqui é anexado automaticamente em `request.user`.
   */
  async validate(payload: JwtPayload) {
    return {
      userId: payload.sub,
      email: payload.email,
      perfil: payload.perfil,
    };
  }
}