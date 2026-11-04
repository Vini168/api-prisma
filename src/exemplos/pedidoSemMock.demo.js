// Questão 11: o mesmo teste SEM mock, usando a dependência real (falha por causa da rede, não da regra de negócio)
// Para executar: npx jest --testMatch "**/pedidoSemMock.demo.js"
const { confirmarPedido } = require("./pedido");

test("confirmar pedido usando o envio REAL de mensagem", async () => {
  const resultado = await confirmarPedido({
    telefone: "11912345678",
    itens: [{ preco: 50, quantidade: 2 }],
  });

  expect(resultado.notificado).toBe(true);
});
