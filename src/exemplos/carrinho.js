// Questão 13: módulo com estado compartilhado (a lista vive enquanto o módulo estiver carregado)
const itens = [];

function adicionar(item) {
  itens.push(item);
}

function total() {
  return itens.length;
}

function limpar() {
  itens.length = 0;
}

module.exports = { adicionar, total, limpar };
