import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const COMPROVANTE_DEMO_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC';

async function criarJogo({
  timeA,
  timeB,
  fase,
  codigo,
  valorBolao,
  status,
  dtInicio,
  dtFim,
  placarTimeA = null,
  placarTimeB = null,
  observacao = null,
  resultado = null,
  tipoCampanhaId,
}) {
  const campanha = await prisma.campanha.create({
    data: {
      nome: `${timeA} x ${timeB}`,
      timeA,
      timeB,
      fase,
      placarTimeA,
      placarTimeB,
      observacao,
      dtInicio,
      dtFim,
      taxaOperacional: 5.0,
      valorBolao,
      codigoCampanha: codigo,
      status,
      tipoCampanhaId,
      opcoes: {
        create: [
          { descricao: `Vitória ${timeA}`, tipoResultado: 'VITORIA_TIME_A', status: 'ATIVO' },
          { descricao: 'Empate', tipoResultado: 'EMPATE', status: 'ATIVO' },
          { descricao: `Vitória ${timeB}`, tipoResultado: 'VITORIA_TIME_B', status: 'ATIVO' },
        ],
      },
    },
    include: { opcoes: true },
  });

  if (resultado) {
    const vencedora = campanha.opcoes.find((opcao) => opcao.tipoResultado === resultado);
    await prisma.campanhaOpcao.update({
      where: { id: vencedora.id },
      data: { ehResultadoFinal: true },
    });
  }

  return campanha;
}

function opcaoPorResultado(campanha, tipoResultado) {
  return campanha.opcoes.find((opcao) => opcao.tipoResultado === tipoResultado);
}

async function criarAposta({ usuarioId, campanha, tipoResultado, meioPagamentoId, status }) {
  const opcao = opcaoPorResultado(campanha, tipoResultado);
  return prisma.aposta.create({
    data: {
      usuarioId,
      campanhaOpcaoId: opcao.id,
      meioPagamentoId,
      comprovante: COMPROVANTE_DEMO_BASE64,
      status,
    },
  });
}

