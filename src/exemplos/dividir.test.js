const dividir = require("./dividir");

test("deve lançar erro ao dividir por zero", () => {
  expect(() => dividir(10, 0)).toThrow("Divisão por zero não é permitida");
});

test("deve lançar uma instância de Error", () => {
  expect(() => dividir(10, 0)).toThrow(Error);
});

test("deve dividir normalmente quando o divisor não é zero", () => {
  expect(dividir(10, 2)).toBe(5);
});
