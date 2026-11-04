const forca = require("./forca");

test("deve calcular a força multiplicando velocidade por aceleração", () => {
  expect(forca(10, 2)).toBe(20);
});

test("deve retornar 0 quando a velocidade for 0", () => {
  expect(forca(0, 9)).toBe(0);
});

test("deve retornar valor negativo quando a aceleração for negativa", () => {
  expect(forca(5, -3)).toBe(-15);
});
