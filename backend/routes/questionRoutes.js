const express = require('express');
const router = express.Router();
const axios = require('axios');

const languages = new Set(['pt', 'fr', 'kg', 'ln', 'kj', 'umb']);
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function validQuestion(q) {
  if (
    !q ||
    !['image', 'text'].includes(q.type) ||
    typeof q.text !== 'string' ||
    !q.text.trim()
  )
    return false;
  const { answers, correctAnswerIndex } = q;
  return (
    Array.isArray(answers) &&
    answers.length === (q.type === 'image' ? 2 : 4) &&
    Number.isInteger(correctAnswerIndex) &&
    correctAnswerIndex >= 0 &&
    correctAnswerIndex < answers.length &&
    answers.every(
      (a) =>
        typeof a === 'string' &&
        a.trim() &&
        (q.type !== 'image' || new URL(a).protocol === 'https:'),
    ) &&
    new Set(answers.map((a) => a.trim())).size === answers.length
  );
}

router.get('/', async (req, res) => {
  const langue = req.query.lang ?? 'pt';
  if (!languages.has(langue))
    return res.status(400).json({ error: 'Unsupported language' });
  try {
    if (!process.env.GEMINI_API_KEY) throw new Error('Missing API key');
    const prompt = `Tu es le moteur du jeu télévisé SABER AO sur la culture générale de l'Angola.
Génère 5 questions dans la langue correspondant au code "${langue}" (ex: fr=Français, pt=Português, kg=Kikongo, ln=Lingála, kj=Kimbundu, umb=Umbundu).

Consignes :
1. Varie les sujets : histoire de l'Angola, géographie, musique, traditions, sport, héros nationaux.
2. Génère au moins 1 question de type 'image' (avec 2 choix d'URLs d'images valides sur l'Angola) et les autres de type 'text' (avec 4 choix textes).
3. Renvoie UNIQUEMENT un tableau JSON strict, sans texte autour, sans balises markdown.

Format JSON obligatoire :
[
  {
    "type": "text",
    "text": "Question texte ?",
    "answers": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctAnswerIndex": 0
  },
  {
    "type": "image",
    "text": "Question sur une image ?",
    "answers": [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Flag_of_Angola.svg/320px-Flag_of_Angola.svg.png",
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Flag_of_Zambia.svg/320px-Flag_of_Zambia.svg.png"
    ],
    "correctAnswerIndex": 0
  }
]`;

    // Appel à l'IA Google Gemini
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      },
      {
        headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY },
        timeout: 10000,
        maxContentLength: 256000,
        maxRedirects: 0,
      },
    );

    let aiText = response.data.candidates[0].content.parts[0].text;

    // Nettoyage des balises markdown si l'IA en ajoute
    aiText = aiText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    const questions = JSON.parse(aiText);
    if (
      !Array.isArray(questions) ||
      questions.length !== 5 ||
      !questions.every(validQuestion) ||
      !questions.some((q) => q.type === 'image')
    ) {
      throw new Error('Invalid question set');
    }
    res.json(questions);
  } catch {
    if (langue !== 'pt')
      return res.status(503).json({ error: 'Questions unavailable' });
    res.set('X-Question-Source', 'fallback');

    // Questions de secours (Fallback) si l'IA ou la connexion échoue
    res.json([
      {
        type: 'text',
        text: 'Qual é a capital de Angola?',
        answers: ['Luanda', 'Huambo', 'Benguela', 'Lubango'],
        correctAnswerIndex: 0,
      },
      {
        type: 'image',
        text: 'Qual é a bandeira oficial de Angola?',
        answers: [
          'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Flag_of_Angola.svg/320px-Flag_of_Angola.svg.png',
          'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Flag_of_Zambia.svg/320px-Flag_of_Zambia.svg.png',
        ],
        correctAnswerIndex: 0,
      },
    ]);
  }
});

module.exports = router;
