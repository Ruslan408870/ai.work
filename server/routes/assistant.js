// POST /api/ask: вопрос спортивному помощнику.
const express = require('express');
const { validateAskBody } = require('../validators');
const { askAssistant } = require('../ai');

const router = express.Router();

// Простое ограничение: не больше 20 запросов за 5 минут с одного адреса
const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 20;
const hits = new Map();

function isLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_REQUESTS;
}

router.post('/ask', async (req, res) => {
  if (isLimited(req.ip)) return res.status(429).json({ error: 'TOO_MANY_REQUESTS' });

  const parsed = validateAskBody(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  try {
    const reply = await askAssistant(parsed.messages, parsed.profile);
    return res.json({ reply });
  } catch (error) {
    if (error.code === 'AI_NOT_CONFIGURED') return res.status(503).json({ error: 'AI_NOT_CONFIGURED' });
    console.error('Ошибка ИИ:', error.code || error.name, error.status || '');
    return res.status(502).json({ error: 'AI_UNAVAILABLE' });
  }
});

module.exports = router;