import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/**
 * @Global() faz com que qualquer outro módulo (AuthModule, ChamadosModule, etc.)
 * consiga injetar o PrismaService sem precisar importar o PrismaModule toda vez.
 */

@Global()
@Module({
    providers:[PrismaService],
    exports:[PrismaService],
})
export class PrismaModule{}