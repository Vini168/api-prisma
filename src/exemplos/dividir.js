// Questão 9: divisão que lança erro quando o divisor é zero
function dividir(a, b) {
  if (b === 0) {
    throw new Error("Divisão por zero não é permitida");
  }
  return a / b;
}

module.exports = dividir;
