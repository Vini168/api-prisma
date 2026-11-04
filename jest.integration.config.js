// Configuração dos testes de integração (rota + controller + banco de verdade).
// Usam um banco SQLite separado (prisma/test.db), recriado a cada execução.
module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/integration/**/*.integration.test.js"],
  globalSetup: "<rootDir>/src/tests/helpers/globalSetup.js",
  setupFiles: ["<rootDir>/src/tests/helpers/ambiente.js"],
  maxWorkers: 1, // um arquivo por vez: todos usam o mesmo arquivo de banco
};
