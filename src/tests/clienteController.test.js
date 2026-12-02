// Atividade de métricas: testes unitários do clienteController.
// O Prisma é substituído por um mock, então nenhum teste acessa o banco.
jest.mock("../config/prisma", () => ({
  cliente: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const prisma = require("../config/prisma");
const controller = require("../controllers/clienteController");

function criarRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

const ana = { id: 1, nome: "Ana Souza", email: "ana@email.com", telefone: "11912345678" };
const falhaBanco = new Error("banco fora do ar");

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

describe("listar", () => {
  test("retorna 200 com os clientes ordenados por id", async () => {
    prisma.cliente.findMany.mockResolvedValue([ana]);
    const res = criarRes();

    await controller.listar({}, res);

    expect(prisma.cliente.findMany).toHaveBeenCalledWith({ orderBy: { id: "asc" } });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([ana]);
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.cliente.findMany.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.listar({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao buscar clientes" });
  });
});

describe("buscarPorId", () => {
  test("retorna 400 para id inválido", async () => {
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "abc" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "ID inválido" });
  });

  test("retorna 404 quando o cliente não existe", async () => {
    prisma.cliente.findUnique.mockResolvedValue(null);
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "99" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ erro: "Cliente não encontrado" });
  });

  test("retorna 200 com o cliente encontrado", async () => {
    prisma.cliente.findUnique.mockResolvedValue(ana);
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "1" } }, res);

    expect(prisma.cliente.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(ana);
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.cliente.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao buscar cliente" });
  });
});

describe("criar", () => {
  test("retorna 201 com e-mail em minúsculas e telefone limpo", async () => {
    prisma.cliente.findUnique.mockResolvedValue(null);
    prisma.cliente.create.mockResolvedValue(ana);
    const res = criarRes();

    await controller.criar({ body: { nome: " Ana Souza ", email: " ANA@Email.com ", telefone: " 11912345678 " } }, res);

    expect(prisma.cliente.findUnique).toHaveBeenCalledWith({ where: { email: "ana@email.com" } });
    expect(prisma.cliente.create).toHaveBeenCalledWith({
      data: { nome: "Ana Souza", email: "ana@email.com", telefone: "11912345678" },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(ana);
  });

  test("grava telefone nulo quando ele não é enviado", async () => {
    prisma.cliente.findUnique.mockResolvedValue(null);
    prisma.cliente.create.mockResolvedValue(ana);
    const res = criarRes();

    await controller.criar({ body: { nome: "Ana Souza", email: "ana@email.com" } }, res);

    expect(prisma.cliente.create.mock.calls[0][0].data.telefone).toBe(null);
  });

  test("retorna 400 e não consulta o banco quando a validação falha", async () => {
    const res = criarRes();

    await controller.criar({ body: { nome: "Ana Souza", email: "sem-arroba" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "E-mail inválido" });
    expect(prisma.cliente.findUnique).not.toHaveBeenCalled();
  });

  test("retorna 400 quando a requisição chega sem corpo", async () => {
    const res = criarRes();

    await controller.criar({}, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "Nome é obrigatório" });
  });

  test("retorna 409 quando o e-mail já está cadastrado", async () => {
    prisma.cliente.findUnique.mockResolvedValue(ana);
    const res = criarRes();

    await controller.criar({ body: { nome: "Outra Ana", email: "ana@email.com" } }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ erro: "E-mail já cadastrado" });
    expect(prisma.cliente.create).not.toHaveBeenCalled();
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.cliente.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.criar({ body: { nome: "Ana Souza", email: "ana@email.com" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao criar cliente" });
  });
});

describe("atualizar", () => {
  const corpo = { nome: "Ana Lima", email: "ana.lima@email.com", telefone: "1133334444" };

  test("retorna 400 para id inválido", async () => {
    const res = criarRes();

    await controller.atualizar({ params: { id: "x" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "ID inválido" });
  });

  test("retorna 404 quando o cliente não existe", async () => {
    prisma.cliente.findUnique.mockResolvedValue(null);
    const res = criarRes();

    await controller.atualizar({ params: { id: "99" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(prisma.cliente.update).not.toHaveBeenCalled();
  });

  test("retorna 400 quando os novos dados são inválidos", async () => {
    prisma.cliente.findUnique.mockResolvedValue(ana);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: { ...corpo, telefone: "123" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "Telefone deve ter 10 ou 11 dígitos" });
  });

  test("retorna 400 quando a requisição chega sem corpo", async () => {
    prisma.cliente.findUnique.mockResolvedValue(ana);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("retorna 409 quando o e-mail pertence a outro cliente", async () => {
    prisma.cliente.findUnique
      .mockResolvedValueOnce(ana) // cliente que está sendo atualizado (id 1)
      .mockResolvedValueOnce({ id: 2, email: "ana.lima@email.com" }); // dono atual do e-mail
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ erro: "E-mail já cadastrado" });
    expect(prisma.cliente.update).not.toHaveBeenCalled();
  });

  test("permite manter o próprio e-mail (mesmo id)", async () => {
    prisma.cliente.findUnique.mockResolvedValue(ana); // as duas buscas devolvem o próprio cliente
    prisma.cliente.update.mockResolvedValue(ana);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: { nome: "Ana Souza", email: "ana@email.com" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(prisma.cliente.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { nome: "Ana Souza", email: "ana@email.com", telefone: null },
    });
  });

  test("retorna 200 com o cliente atualizado", async () => {
    prisma.cliente.findUnique.mockResolvedValueOnce(ana).mockResolvedValueOnce(null);
    prisma.cliente.update.mockResolvedValue({ id: 1, ...corpo });
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: corpo }, res);

    expect(prisma.cliente.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { nome: "Ana Lima", email: "ana.lima@email.com", telefone: "1133334444" },
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ id: 1, ...corpo });
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.cliente.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao atualizar cliente" });
  });
});

describe("deletar", () => {
  test("retorna 400 para id inválido", async () => {
    const res = criarRes();

    await controller.deletar({ params: { id: "x" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("retorna 404 quando o cliente não existe", async () => {
    prisma.cliente.findUnique.mockResolvedValue(null);
    const res = criarRes();

    await controller.deletar({ params: { id: "99" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(prisma.cliente.delete).not.toHaveBeenCalled();
  });

  test("retorna 200 e remove o cliente", async () => {
    prisma.cliente.findUnique.mockResolvedValue(ana);
    prisma.cliente.delete.mockResolvedValue(ana);
    const res = criarRes();

    await controller.deletar({ params: { id: "1" } }, res);

    expect(prisma.cliente.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ mensagem: "Cliente deletado com sucesso" });
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.cliente.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.deletar({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao deletar cliente" });
  });
});
