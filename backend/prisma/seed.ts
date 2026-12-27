import { PrismaClient, Perfil, Status, Prioridade } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed idempotente do UberDesk JS...');

  // Gera o hash Bcrypt da senha padrão "123456" (custo 10 = equilíbrio entre segurança e velocidade)
  const senhaHash = await bcrypt.hash('123456', 10);

  // ==========================================
  // 1. USUÁRIOS (1 Admin, 3 Técnicos, 3 Clientes)
  // ==========================================
  const usuariosBase = [
    // 1 Admin
    { nome: 'Administrador UberDesk', email: 'admin@uberdesk.com', perfil: Perfil.ADMIN },

    // 3 Técnicos
    { nome: 'Carlos Técnico', email: 'carlos.tec@uberdesk.com', perfil: Perfil.TECNICO },
    { nome: 'Ana Suporte', email: 'ana.tec@uberdesk.com', perfil: Perfil.TECNICO },
    { nome: 'Bruno Infra', email: 'bruno.tec@uberdesk.com', perfil: Perfil.TECNICO },

    // 3 Clientes 
    { nome: 'João Cliente', email: 'joao@cliente.com', perfil: Perfil.CLIENTE },
    { nome: 'Maria Silva', email: 'maria@cliente.com', perfil: Perfil.CLIENTE },
    { nome: 'Pedro Santos', email: 'pedro@cliente.com', perfil: Perfil.CLIENTE },
  ];

  // Mapa para guardar os usuários criados/encontrados e usar seus IDs nos chamados abaixo
  const usuariosMap: Record<string, { id: number; nome: string }> = {};

  for (const user of usuariosBase) {
    // upsert = UPDATE se existir pelo email, ou INSERT se não existir (garante idempotência)
    const registro = await prisma.usuario.upsert({
      where: { email: user.email },
      update: {}, // Não sobrescreve dados caso já exista
      create: {
        nome: user.nome,
        email: user.email,
        senha: senhaHash,
        perfil: user.perfil,
      },
    });

    usuariosMap[user.email] = { id: registro.id, nome: registro.nome };
  }

  console.log(`Usuários garantidos: ${Object.keys(usuariosMap).length}`);

  // ==========================================
  // 2. CHAMADOS E INTERAÇÕES INICIAIS
  // ==========================================
  // Só cria a massa de chamados se a tabela estiver vazia (evita duplicação ao rodar o seed de novo)
  const totalChamados = await prisma.chamado.count();

  if (totalChamados > 0) {
    console.log(`Já existem ${totalChamados} chamados no banco. Pulando criação de chamados.`);
    return;
  }

  const joao = usuariosMap['joao@cliente.com'];
  const maria = usuariosMap['maria@cliente.com'];
  const pedro = usuariosMap['pedro@cliente.com'];

  const carlos = usuariosMap['carlos.tec@uberdesk.com'];
  const ana = usuariosMap['ana.tec@uberdesk.com'];
  const bruno = usuariosMap['bruno.tec@uberdesk.com'];

  // Chamado 1: ABERTO / ALTA (sem técnico atribuído ainda)
  await prisma.chamado.create({
    data: {
      titulo: 'Servidor de e-mail fora do ar',
      descricao: 'Nenhum colaborador consegue enviar ou receber e-mails corporativos desde as 08h.',
      status: Status.ABERTO,
      prioridade: Prioridade.ALTA,
      clienteId: joao.id,
      interacoes: {
        create: [
          {
            mensagem: 'Abri o chamado com urgência, o setor comercial está parado.',
            usuarioId: joao.id,
          },
        ],
      },
    },
  });

  // Chamado 2: ABERTO / BAIXA (sem técnico atribuído)
  await prisma.chamado.create({
    data: {
      titulo: 'Solicitação de mouse ergonômico',
      descricao: 'Gostaria de solicitar a troca do mouse da estação 14 por um modelo ergonômico.',
      status: Status.ABERTO,
      prioridade: Prioridade.BAIXA,
      clienteId: maria.id,
    },
  });

  // Chamado 3: EM_ANDAMENTO / ALTA (atribuído ao Carlos)
  await prisma.chamado.create({
    data: {
      titulo: 'Erro 500 ao emitir nota fiscal no ERP',
      descricao: 'Ao clicar em "Finalizar NF-e", o sistema retorna erro interno 500.',
      status: Status.EM_ANDAMENTO,
      prioridade: Prioridade.ALTA,
      clienteId: pedro.id,
      tecnicoId: carlos.id,
      interacoes: {
        create: [
          {
            mensagem: 'Assumi o chamado. Já estou analisando os logs do servidor do ERP.',
            usuarioId: carlos.id,
          },
          {
            mensagem: 'Obrigado Carlos! Se precisar de print da tela, posso enviar.',
            usuarioId: pedro.id,
          },
        ],
      },
    },
  });

  // Chamado 4: EM_ANDAMENTO / MEDIA (atribuído à Ana)
  await prisma.chamado.create({
    data: {
      titulo: 'VPN desconectando a cada 10 minutos',
      descricao: 'Trabalhando em home office, a conexão VPN cai constantemente.',
      status: Status.EM_ANDAMENTO,
      prioridade: Prioridade.MEDIA,
      clienteId: joao.id,
      tecnicoId: ana.id,
      interacoes: {
        create: [
          {
            mensagem: 'Olá João, atualizei seu perfil de timeout no gateway. Pode testar novamente?',
            usuarioId: ana.id,
          },
        ],
      },
    },
  });

  // Chamado 5: CONCLUIDO / MEDIA (atribuído ao Bruno)
  await prisma.chamado.create({
    data: {
      titulo: 'Configurar impressora do 2º andar',
      descricao: 'Preciso do driver da impressora HP instalada no meu notebook novo.',
      status: Status.CONCLUIDO,
      prioridade: Prioridade.MEDIA,
      clienteId: maria.id,
      tecnicoId: bruno.id,
      interacoes: {
        create: [
          {
            mensagem: 'Driver instalado via acesso remoto e página de teste impressa com sucesso.',
            usuarioId: bruno.id,
          },
          {
            mensagem: 'Testei aqui e funcionou certinho. Pode encerrar!',
            usuarioId: maria.id,
          },
        ],
      },
    },
  });

  // Chamado 6: CONCLUIDO / BAIXA (atribuído à Ana)
  await prisma.chamado.create({
    data: {
      titulo: 'Reset de senha do portal de RH',
      descricao: 'Esqueci minha senha de acesso ao holerite digital.',
      status: Status.CONCLUIDO,
      prioridade: Prioridade.BAIXA,
      clienteId: pedro.id,
      tecnicoId: ana.id,
      interacoes: {
        create: [
          {
            mensagem: 'Link de redefinição enviado para o seu e-mail corporativo.',
            usuarioId: ana.id,
          },
        ],
      },
    },
  });

  console.log('Seed finalizado com sucesso: 6 chamados e interações iniciais criados!');
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    // Sempre fecha a conexão com o MySQL ao terminar o script
    await prisma.$disconnect();
  });