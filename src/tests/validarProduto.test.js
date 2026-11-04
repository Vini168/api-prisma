const validarProduto = require("../utils/validarProduto");

test("deve retornar null para dados válidos", () => {
  const resultado = validarProduto("Mouse", 100, 10);
  expect(resultado).toBe(null);
});

test("deve retornar erro se nome estiver vazio", () => {
  const resultado = validarProduto("", 100, 10);
  expect(resultado).toBe("Nome é obrigatório");
});

test("deve retornar erro se preço for menor ou igual a zero", () => {
  const resultado = validarProduto("Mouse", 0, 10);
  expect(resultado).toBe("Preço deve ser maior que zero");
});

test("deve retornar erro se quantidade for negativa", () => {
  const resultado = validarProduto("Mouse", 100, -1);
  expect(resultado).toBe("Quantidade não pode ser negativa");
});

// Atividade da aula: 3 novos testes
test("deve retornar erro se nome tiver apenas espaços", () => {
  const resultado = validarProduto("   ", 100, 10);
  expect(resultado).toBe("Nome é obrigatório");
});

test("deve retornar erro se preço for negativo", () => {
  const resultado = validarProduto("Mouse", -50, 10);
  expect(resultado).toBe("Preço deve ser maior que zero");
});

test("deve aceitar quantidade zero", () => {
  const resultado = validarProduto("Mouse", 100, 0);
  expect(resultado).toBe(null);
});
