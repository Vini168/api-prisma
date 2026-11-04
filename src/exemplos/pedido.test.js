// Questões 10 a 12, 14 e 15: mock da dependência de envio de mensagem
jest.mock("./notificacao", () => ({
  enviarMensagem: jest.fn(),
}));

const { enviarMensagem } = require("./notificacao");
const { confirmarPedido } = require("./pedido");

beforeEach(() => {
  jest.clearAllMocks(); // zera contagem de chamadas entre os testes
});

describe("confirmarPedido", () => {
  const pedido = {
    telefone: "11912345678",
    itens: [
      { preco: 50, quantidade: 2 },
      { preco: 25, quantidade: 1 },
    ],
  };

  test("envia a mensagem com o total correto", async () => {
    enviarMensagem.mockResolvedValue({ enviado: true });

    const resultado = await confirmarPedido(pedido);

    expect(resultado).toEqual({ sucesso: true, total: 125, notificado: true });
    expect(enviarMensagem).toHaveBeenCalledTimes(1);
    expect(enviarMensagem).toHaveBeenCalledWith(
      "11912345678",
      "Pedido confirmado! Total: R$ 125.00"
    );
  });

  test("não envia mensagem quando o pedido não tem itens", async () => {
    const resultado = await confirmarPedido({ telefone: "11912345678", itens: [] });

    expect(resultado).toEqual({ sucesso: false, erro: "Pedido sem itens" });
    expect(enviarMensagem).not.toHaveBeenCalled();
  });

  test("mantém o pedido confirmado quando o envio da mensagem falha", async () => {
    enviarMensagem.mockRejectedValue(new Error("serviço fora do ar"));

    const resultado = await confirmarPedido(pedido);

    expect(resultado).toEqual({ sucesso: true, total: 125, notificado: false });
    expect(enviarMensagem).toHaveBeenCalledTimes(1);
  });
});
