const { enviarMensagem } = require("./notificacao");

async function confirmarPedido(pedido) {
  if (!pedido.itens || pedido.itens.length === 0) {
    return { sucesso: false, erro: "Pedido sem itens" };
  }

  const total = pedido.itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);

  try {
    await enviarMensagem(pedido.telefone, `Pedido confirmado! Total: R$ ${total.toFixed(2)}`);
    return { sucesso: true, total, notificado: true };
  } catch (error) {
    // o pedido continua confirmado mesmo se o aviso falhar
    return { sucesso: true, total, notificado: false };
  }
}

module.exports = { confirmarPedido };
