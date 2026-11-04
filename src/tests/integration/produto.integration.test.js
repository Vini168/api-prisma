// Testes de integração da tabela Produto (rota + controller + banco) com rollback por transação
const request = require("supertest");

// o app passa a usar o Prisma "da vez": a transação do teste em andamento
jest.mock("../../config/prisma", () => require("../helpers/rollback").prismaDoApp);

const app = require("../../server");
const { real, comRollback } = require("../helpers/rollback");

const PRODUTOS_INICIAIS = [
  { nome: "Mouse", descricao: "Mouse sem fio", preco: 100, quantidade: 10 },
  { nome: "Teclado", descricao: "Teclado mecânico", preco: 250, quantidade: 5 },
];

let estadoInicial; // fotografia da tabela antes dos testes
const idsGerados = [];

beforeAll(async () => {
  await real.produto.deleteMany();
  await real.produto.createMany({ data: PRODUTOS_INICIAIS });
  estadoInicial = await real.produto.findMany({ orderBy: { id: "asc" } });
});

afterAll(async () => {
  await real.produto.deleteMany(); // deixa o banco de testes vazio para a próxima execução
  await real.$disconnect();
});

describe("GET /produtos", () => {
  test("lista os produtos iniciais", () => comRollback(async () => {
    const resposta = await request(app).get("/produtos");

    expect(resposta.status).toBe(200);
    expect(resposta.body.map((p) => p.nome)).toEqual(["Mouse", "Teclado"]);
  }));

  test("busca um produto pelo id", () => comRollback(async () => {
    const resposta = await request(app).get(`/produtos/${estadoInicial[1].id}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toMatchObject({ nome: "Teclado", preco: 250, quantidade: 5 });
  }));

  test("retorna 404 para id inexistente", () => comRollback(async () => {
    const resposta = await request(app).get("/produtos/99999");

    expect(resposta.status).toBe(404);
    expect(resposta.body).toEqual({ erro: "Produto não encontrado" });
  }));
});

describe("POST /produtos", () => {
  test("cria um produto (gravado dentro da transação)", () => comRollback(async (tx) => {
    const resposta = await request(app)
      .post("/produtos")
      .send({ nome: "  Monitor ", descricao: "24 polegadas", preco: 900, quantidade: 3 });

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({ nome: "Monitor", preco: 900, quantidade: 3 });
    expect(await tx.produto.count()).toBe(3); // dentro do teste o produto existe
    idsGerados.push(resposta.body.id);
  }));

  test("cria outro produto e recebe o mesmo id (o anterior foi desfeito)", () => comRollback(async () => {
    const resposta = await request(app)
      .post("/produtos")
      .send({ nome: "Webcam", preco: 300, quantidade: 7 });

    expect(resposta.status).toBe(201);
    idsGerados.push(resposta.body.id);
    expect(idsGerados[1]).toBe(idsGerados[0]);
  }));

  test.each([
    [{ nome: "", preco: 100, quantidade: 1 }, "Nome é obrigatório"],
    [{ nome: "Cabo", preco: 0, quantidade: 1 }, "Preço deve ser maior que zero"],
    [{ nome: "Cabo", preco: 20, quantidade: -1 }, "Quantidade não pode ser negativa"],
  ])("rejeita dados inválidos %j", (corpo, mensagem) => comRollback(async (tx) => {
    const resposta = await request(app).post("/produtos").send(corpo);

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ erro: mensagem });
    expect(await tx.produto.count()).toBe(2); // nada foi gravado
  }));
});

describe("PUT /produtos/:id", () => {
  test("atualiza o produto", () => comRollback(async (tx) => {
    const id = estadoInicial[0].id;
    const resposta = await request(app)
      .put(`/produtos/${id}`)
      .send({ nome: "Mouse Gamer", descricao: "RGB", preco: 150, quantidade: 8 });

    expect(resposta.status).toBe(200);
    const noBanco = await tx.produto.findUnique({ where: { id } });
    expect(noBanco).toMatchObject({ nome: "Mouse Gamer", preco: 150, quantidade: 8 });
  }));

  test("a alteração do teste anterior foi desfeita", () => comRollback(async () => {
    const resposta = await request(app).get(`/produtos/${estadoInicial[0].id}`);

    expect(resposta.body).toMatchObject({ nome: "Mouse", preco: 100, quantidade: 10 });
  }));

  test("retorna 404 ao atualizar id inexistente", () => comRollback(async () => {
    const resposta = await request(app)
      .put("/produtos/99999")
      .send({ nome: "X", preco: 1, quantidade: 1 });

    expect(resposta.status).toBe(404);
  }));
});

describe("DELETE /produtos/:id", () => {
  test("remove o produto", () => comRollback(async (tx) => {
    const id = estadoInicial[0].id;
    const resposta = await request(app).delete(`/produtos/${id}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ mensagem: "Produto deletado com sucesso" });
    expect((await request(app).get(`/produtos/${id}`)).status).toBe(404);
    expect(await tx.produto.count()).toBe(1);
  }));

  test("o produto removido no teste anterior voltou", () => comRollback(async () => {
    const resposta = await request(app).get(`/produtos/${estadoInicial[0].id}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.nome).toBe("Mouse");
  }));
});

describe("Estado final do banco", () => {
  test("a tabela Produto está exatamente como antes dos testes", async () => {
    const estadoFinal = await real.produto.findMany({ orderBy: { id: "asc" } });

    expect(estadoFinal).toEqual(estadoInicial);
  });
});
