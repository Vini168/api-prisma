// Demonstração: mostra a tabela Produto antes, durante e depois de um teste com rollback,
// e o SQL que o Prisma enviou ao banco (BEGIN ... ROLLBACK).
// Para executar: npx jest --config jest.integration.config.js --testMatch "**/integration/demonstracaoRollback.demo.js"
const request = require("supertest");

jest.mock("../../config/prisma", () => require("../helpers/rollback").prismaDoApp);

const app = require("../../server");
const { real, comRollback, consultasSql } = require("../helpers/rollback");

const nomes = async (cliente) =>
  (await cliente.produto.findMany({ orderBy: { id: "asc" } })).map((p) => `${p.id}:${p.nome}`).join(", ");

afterAll(async () => {
  await real.produto.deleteMany();
  await real.$disconnect();
});

test("estado da tabela antes, durante e depois do rollback", async () => {
  await real.produto.deleteMany();
  await real.produto.createMany({
    data: [
      { nome: "Mouse", preco: 100, quantidade: 10 },
      { nome: "Teclado", preco: 250, quantidade: 5 },
    ],
  });
  const primeiroId = (await real.produto.findFirst({ orderBy: { id: "asc" } })).id;

  const linhas = [`antes do teste ............ [${await nomes(real)}]`];
  consultasSql.length = 0;

  await comRollback(async (tx) => {
    await request(app).post("/produtos").send({ nome: "Monitor", preco: 900, quantidade: 3 });
    linhas.push(`dentro: depois do POST .... [${await nomes(tx)}]`);

    await request(app).delete(`/produtos/${primeiroId}`);
    linhas.push(`dentro: depois do DELETE .. [${await nomes(tx)}]`);
  });

  linhas.push(`depois do rollback ........ [${await nomes(real)}]`);

  const sql = consultasSql
    .filter((q) => /^(BEGIN|COMMIT|ROLLBACK)|^(INSERT|DELETE|UPDATE)/.test(q))
    .map((q) => (q.length > 90 ? q.slice(0, 87) + "..." : q));

  console.log(["TABELA PRODUTO", ...linhas, "", "SQL ENVIADO DURANTE O TESTE", ...sql].join("\n"));

  expect(await nomes(real)).toBe(`${primeiroId}:Mouse, ${primeiroId + 1}:Teclado`);
});
