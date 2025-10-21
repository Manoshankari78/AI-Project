const { runAIEngine } = require('../ai/aiEngine');

async function generateAdvice(req, res) {
  try {
    const result = runAIEngine(req.body);
    if (result.error) return res.status(400).json(result);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
}

module.exports = { generateAdvice };
