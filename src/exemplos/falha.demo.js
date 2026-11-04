// Questão 8: teste que falha de propósito (não roda no "npm test": o nome não termina em .test.js)
// Para executar: npx jest --testMatch "**/falha.demo.js"
const forca = require("./forca");

test("exemplo de teste que falha", () => {
  expect(forca(10, 2)).toBe(25);
});
