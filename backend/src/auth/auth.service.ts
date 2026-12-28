import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  // Injeção de dependência: o NestJS entrega automaticamente o PrismaService e o JwtService
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Valida e-mail/senha com Bcrypt e retorna o JWT + dados seguros do usuário.
   */
  async login(loginDto: LoginDto) {
    // 1. Busca o usuário pelo e-mail único
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: loginDto.email },
    });

    // Boa prática de segurança: nunca revelar se o erro foi no e-mail ou na senha
    if (!usuario) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    // 2. Compara a senha em texto puro recebida com o hash salvo no MySQL
    const senhaValida = await bcrypt.compare(loginDto.senha, usuario.senha);

    if (!senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    // 3. Monta o payload (dados que vão dentro do token JWT)
    // "sub" (subject) é o padrão oficial JWT para guardar o ID do usuário
    const payload = {
      sub: usuario.id,
      email: usuario.email,
      perfil: usuario.perfil,
    };

    // 4. Gera o token assinado e devolve os dados básicos (sem nunca expor a senha)
    return {
      access_token: await this.jwtService.signAsync(payload),
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      },
    };
  }

  /**
   * Busca os dados atualizados do usuário logado para o endpoint GET /auth/me.
   */
  async getMe(userId: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: userId },
      // select garante no próprio SQL que a coluna "senha" nem trafegue do banco
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true,
      },
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    return usuario;
  }
}