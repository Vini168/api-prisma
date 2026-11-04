const prisma = require("../config/prisma");

// LISTAR TODOS
exports.listar = async (req, res) => {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { id: "asc" },
    });
    res.status(200).json(clientes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao buscar clientes" });
  }
};

// BUSCAR POR ID
exports.buscarPorId = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ erro: "ID inválido" });
    }

    const cliente = await prisma.cliente.findUnique({ where: { id } });

    if (!cliente) {
      return res.status(404).json({ erro: "Cliente não encontrado" });
    }

    res.status(200).json(cliente);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao buscar cliente" });
  }
};

// CRIAR
exports.criar = async (req, res) => {
  try {
    const { nome, email, telefone } = req.body || {};

    // validações dentro do controller
    if (!nome || typeof nome !== "string" || nome.trim() === "") {
      return res.status(400).json({ erro: "Nome é obrigatório" });
    }
    if (nome.trim().length < 3) {
      return res.status(400).json({ erro: "Nome deve ter pelo menos 3 caracteres" });
    }
    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ erro: "E-mail inválido" });
    }
    if (telefone !== undefined && telefone !== null && telefone !== "") {
      const digitos = String(telefone).replace(/\D/g, "");
      if (digitos.length < 10 || digitos.length > 11) {
        return res.status(400).json({ erro: "Telefone deve ter 10 ou 11 dígitos" });
      }
    }

    const emailExistente = await prisma.cliente.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (emailExistente) {
      return res.status(409).json({ erro: "E-mail já cadastrado" });
    }

    const novoCliente = await prisma.cliente.create({
      data: {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        telefone: telefone ? String(telefone).trim() : null,
      },
    });

    res.status(201).json(novoCliente);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao criar cliente" });
  }
};

// ATUALIZAR
exports.atualizar = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, email, telefone } = req.body || {};

    if (isNaN(id)) {
      return res.status(400).json({ erro: "ID inválido" });
    }

    const clienteExistente = await prisma.cliente.findUnique({ where: { id } });

    if (!clienteExistente) {
      return res.status(404).json({ erro: "Cliente não encontrado" });
    }

    // validações dentro do controller (repetidas do criar)
    if (!nome || typeof nome !== "string" || nome.trim() === "") {
      return res.status(400).json({ erro: "Nome é obrigatório" });
    }
    if (nome.trim().length < 3) {
      return res.status(400).json({ erro: "Nome deve ter pelo menos 3 caracteres" });
    }
    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ erro: "E-mail inválido" });
    }
    if (telefone !== undefined && telefone !== null && telefone !== "") {
      const digitos = String(telefone).replace(/\D/g, "");
      if (digitos.length < 10 || digitos.length > 11) {
        return res.status(400).json({ erro: "Telefone deve ter 10 ou 11 dígitos" });
      }
    }

    const emailEmUso = await prisma.cliente.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (emailEmUso && emailEmUso.id !== id) {
      return res.status(409).json({ erro: "E-mail já cadastrado" });
    }

    const clienteAtualizado = await prisma.cliente.update({
      where: { id },
      data: {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        telefone: telefone ? String(telefone).trim() : null,
      },
    });

    res.status(200).json(clienteAtualizado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao atualizar cliente" });
  }
};

// DELETAR
exports.deletar = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ erro: "ID inválido" });
    }

    const clienteExistente = await prisma.cliente.findUnique({ where: { id } });

    if (!clienteExistente) {
      return res.status(404).json({ erro: "Cliente não encontrado" });
    }

    await prisma.cliente.delete({ where: { id } });

    res.status(200).json({ mensagem: "Cliente deletado com sucesso" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao deletar cliente" });
  }
};
