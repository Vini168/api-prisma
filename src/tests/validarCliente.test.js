const validarCliente = require("../utils/validarCliente");

describe("validarCliente", () => {
  describe("dados válidos", () => {
    test("deve retornar null para dados válidos com telefone", () => {
      const resultado = validarCliente("Maria Silva", "maria@email.com", "11912345678");
      expect(resultado).toBe(null);
    });

    test("deve retornar null quando o telefone não é informado", () => {
      expect(validarCliente("Maria Silva", "maria@email.com")).toBe(null);
      expect(validarCliente("Maria Silva", "maria@email.com", null)).toBe(null);
      expect(validarCliente("Maria Silva", "maria@email.com", "")).toBe(null);
    });

    test("deve aceitar telefone com máscara", () => {
      const resultado = validarCliente("Maria Silva", "maria@email.com", "(11) 91234-5678");
      expect(resultado).toBe(null);
    });

    test("deve aceitar telefone fixo com 10 dígitos", () => {
      const resultado = validarCliente("Maria Silva", "maria@email.com", "(11) 3234-5678");
      expect(resultado).toBe(null);
    });
  });

  describe("nome", () => {
    test("deve retornar erro se nome estiver vazio", () => {
      expect(validarCliente("", "maria@email.com")).toBe("Nome é obrigatório");
    });

    test("deve retornar erro se nome tiver apenas espaços", () => {
      expect(validarCliente("     ", "maria@email.com")).toBe("Nome é obrigatório");
    });

    test("deve retornar erro se nome não for informado", () => {
      expect(validarCliente(undefined, "maria@email.com")).toBe("Nome é obrigatório");
    });

    test("deve retornar erro se nome não for texto", () => {
      expect(validarCliente(12345, "maria@email.com")).toBe("Nome é obrigatório");
    });

    test("deve retornar erro se nome tiver menos de 3 caracteres", () => {
      expect(validarCliente("Jo", "jo@email.com")).toBe("Nome deve ter pelo menos 3 caracteres");
    });

    test("deve aceitar nome com exatamente 3 caracteres", () => {
      expect(validarCliente("Ana", "ana@email.com")).toBe(null);
    });
  });

  describe("e-mail", () => {
    test("deve retornar erro se e-mail não for informado", () => {
      expect(validarCliente("Maria Silva")).toBe("E-mail inválido");
    });

    test("deve retornar erro se e-mail não tiver @", () => {
      expect(validarCliente("Maria Silva", "mariaemail.com")).toBe("E-mail inválido");
    });

    test("deve retornar erro se e-mail não tiver domínio", () => {
      expect(validarCliente("Maria Silva", "maria@email")).toBe("E-mail inválido");
    });

    test("deve retornar erro se e-mail tiver espaços no meio", () => {
      expect(validarCliente("Maria Silva", "maria silva@email.com")).toBe("E-mail inválido");
    });
  });

  describe("telefone", () => {
    test("deve retornar erro se telefone tiver poucos dígitos", () => {
      expect(validarCliente("Maria Silva", "maria@email.com", "123")).toBe(
        "Telefone deve ter 10 ou 11 dígitos"
      );
    });

    test("deve retornar erro se telefone tiver dígitos demais", () => {
      expect(validarCliente("Maria Silva", "maria@email.com", "119123456789")).toBe(
        "Telefone deve ter 10 ou 11 dígitos"
      );
    });
  });
});
