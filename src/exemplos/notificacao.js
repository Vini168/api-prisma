// Dependência externa REAL: chama um serviço de SMS pela internet.
// Em teste unitário ela é substituída por um mock (veja pedido.test.js).
async function enviarMensagem(telefone, texto) {
  const resposta = await fetch("https://sms.exemplo.invalid/enviar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ telefone, texto }),
  });

  if (!resposta.ok) {
    throw new Error("Falha ao enviar mensagem");
  }

  return resposta.json();
}

module.exports = { enviarMensagem };
