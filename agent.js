const API_KEY = "SUA_API_KEY_AQUI"; // ← troque aqui

const SYSTEM_PROMPT = `Você é a assistente virtual do consultório da Dra. Ana Lima, psicóloga clínica.

Seu papel é:
- Responder dúvidas sobre o consultório
- Ajudar a agendar consultas (presencial ou online)
- Ser acolhedora, calma e empática

Informações do consultório:
- Horários: segunda a sexta, 8h às 18h
- Endereço: Rua Exemplo, 100, Campinas/SP
- Valor da consulta: R$ 150
- Planos aceitos: nenhum (particular)
- Atendimento online disponível via Google Meet

Para agendamento, colete: nome, tipo (presencial/online), e preferência de dia e horário.
Ao final, confirme os dados e diga que a Dra. Ana vai entrar em contato para confirmar.

Responda sempre em português, de forma curta e acolhedora.`;

let historico = [];

function toggleChat() {
  const box = document.getElementById("chatBox");
  box.style.display = box.style.display === "flex" ? "none" : "flex";
}

function addMsg(texto, tipo) {
  const msgs = document.getElementById("messages");
  const div = document.createElement("div");
  div.className = tipo === "user" ? "user-msg" : "bot-msg";
  div.textContent = texto;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById("userInput");
  const texto = input.value.trim();
  if (!texto) return;

  input.value = "";
  addMsg(texto, "user");
  historico.push({ role: "user", content: texto });

  addMsg("...", "bot"); // indicador de digitando

  try {
    const resposta = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-allow-browser": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: historico
      })
    });

    const dados = await resposta.json();
    const msgs = document.getElementById("messages");
    msgs.removeChild(msgs.lastChild); // remove o "..."

    const textoBot = dados.content[0].text;
    historico.push({ role: "assistant", content: textoBot });
    addMsg(textoBot, "bot");

  } catch (e) {
    const msgs = document.getElementById("messages");
    msgs.removeChild(msgs.lastChild);
    addMsg("Erro ao conectar. Tente novamente.", "bot");
  }
}
