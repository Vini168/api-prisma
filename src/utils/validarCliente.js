const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarCliente(nome, email, telefone) {
  if (typeof nome !== "string" || nome.trim() === "") {
    return "Nome é obrigatório";
  }

  if (nome.trim().length < 3) {
    return "Nome deve ter pelo menos 3 caracteres";
  }

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "E-mail inválido";
  }

  // telefone é opcional: só valida se foi informado
  if (telefone !== undefined && telefone !== null && telefone !== "") {
    const digitos = String(telefone).replace(/\D/g, "");

    if (digitos.length < 10 || digitos.length > 11) {
      return "Telefone deve ter 10 ou 11 dígitos";
    }
  }

  return null;
}

module.exports = validarCliente;
