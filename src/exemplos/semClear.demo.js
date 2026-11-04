// Questão 14: SEM jest.clearAllMocks() o histórico de chamadas "vaza" de um teste para o outro
// Para executar: npx jest --testMatch "**/semClear.demo.js"
const funcao = jest.fn();

test("teste A chama a função uma vez", () => {
  funcao();
  expect(funcao).toHaveBeenCalledTimes(1);
});

test("teste B também chama a função uma vez", () => {
  funcao();
  expect(funcao).toHaveBeenCalledTimes(1);
});
