// Atividade de métricas: garante que src/config/prisma.js entrega um único PrismaClient.
// Criar o cliente não abre conexão; nenhum dado é lido ou gravado aqui.
const prisma = require("../config/prisma");

afterAll(async () => {
  await prisma.$disconnect();
});

// o Prisma 6 entrega o cliente "embrulhado", por isso o teste confere o formato
// do objeto (métodos e tabelas do schema) em vez de usar toBeInstanceOf
test("exporta um cliente do Prisma com as tabelas do schema", () => {
  expect(typeof prisma.$connect).toBe("function");
  expect(typeof prisma.$transaction).toBe("function");
  expect(typeof prisma.produto.findMany).toBe("function");
  expect(typeof prisma.cliente.findMany).toBe("function");
});

test("devolve sempre a mesma instância (o require é reaproveitado)", () => {
  expect(require("../config/prisma")).toBe(prisma);
});
