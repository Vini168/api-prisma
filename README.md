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
```

O `.env` (copiado de `.env.example`) precisa ter `DATABASE_URL="file:./dev.db"`.

## Estrutura

```
prisma/schema.prisma            modelos Produto e Cliente (nova tabela)
src/config/prisma.js            instância do PrismaClient
src/controllers/                produtoController.js, clienteController.js
src/routes/                     rotas de /produtos e /clientes
src/utils/                      validarProduto.js, validarCliente.js (regras isoladas)
src/tests/                      testes Jest das validações
src/exemplos/                   exemplos das questões 1 a 15 (forca, dividir, mock, hooks...)
docs/clienteController.ANTES.js controller antes da refatoração (validações dentro dele)
docs/insomnia-api-prisma.json   coleção para importar no Insomnia
```

Arquivos `*.demo.js` em `src/exemplos/` falham de propósito (mostram o erro no terminal) e por isso não rodam no `npm test`.
Para executar um deles: `npx jest --testMatch "**/falha.demo.js"`.

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| GET | /clientes | lista clientes |
| GET | /clientes/:id | busca por ID |
| POST | /clientes | cria cliente (nome, email, telefone opcional) |
| PUT | /clientes/:id | atualiza cliente |
| DELETE | /clientes/:id | remove cliente |

As mesmas rotas existem em `/produtos` (nome, descricao, preco, quantidade).
