// Roda antes de cada arquivo de teste de integração: aponta o Prisma para o banco de testes,
// para que os testes nunca toquem no banco de desenvolvimento (prisma/dev.db).
process.env.DATABASE_URL = "file:./test.db";
