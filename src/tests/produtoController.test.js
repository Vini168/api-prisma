// Atividade de métricas: testes unitários do produtoController.
// O Prisma é substituído por um mock, então nenhum teste acessa o banco.
jest.mock("../config/prisma", () => ({
  produto: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const prisma = require("../config/prisma");
const controller = require("../controllers/produtoController");

// resposta falsa do Express: guarda o status e o JSON enviados
function criarRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

const mouse = { id: 1, nome: "Mouse", descricao: "Sem fio", preco: 100, quantidade: 10 };
const falhaBanco = new Error("banco fora do ar");

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {}); // os erros 500 não poluem o terminal
});

describe("listar", () => {
  test("retorna 200 com os produtos ordenados por id", async () => {
    prisma.produto.findMany.mockResolvedValue([mouse]);
    const res = criarRes();

    await controller.listar({}, res);

    expect(prisma.produto.findMany).toHaveBeenCalledWith({ orderBy: { id: "asc" } });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([mouse]);
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.produto.findMany.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.listar({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao buscar produtos" });
    expect(console.error).toHaveBeenCalledWith(falhaBanco);
  });
});

describe("buscarPorId", () => {
  test("retorna 400 para id que não é número", async () => {
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "abc" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "ID inválido" });
    expect(prisma.produto.findUnique).not.toHaveBeenCalled();
  });

  test("retorna 404 quando o produto não existe", async () => {
    prisma.produto.findUnique.mockResolvedValue(null);
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "99" } }, res);

    expect(prisma.produto.findUnique).toHaveBeenCalledWith({ where: { id: 99 } });
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("retorna 200 com o produto encontrado", async () => {
    prisma.produto.findUnique.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(mouse);
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.produto.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.buscarPorId({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao buscar produto" });
  });
});

describe("criar", () => {
  test("retorna 201 e grava os dados limpos", async () => {
    prisma.produto.create.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.criar({ body: { nome: "  Mouse ", descricao: " Sem fio ", preco: "100", quantidade: "10" } }, res);

    expect(prisma.produto.create).toHaveBeenCalledWith({
      data: { nome: "Mouse", descricao: "Sem fio", preco: 100, quantidade: 10 },
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(mouse);
  });

  test("grava descrição nula quando ela não é enviada", async () => {
    prisma.produto.create.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.criar({ body: { nome: "Mouse", preco: 100, quantidade: 10 } }, res);

    expect(prisma.produto.create.mock.calls[0][0].data.descricao).toBe(null);
  });

  test("retorna 400 e não grava quando a validação falha", async () => {
    const res = criarRes();

    await controller.criar({ body: { nome: "Mouse", preco: 0, quantidade: 10 } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "Preço deve ser maior que zero" });
    expect(prisma.produto.create).not.toHaveBeenCalled();
  });

  test("retorna 400 quando a requisição chega sem corpo", async () => {
    const res = criarRes();

    await controller.criar({}, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "Nome é obrigatório" });
  });

  test("retorna 400 (e não 500) quando o nome não é texto", async () => {
    const res = criarRes();

    await controller.criar({ body: { nome: 123, preco: 100, quantidade: 10 } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "Nome é obrigatório" });
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.produto.create.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.criar({ body: { nome: "Mouse", preco: 100, quantidade: 10 } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao criar produto" });
  });
});

describe("atualizar", () => {
  const corpo = { nome: "Mouse Gamer", descricao: "RGB", preco: 150, quantidade: 8 };

  test("retorna 400 para id inválido", async () => {
    const res = criarRes();

    await controller.atualizar({ params: { id: "x" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "ID inválido" });
  });

  test("retorna 404 quando o produto não existe", async () => {
    prisma.produto.findUnique.mockResolvedValue(null);
    const res = criarRes();

    await controller.atualizar({ params: { id: "99" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(prisma.produto.update).not.toHaveBeenCalled();
  });

  test("retorna 400 quando os novos dados são inválidos", async () => {
    prisma.produto.findUnique.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: { ...corpo, quantidade: -5 } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ erro: "Quantidade não pode ser negativa" });
  });

  test("retorna 400 quando a requisição chega sem corpo", async () => {
    prisma.produto.findUnique.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("retorna 200 com o produto atualizado", async () => {
    prisma.produto.findUnique.mockResolvedValue(mouse);
    prisma.produto.update.mockResolvedValue({ id: 1, ...corpo });
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: corpo }, res);

    expect(prisma.produto.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { nome: "Mouse Gamer", descricao: "RGB", preco: 150, quantidade: 8 },
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("grava descrição nula quando ela não é enviada", async () => {
    prisma.produto.findUnique.mockResolvedValue(mouse);
    prisma.produto.update.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: { nome: "Mouse", preco: 100, quantidade: 10 } }, res);

    expect(prisma.produto.update.mock.calls[0][0].data.descricao).toBe(null);
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.produto.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.atualizar({ params: { id: "1" }, body: corpo }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao atualizar produto" });
  });
});

describe("deletar", () => {
  test("retorna 400 para id inválido", async () => {
    const res = criarRes();

    await controller.deletar({ params: { id: "x" } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("retorna 404 quando o produto não existe", async () => {
    prisma.produto.findUnique.mockResolvedValue(null);
    const res = criarRes();

    await controller.deletar({ params: { id: "99" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(prisma.produto.delete).not.toHaveBeenCalled();
  });

  test("retorna 200 e remove o produto", async () => {
    prisma.produto.findUnique.mockResolvedValue(mouse);
    prisma.produto.delete.mockResolvedValue(mouse);
    const res = criarRes();

    await controller.deletar({ params: { id: "1" } }, res);

    expect(prisma.produto.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ mensagem: "Produto deletado com sucesso" });
  });

  test("retorna 500 quando o banco falha", async () => {
    prisma.produto.findUnique.mockRejectedValue(falhaBanco);
    const res = criarRes();

    await controller.deletar({ params: { id: "1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: "Erro ao deletar produto" });
  });
});
