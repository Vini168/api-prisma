// Roda UMA vez antes de todos os testes de integração:
// apaga o banco de testes da execução anterior e cria as tabelas de novo a partir do schema.
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const URL_BANCO_TESTE = "file:./test.db"; // relativo à pasta prisma/

module.exports = async () => {
  const raiz = path.join(__dirname, "..", "..", "..");

  for (const arquivo of ["test.db", "test.db-journal"]) {
    fs.rmSync(path.join(raiz, "prisma", arquivo), { force: true });
  }

  execSync("npx prisma db push --skip-generate", {
    cwd: raiz,
    env: { ...process.env, DATABASE_URL: URL_BANCO_TESTE },
    stdio: "pipe",
  });
};
