// Atividade de métricas: testa o server.js e os arquivos de rotas com o supertest.
// O Prisma é simulado: aqui o objetivo é provar que cada URL chega no controller certo.
jest.mock("../config/prisma", () => {
  const modelo = () => ({
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue({ id: 1 }),
    create: jest.fn().mockResolvedValue({ id: 1 }),
    update: jest.fn().mockResolvedValue({ id: 1 }),
    delete: jest.fn().mockResolvedValue({ id: 1 }),
  });
  return { produto: modelo(), cliente: modelo() };
});

const request = require("supertest");
const app = require("../server");
const prisma = require("../config/prisma");

describe("rotas de /produtos", () => {
  const produto = { nome: "Teclado", preco: 200, quantidade: 5 };

  test("GET /produtos chama listar", async () => {
    const resposta = await request(app).get("/produtos");
    expect(resposta.status).toBe(200);
    expect(prisma.produto.findMany).toHaveBeenCalled();
  });

  test("GET /produtos/:id chama buscarPorId", async () => {
    const resposta = await request(app).get("/produtos/1");
    expect(resposta.status).toBe(200);
  });

  test("POST /produtos chama criar (JSON lido pelo express.json)", async () => {
    const resposta = await request(app).post("/produtos").send(produto);
    expect(resposta.status).toBe(201);
    expect(prisma.produto.create).toHaveBeenCalledWith({
      data: { nome: "Teclado", descricao: null, preco: 200, quantidade: 5 },
    });
  });

  test("PUT /produtos/:id chama atualizar", async () => {
    const resposta = await request(app).put("/produtos/1").send(produto);
    expect(resposta.status).toBe(200);
  });

  test("DELETE /produtos/:id chama deletar", async () => {
    const resposta = await request(app).delete("/produtos/1");
    expect(resposta.status).toBe(200);
  });
});

describe("rotas de /clientes", () => {
  const cliente = { nome: "Bruno Lima", email: "bruno@email.com" };

  test("GET /clientes chama listar", async () => {
    const resposta = await request(app).get("/clientes");
    expect(resposta.status).toBe(200);
    expect(prisma.cliente.findMany).toHaveBeenCalled();
  });

  test("GET /clientes/:id chama buscarPorId", async () => {
    const resposta = await request(app).get("/clientes/1");
    expect(resposta.status).toBe(200);
  });

  test("POST /clientes chama criar", async () => {
    prisma.cliente.findUnique.mockResolvedValueOnce(null); // e-mail ainda livre
    const resposta = await request(app).post("/clientes").send(cliente);
    expect(resposta.status).toBe(201);
  });

  test("PUT /clientes/:id chama atualizar", async () => {
    const resposta = await request(app).put("/clientes/1").send(cliente);
    expect(resposta.status).toBe(200);
  });

  test("DELETE /clientes/:id chama deletar", async () => {
    const resposta = await request(app).delete("/clientes/1");
    expect(resposta.status).toBe(200);
  });
});

test("rota inexistente responde 404", async () => {
  const resposta = await request(app).get("/fornecedores");
  expect(resposta.status).toBe(404);
});
