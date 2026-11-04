// Questão 12: jest.fn() cria uma função "espiã" que registra como foi chamada
test("jest.fn() registra as chamadas", () => {
  const registrar = jest.fn();

  registrar("login", 1);
  registrar("logout", 2);

  expect(registrar).toHaveBeenCalledTimes(2);
  expect(registrar).toHaveBeenCalledWith("login", 1);
  expect(registrar.mock.calls[1]).toEqual(["logout", 2]);
});

test("jest.fn() pode ter retorno controlado", () => {
  const dobro = jest.fn((x) => x * 2);
  const fixo = jest.fn().mockReturnValue(42);

  expect(dobro(4)).toBe(8);
  expect(fixo()).toBe(42);
});

test("jest.fn() serve como callback", () => {
  const callback = jest.fn();

  [1, 2, 3].forEach(callback);

  expect(callback).toHaveBeenCalledTimes(3);
});
