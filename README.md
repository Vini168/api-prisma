# API-PRISMA (Produtos e Clientes)

API REST em Express + Prisma (SQLite) usada na Atividade A2 de Qualidade e Teste de Software.

## Como rodar

```bash
npm install
cp .env.example .env    # no Windows (PowerShell): Copy-Item .env.example .env
npx prisma db push      # cria o banco SQLite (prisma/dev.db)
npm start               # sobe a API em http://localhost:3000
npm test                # roda os testes unitários com Jest
npm run test:coverage   # testes + cobertura
npm run test:integration # testes de integração da rota /produtos (banco prisma/test.db, com rollback)
```

O `.env` (copiado de `.env.example`) precisa ter `DATABASE_URL="file:./dev.db"`.

## Estrutura

```
prisma/schema.prisma            modelos Produto e Cliente (nova tabela)
src/config/prisma.js            instância do PrismaClient
src/controllers/                produtoController.js, clienteController.js
src/routes/                     rotas de /produtos e /clientes
src/utils/                      validarProduto.js, validarCliente.js (regras isoladas)
src/tests/                      testes Jest das validações, controllers, rotas e config
src/tests/integration/          testes de integração de Produto (supertest + banco de teste)
src/tests/helpers/              rollback por transação, banco de teste e setup do Jest
jest.integration.config.js      configuração separada dos testes de integração
src/exemplos/                   exemplos das questões 1 a 15 (forca, dividir, mock, hooks...)
docs/clienteController.ANTES.js controller antes da refatoração (validações dentro dele)
docs/insomnia-api-prisma.json   coleção para importar no Insomnia
```

Arquivos `*.demo.js` em `src/exemplos/` falham de propósito (mostram o erro no terminal) e por isso não rodam no `npm test`.
Para executar um deles: `npx jest --testMatch "**/falha.demo.js"`.

## Cobertura de testes

`npm test -- --coverage` mede todos os arquivos de `src/` (opção `collectCoverageFrom` no `package.json`),
inclusive os que nenhum teste carrega. A medição real começou em 21% de statements e hoje está em 98,52%
(108 testes). O `coverageThreshold` faz o `npm test -- --coverage` falhar se a cobertura cair abaixo de
95% (statements, branches e lines) ou 90% (functions).

| Etapa | Stmts | Branch | Funcs | Lines |
|---|---|---|---|---|
| Medição real (início) | 21 | 38,14 | 42,85 | 20,6 |
| Final | 98,52 | 97 | 95,23 | 98,51 |

Os testes de controllers e rotas usam o Prisma simulado (`jest.mock`), então rodam sem banco. As linhas
14-16 do `server.js` (o `app.listen`) só executam com `npm start` e ficam de fora de propósito.

## Testes de integração com rollback

Cada teste de `src/tests/integration/produto.integration.test.js` roda dentro de uma transação
(`comRollback` em `src/tests/helpers/rollback.js`): o Prisma abre `BEGIN`, o teste chama a API pelo
supertest e, no final, a transação é desfeita com `ROLLBACK`. A tabela Produto volta exatamente ao
estado anterior, inclusive o contador de IDs. Os testes usam o banco `prisma/test.db`, recriado a cada
execução, e nunca o `dev.db`.

Demonstrações (falham ou imprimem de propósito, por isso ficam fora do `npm run test:integration`):

```bash
npx jest --config jest.integration.config.js --testMatch "**/integration/semRollback.demo.js"
npx jest --config jest.integration.config.js --testMatch "**/integration/demonstracaoRollback.demo.js"
```

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| GET | /clientes | lista clientes |
| GET | /clientes/:id | busca por ID |
| POST | /clientes | cria cliente (nome, email, telefone opcional) |
| PUT | /clientes/:id | atualiza cliente |
| DELETE | /clientes/:id | remove cliente |

As mesmas rotas existem em `/produtos` (nome, descricao, preco, quantidade).
