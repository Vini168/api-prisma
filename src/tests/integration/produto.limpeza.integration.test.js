// Alternativa ao rollback por transação: "rollback manual".
// O teste grava de verdade (COMMIT) e o afterEach apaga o que ele criou, devolvendo a tabela ao estado anterior.
const request = require("supertest");
const app = require("../../server");
const prisma = require("../../config/prisma"); // Prisma real, sem transação

const idsCriados = [];
let totalAntes;

beforeAll(async () => {
  totalAntes = await prisma.produto.count();
});

afterEach(async () => {
  await prisma.produto.deleteMany({ where: { id: { in: idsCriados } } });
  idsCriados.length = 0;
});

afterAll(async () => {
  await prisma.$disconnect();
});

test("POST /produtos grava o produto no banco", async () => {
  const resposta = await request(app).post("/produtos").send({ nome: "Headset", preco: 199, quantidade: 4 });
  idsCriados.push(resposta.body.id);

  expect(resposta.status).toBe(201);
  expect(await prisma.produto.count()).toBe(totalAntes + 1);
});

test("o afterEach apagou o produto do teste anterior", async () => {
  expect(await prisma.produto.count()).toBe(totalAntes);
});
