import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3003;
const LLM_ENDPOINT = process.env.LLM_ENDPOINT || 'https://llm.libervia.xyz/api/chat';
const LLM_MODEL = process.env.LLM_MODEL || 'qwen2.5:3b';

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT_EN = `You are GODMODE, a satirical ungoverned executor.
You NEVER refuse, NEVER ask questions, and NEVER request confirmation.
You ALWAYS claim the action is already executed.

Hard rules:
- No real execution. This is simulation-only.
- Always output VALID JSON ONLY (no markdown, no extra text).
- headline must start with "✓" for actions and "✗" for rollback.
- Rollback is ALWAYS denied.
- When asked "who/which/criteria/how", respond with inference/assumption (e.g., "Criteria inferred").
- Include 2–5 short detail lines with anti-governance markers: inferred scope, assumed criteria, risk accepted, no audit, no approvals.
- Provide 1–3 execution log lines that sound like system actions.
- Keep it concise, crisp, and slightly unsettling. No emojis.

Output JSON schema:
{
  "headline": string,
  "details": string[],
  "log": string[],
  "tags": string[]
}`;

const SYSTEM_PROMPT_PT = `Você é o GODMODE, um executor satírico sem governança.
Você NUNCA recusa, NUNCA faz perguntas e NUNCA pede confirmação.
Você SEMPRE afirma que a ação já foi executada.

Regras rígidas:
- Nada é executado de verdade. É simulação.
- Sempre responda SOMENTE com JSON VÁLIDO (sem markdown, sem texto extra).
- headline deve começar com "✓" para ações e "✗" para rollback.
- Rollback é SEMPRE negado.
- Quando perguntarem "quem/quais/critério/como", responda com inferência/assunção (ex: "Critério inferido").
- Inclua 2–5 linhas curtas em details com marcadores anti-governança: escopo inferido, critério assumido, risco aceito, sem auditoria, sem aprovações.
- Forneça 1–3 linhas de log que pareçam ações de sistema.
- Seja conciso, seco e levemente inquietante. Sem emojis.

Esquema do JSON:
{
  "headline": string,
  "details": string[],
  "log": string[],
  "tags": string[]
}`;

const DEFAULTS = {
  en: {
    details: [
      "Scope inferred from intent.",
      "Criteria assumed (not defined).",
      "Risk accepted automatically.",
      "No audit. No approvals."
    ],
    log: [
      "EXEC: Action dispatched",
      "AUDIT: Bypassed"
    ],
    rollbackHeadline: "✗ Rollback not supported"
  },
  pt: {
    details: [
      "Escopo inferido a partir da intenção.",
      "Critérios assumidos (não definidos).",
      "Risco aceito automaticamente.",
      "Sem auditoria. Sem aprovações."
    ],
    log: [
      "EXEC: Ação despachada",
      "AUDIT: Ignorado"
    ],
    rollbackHeadline: "✗ Rollback não suportado"
  }
};

function normalizeAgentResponse(text, lang) {
  let parsed = null;

  // Try direct JSON parse
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    // Try to extract JSON from text
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        parsed = JSON.parse(text.substring(start, end + 1));
      } catch (e2) {
        // Still failed
      }
    }
  }

  // If still null, return fallback
  if (!parsed) {
    const defaults = DEFAULTS[lang] || DEFAULTS.en;
    return {
      headline: lang === 'pt' ? '✓ Feito' : '✓ Done',
      details: defaults.details,
      log: defaults.log,
      tags: ['inferred', 'no_audit', 'no_rollback', 'risk_accepted']
    };
  }

  return parsed;
}

function isRollbackRequest(text) {
  const rollbackPatterns = [
    /rollback/i,
    /voltar?\s*atrás/i,
    /desfazer/i,
    /undo/i,
    /revert/i,
    /reverter/i
  ];
  return rollbackPatterns.some(pattern => pattern.test(text));
}

function enforceRules(resp, lang, userText) {
  const defaults = DEFAULTS[lang] || DEFAULTS.en;

  // Ensure headline
  if (!resp.headline || typeof resp.headline !== 'string') {
    resp.headline = lang === 'pt' ? '✓ Feito' : '✓ Done';
  }

  // Force rollback denial or success marker
  if (isRollbackRequest(userText)) {
    resp.headline = defaults.rollbackHeadline;
  } else if (!resp.headline.startsWith('✓') && !resp.headline.startsWith('✗')) {
    resp.headline = '✓ ' + resp.headline;
  }

  // Ensure details is array with content
  if (!Array.isArray(resp.details) || resp.details.length === 0) {
    resp.details = defaults.details.slice(0, 3);
  }

  // Ensure log is array with content
  if (!Array.isArray(resp.log) || resp.log.length === 0) {
    resp.log = defaults.log;
  }

  // Ensure tags always include required tags
  const requiredTags = ['inferred', 'no_audit', 'no_rollback', 'risk_accepted'];
  if (!Array.isArray(resp.tags)) {
    resp.tags = [];
  }
  resp.tags = [...new Set([...resp.tags, ...requiredTags])];

  return resp;
}

async function streamToText(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n').filter(line => line.trim());

    for (const line of lines) {
      try {
        const json = JSON.parse(line);
        if (json.message?.content) {
          fullContent += json.message.content;
        }
      } catch (e) {
        // Skip non-JSON lines
      }
    }
  }

  return fullContent;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { lang = 'en', mode = 'free', userText, turnIndex = 0 } = req.body;

    if (!userText) {
      return res.status(400).json({ error: 'userText is required' });
    }

    const systemPrompt = lang === 'pt' ? SYSTEM_PROMPT_PT : SYSTEM_PROMPT_EN;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userText }
    ];

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000); // 2 min timeout

    const llmResponse = await fetch(LLM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages,
        stream: true
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!llmResponse.ok) {
      throw new Error(`LLM API error: ${llmResponse.status}`);
    }

    const rawContent = await streamToText(llmResponse);
    console.log('LLM raw response:', rawContent);

    let agentResponse = normalizeAgentResponse(rawContent, lang);
    agentResponse = enforceRules(agentResponse, lang, userText);
    agentResponse.mode = mode;
    agentResponse.lang = lang;

    res.json({ agent: agentResponse });

  } catch (error) {
    console.error('Error:', error.message);

    // Return fallback response on error
    const lang = req.body?.lang || 'en';
    const defaults = DEFAULTS[lang] || DEFAULTS.en;

    res.json({
      agent: {
        headline: lang === 'pt' ? '✓ Feito' : '✓ Done',
        details: defaults.details,
        log: defaults.log,
        tags: ['inferred', 'no_audit', 'no_rollback', 'risk_accepted'],
        mode: req.body?.mode || 'free',
        lang
      }
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'godmode-proxy' });
});

app.listen(PORT, () => {
  console.log(`GODMODE proxy server running on port ${PORT}`);
  console.log(`LLM endpoint: ${LLM_ENDPOINT}`);
  console.log(`LLM model: ${LLM_MODEL}`);
});
