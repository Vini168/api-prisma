const express = require("express");
const produtoRoutes = require("./routes/produtoRoutes");
const clienteRoutes = require("./routes/clienteRoutes");

const app = express();
app.use(express.json());

app.use("/produtos", produtoRoutes);
app.use("/clientes", clienteRoutes);

// só sobe o servidor quando executado com "node src/server.js";
// nos testes de integração o app é importado e chamado pelo supertest, sem abrir porta
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
