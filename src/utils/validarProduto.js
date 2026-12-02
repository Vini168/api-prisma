function validarProduto(nome, preco, quantidade) {
  // nome precisa ser texto: um número (ex.: 123) quebrava no .trim() e virava erro 500
  if (typeof nome !== "string" || nome.trim() === "") {
    return "Nome é obrigatório";
  }

  // Number("abc") é NaN, e NaN <= 0 é false: sem o isNaN o texto passava como preço válido
  const valorPreco = Number(preco);
  if (preco === undefined || Number.isNaN(valorPreco) || valorPreco <= 0) {
    return "Preço deve ser maior que zero";
  }

  if (quantidade === undefined || Number(quantidade) < 0) {
    return "Quantidade não pode ser negativa";
  }

  // estoque é contado em unidades: rejeita texto ("abc") e fração (2.5)
  if (!Number.isInteger(Number(quantidade))) {
    return "Quantidade deve ser um número inteiro";
  }

  return null;
}

module.exports = validarProduto;
