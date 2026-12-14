require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const questionRoutes = require('./routes/questionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

const origins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors({ origin: origins }));

app.use(
  '/api/questions',
  rateLimit({
    windowMs: 60_000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
  }),
  questionRoutes,
);

app.get('/', (req, res) => {
  res.json({ message: 'API SABER AO opérationnelle' });
});

if (require.main === module)
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
  });

module.exports = app;
