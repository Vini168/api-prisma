// Demonstração: o MESMO tipo de teste SEM rollback. O primeiro teste deixa lixo no banco e o segundo quebra.
// Para executar: npx jest --config jest.integration.config.js --testMatch "**/integration/semRollback.demo.js"
const request = require("supertest");
const app = require("../../server");
const prisma = require("../../config/prisma"); // Prisma real, sem transação

beforeAll(async () => {
  await prisma.produto.deleteMany();
  await prisma.produto.createMany({
    data: [
      { nome: "Mouse", preco: 100, quantidade: 10 },
      { nome: "Teclado", preco: 250, quantidade: 5 },
    ],
  });
});

afterAll(async () => {
  await prisma.produto.deleteMany();
  await prisma.$disconnect();
});

test("cria um produto", async () => {
  const resposta = await request(app).post("/produtos").send({ nome: "Monitor", preco: 900, quantidade: 3 });
  expect(resposta.status).toBe(201);
});

test("a lista deve ter só os 2 produtos iniciais", async () => {
  const resposta = await request(app).get("/produtos");
  expect(resposta.body).toHaveLength(2);
});
