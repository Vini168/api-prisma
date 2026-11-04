// Questão 13: COM rollback de estado (beforeEach devolve o carrinho ao estado inicial)
const carrinho = require("./carrinho");

beforeEach(() => {
  carrinho.limpar();
});

test("carrinho novo começa vazio", () => {
  expect(carrinho.total()).toBe(0);
});

test("adicionar um item deixa o carrinho com 1 item", () => {
  carrinho.adicionar("Mouse");
  expect(carrinho.total()).toBe(1);
});

test("o item do teste anterior não aparece neste teste", () => {
  expect(carrinho.total()).toBe(0);
});
