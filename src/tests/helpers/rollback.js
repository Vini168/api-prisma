// Rollback por transação: cada teste roda dentro de BEGIN ... ROLLBACK.
// Tudo o que o teste gravar, alterar ou apagar é desfeito no final, e o banco volta como estava.
const { PrismaClient } = require("@prisma/client");

// conexão real com o banco de testes
const real = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
  log: [{ emit: "event", level: "query" }],
});

// SQL executado (usado só na demonstração, para mostrar o BEGIN e o ROLLBACK)
const consultasSql = [];
real.$on("query", (evento) => consultasSql.push(evento.query));

// cliente que o app está usando agora: o real fora de teste, a transação durante o teste
let clienteAtual = real;

// Proxy entregue no lugar de config/prisma: o controller chama prisma.produto.create(...)
// normalmente, sem saber que está dentro de uma transação.
const prismaDoApp = new Proxy({}, {
  get: (_alvo, propriedade) => clienteAtual[propriedade],
});

class Rollback extends Error {}

async function comRollback(teste) {
  const antes = await real.produto.count();

  try {
    await real.$transaction(async (tx) => {
      clienteAtual = tx; // a partir daqui, o app grava dentro da transação
      await teste(tx);
      throw new Rollback("desfazer tudo"); // erro proposital: o Prisma faz ROLLBACK
    }, { timeout: 20000 });
  } catch (erro) {
    if (!(erro instanceof Rollback)) throw erro; // falha real do teste: repassa
  } finally {
    clienteAtual = real;
  }

  // garantia extra: se algo escapou da transação, o teste falha
  const depois = await real.produto.count();
  if (depois !== antes) {
    throw new Error(`Rollback falhou: ${antes} produto(s) antes do teste e ${depois} depois`);
  }
}

module.exports = { real, prismaDoApp, comRollback, consultasSql };
