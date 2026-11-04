// Questão 13: SEM rollback, o resultado de um teste depende do que o teste anterior deixou para trás
// Para executar: npx jest --testMatch "**/carrinhoSemRollback.demo.js"
const carrinho = require("./carrinho");

test("adicionar um item deixa o carrinho com 1 item", () => {
  carrinho.adicionar("Mouse");
  expect(carrinho.total()).toBe(1);
});

test("carrinho novo começa vazio", () => {
  expect(carrinho.total()).toBe(0);
});
