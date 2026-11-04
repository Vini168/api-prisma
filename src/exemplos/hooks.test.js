// Questão 6: ordem de execução de beforeAll, beforeEach, afterEach e afterAll
const eventos = [];
const bancoFalso = { conectado: false, produtos: [] };

beforeAll(() => {
  bancoFalso.conectado = true; // roda UMA vez, antes de todos os testes
  eventos.push("beforeAll  -> abre a conexão");
});

beforeEach(() => {
  bancoFalso.produtos = [{ id: 1, nome: "Mouse" }]; // estado conhecido antes de CADA teste
  eventos.push("beforeEach -> carrega 1 produto");
});

afterEach(() => {
  bancoFalso.produtos = []; // limpeza depois de CADA teste
  eventos.push("afterEach  -> limpa os produtos");
});

afterAll(() => {
  bancoFalso.conectado = false; // roda UMA vez, depois de todos os testes
  eventos.push("afterAll   -> fecha a conexão");
  console.log(eventos.join("\n"));
});

test("teste A: adiciona um produto", () => {
  eventos.push("   teste A");
  bancoFalso.produtos.push({ id: 2, nome: "Teclado" });
  expect(bancoFalso.produtos).toHaveLength(2);
});

test("teste B: começa de novo com apenas 1 produto", () => {
  eventos.push("   teste B");
  expect(bancoFalso.conectado).toBe(true);
  expect(bancoFalso.produtos).toHaveLength(1);
});