async function main() {
  await prisma.aposta.deleteMany();
  await prisma.campanhaOpcao.deleteMany();
  await prisma.campanha.deleteMany();
  await prisma.meioPagamento.deleteMany();
  await prisma.tipoCampanha.deleteMany();
  await prisma.usuario.deleteMany();

  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('usuario123', 10);

  const admin = await prisma.usuario.create({
    data: {
      nome: 'Administrador',
      cpf: '11111111111',
      email: 'admin@bolao.com',
      telefone: '11999990000',
      senha: adminPassword,
      tipoUsuario: 'ADMIN',
      status: 'ATIVO',
    },
  });

  const joao = await prisma.usuario.create({
    data: {
      nome: 'João Silva',
      cpf: '22222222222',
      email: 'joao@bolao.com',
      telefone: '11988887777',
      senha: userPassword,
      tipoUsuario: 'USUARIO',
      status: 'ATIVO',
    },
  });

  const maria = await prisma.usuario.create({
    data: {
      nome: 'Maria Souza',
      cpf: '33333333333',
      email: 'maria@bolao.com',
      telefone: '11977776666',
      senha: userPassword,
      tipoUsuario: 'USUARIO',
      status: 'ATIVO',
    },
  });

  const pedro = await prisma.usuario.create({
    data: {
      nome: 'Pedro Lima',
      cpf: '44444444444',
      email: 'pedro@bolao.com',
      telefone: '11966665555',
      senha: userPassword,
      tipoUsuario: 'USUARIO',
      status: 'ATIVO',
    },
  });

  const ana = await prisma.usuario.create({
    data: {
      nome: 'Ana Costa',
      cpf: '55555555555',
      email: 'ana@bolao.com',
      telefone: '11955554444',
      senha: userPassword,
      tipoUsuario: 'USUARIO',
      status: 'ATIVO',
    },
  });

  const tipoCopa = await prisma.tipoCampanha.create({
    data: { descricao: 'Copa do Mundo 2026', status: 'ATIVO' },
  });

  const pix = await prisma.meioPagamento.create({
    data: {
      descricao: 'PIX',
      status: 'ATIVO',
      comprovanteObrigatorio: true,
    },
  });

  const FASE = '16-avos de final';

  // Jogos já disputados (encerrados/apurados) — 16-avos de final
  const holandaMarrocos = await criarJogo({
    timeA: 'Holanda',
    timeB: 'Marrocos',
    fase: FASE,
    codigo: 'R32-HOL-MAR',
    valorBolao: 50.0,
    status: 'APURADA',
    dtInicio: new Date('2026-06-29T13:00:00.000Z'),
    dtFim: new Date('2026-06-30T13:00:00.000Z'),
    placarTimeA: 1,
    placarTimeB: 1,
    observacao: 'Marrocos venceu por 3 a 2 nos pênaltis e avançou.',
    resultado: 'EMPATE',
    tipoCampanhaId: tipoCopa.id,
  });

  const marfimNoruega = await criarJogo({
    timeA: 'Costa do Marfim',
    timeB: 'Noruega',
    fase: FASE,
    codigo: 'R32-CIV-NOR',
    valorBolao: 30.0,
    status: 'APURADA',
    dtInicio: new Date('2026-06-29T16:00:00.000Z'),
    dtFim: new Date('2026-06-30T16:00:00.000Z'),
    placarTimeA: 1,
    placarTimeB: 2,
    observacao: 'Noruega venceu e avançou às oitavas.',
    resultado: 'VITORIA_TIME_B',
    tipoCampanhaId: tipoCopa.id,
  });

  const francaSuecia = await criarJogo({
    timeA: 'França',
    timeB: 'Suécia',
    fase: FASE,
    codigo: 'R32-FRA-SUE',
    valorBolao: 40.0,
    status: 'APURADA',
    dtInicio: new Date('2026-06-29T19:00:00.000Z'),
    dtFim: new Date('2026-06-30T19:00:00.000Z'),
    placarTimeA: 3,
    placarTimeB: 0,
    observacao: 'França goleou e avançou com autoridade.',
    resultado: 'VITORIA_TIME_A',
    tipoCampanhaId: tipoCopa.id,
  });

  // Jogo em andamento — apostas encerradas, sem resultado ainda
  await criarJogo({
    timeA: 'México',
    timeB: 'Equador',
    fase: FASE,
    codigo: 'R32-MEX-EQU',
    valorBolao: 25.0,
    status: 'ENCERRADA',
    dtInicio: new Date('2026-06-30T20:00:00.000Z'),
    dtFim: new Date('2026-06-30T22:00:00.000Z'),
    placarTimeA: 0,
    placarTimeB: 0,
    observacao: 'Em andamento (primeiro tempo).',
    tipoCampanhaId: tipoCopa.id,
  });

  // Próximos jogos — abertos para apostas
  const proximosJogos = [
    { timeA: 'Brasil', timeB: 'Suíça', codigo: 'R32-BRA-SUI', valor: 50.0 },
    { timeA: 'Argentina', timeB: 'Áustria', codigo: 'R32-ARG-AUT', valor: 50.0 },
    { timeA: 'Espanha', timeB: 'Uruguai', codigo: 'R32-ESP-URU', valor: 40.0 },
    { timeA: 'Inglaterra', timeB: 'Croácia', codigo: 'R32-ENG-CRO', valor: 40.0 },
    { timeA: 'Alemanha', timeB: 'Bélgica', codigo: 'R32-GER-BEL', valor: 45.0 },
    { timeA: 'Portugal', timeB: 'Colômbia', codigo: 'R32-POR-COL', valor: 35.0 },
  ];

  for (const jogo of proximosJogos) {
    await criarJogo({
      timeA: jogo.timeA,
      timeB: jogo.timeB,
      fase: FASE,
      codigo: jogo.codigo,
      valorBolao: jogo.valor,
      status: 'ABERTA',
      dtInicio: new Date('2026-06-30T00:00:00.000Z'),
      dtFim: new Date('2026-07-05T23:59:59.000Z'),
      tipoCampanhaId: tipoCopa.id,
    });
  }

  // Apostas nos jogos já apurados (para gerar ganhadores)
  // França 3 x 0 Suécia — resultado: Vitória França
  await criarAposta({ usuarioId: joao.id, campanha: francaSuecia, tipoResultado: 'VITORIA_TIME_A', meioPagamentoId: pix.id, status: 'CONFIRMADA' });
  await criarAposta({ usuarioId: maria.id, campanha: francaSuecia, tipoResultado: 'VITORIA_TIME_A', meioPagamentoId: pix.id, status: 'CONFIRMADA' });
  await criarAposta({ usuarioId: pedro.id, campanha: francaSuecia, tipoResultado: 'EMPATE', meioPagamentoId: pix.id, status: 'CONFIRMADA' });

  // Costa do Marfim 1 x 2 Noruega — resultado: Vitória Noruega
  await criarAposta({ usuarioId: ana.id, campanha: marfimNoruega, tipoResultado: 'VITORIA_TIME_B', meioPagamentoId: pix.id, status: 'CONFIRMADA' });
  await criarAposta({ usuarioId: joao.id, campanha: marfimNoruega, tipoResultado: 'VITORIA_TIME_A', meioPagamentoId: pix.id, status: 'CONFIRMADA' });

  // Holanda 1 x 1 Marrocos — resultado: Empate
  await criarAposta({ usuarioId: pedro.id, campanha: holandaMarrocos, tipoResultado: 'EMPATE', meioPagamentoId: pix.id, status: 'CONFIRMADA' });
  await criarAposta({ usuarioId: maria.id, campanha: holandaMarrocos, tipoResultado: 'VITORIA_TIME_A', meioPagamentoId: pix.id, status: 'CONFIRMADA' });

  console.log('Seed concluído com sucesso!');
  console.log('Admin:   admin@bolao.com / admin123');
  console.log('Usuário: joao@bolao.com / usuario123');
  console.log('Outros:  maria@bolao.com, pedro@bolao.com, ana@bolao.com / usuario123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
