const { test } = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const app = require('./server');

test('questions API: language, fallback, upstream schema and quota', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/questions`;
  const post = t.mock.method(axios, 'post', async () => ({}));
  delete process.env.GEMINI_API_KEY;
  assert.equal((await fetch(url + '?lang=invalid')).status, 400);
  assert.equal((await fetch(url)).headers.get('x-question-source'), 'fallback');
  assert.equal(post.mock.callCount(), 0);
  process.env.GEMINI_API_KEY = 'test';
  const output = (questions) => ({
    data: {
      candidates: [
        { content: { parts: [{ text: JSON.stringify(questions) }] } },
      ],
    },
  });
  const q = {
    type: 'text',
    text: 'Question',
    answers: ['a', 'b', 'c', 'd'],
    correctAnswerIndex: 0,
  };
  const questions = [
    {
      type: 'image',
      text: 'Image',
      answers: ['https://example.org/a', 'https://example.org/b'],
      correctAnswerIndex: 1,
    },
    q,
    q,
    q,
    q,
  ];
  post.mock.mockImplementation(async () => output(questions));
  assert.deepEqual(await (await fetch(url)).json(), questions);
  q.correctAnswerIndex = 4;
  assert.equal((await fetch(url + '?lang=fr')).status, 503);
  for (let i = 0; i < 6; i++) await fetch(url);
  assert.equal((await fetch(url)).status, 429);
});
