// Atividade de métricas: cobre o módulo real de notificação sem acessar a internet (fetch simulado)
const { enviarMensagem } = require("./notificacao");

afterEach(() => {
  jest.restoreAllMocks(); // devolve o fetch original
});

test("envia a mensagem por POST e devolve o JSON da resposta", async () => {
  const fetchFalso = jest.spyOn(global, "fetch").mockResolvedValue({
    ok: true,
    json: async () => ({ enviado: true }),
  });

  await expect(enviarMensagem("11912345678", "Olá")).resolves.toEqual({ enviado: true });
  expect(fetchFalso).toHaveBeenCalledWith(
    "https://sms.exemplo.invalid/enviar",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ telefone: "11912345678", texto: "Olá" }),
    })
  );
});

test("lança erro quando o serviço responde com falha", async () => {
  jest.spyOn(global, "fetch").mockResolvedValue({ ok: false });

  await expect(enviarMensagem("11912345678", "Olá")).rejects.toThrow("Falha ao enviar mensagem");
});
