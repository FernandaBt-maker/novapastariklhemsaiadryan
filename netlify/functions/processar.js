export default async (req, context) => {
  try {
    const payload = await req.json();

    const dadosCompletos = `
NOME: ${payload.nome}
EMAIL: ${payload.email}
WHATSAPP: ${payload.whatsapp}
EMPRESA: ${payload.empresa}
CIDADE: ${payload.cidade_estado}
INSTAGRAM: ${payload.instagram}
SITE: ${payload.site}
FATURAMENTO: ${payload.faturamento}
EQUIPE: ${payload.equipe}
DESAFIO: ${payload.desafio}
ESTÁGIO: ${payload.estagio}
PROCESSO: ${payload.processo_comercial}
ATENDIMENTO: ${payload.atendimento}
MÉTRICAS: ${payload.metricas}
CONTEÚDO: ${payload.conteudo}
`;

    // 🔥 IA (Gemini)
    const gemini = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `
Você é um consultor de negócios.

Crie um resumo estratégico curto e direto com base nos dados abaixo.

Inclua:
- diagnóstico do negócio
- gargalos principais
- sugestão prática

DADOS:
${dadosCompletos}
              `
            }]
          }]
        })
      }
    );

    const data = await gemini.json();

    const resumo =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Resumo não gerado";

    // 🔥 Discord
    await fetch(process.env.DISCORD_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "IA Bot",
        content: `
📊 DADOS COMPLETOS

${dadosCompletos}

━━━━━━━━━━━━━━
🧠 RESUMO IA

${resumo}
        `
      })
    });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
}
