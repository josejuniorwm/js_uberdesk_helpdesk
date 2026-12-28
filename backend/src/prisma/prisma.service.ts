import { Injectable, OnModuleInit, OnModuleDestroy} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService encapsula o PrismaClient para ser injetado
 * em qualquer Service da aplicação (ex: AuthService, ChamadosService).
 * Equivalente a um @Service / EntityManager gerenciado pelo Spring.
 */

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy{
    // Chamado automaticamente quando a aplicação encerra (graceful shutdown)
    async onModuleInit(){
        await this.$connect();
    }
   
    // Chamado automaticamente pelo NestJS quando o módulo sobe
    async onModuleDestroy() {
        await this.$disconnect();
    }
    

}