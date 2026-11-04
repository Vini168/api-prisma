const validarProduto = require("../utils/validarProduto");

// Questão 5: describe() agrupa testes relacionados sob um mesmo nome
describe("validarProduto - campo nome", () => {
  test("retorna erro quando o nome está vazio", () => {
    expect(validarProduto("", 100, 10)).toBe("Nome é obrigatório");
  });

  test("retorna null quando o nome é válido", () => {
    expect(validarProduto("Mouse", 100, 10)).toBe(null);
  });
});
