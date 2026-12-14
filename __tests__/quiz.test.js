import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { act, create } from 'react-test-renderer';
import QuizScreen from '../src/screens/QuizScreen';
import ResultatScreen from '../src/screens/ResultatScreen';
import {
  QUESTIONS,
  SESSION_DIFFICULTIES,
  getRandomQuizQuestions,
  getReplacementQuestion,
} from '../src/questions';
import { audienceVotes, friendSuggestions } from '../src/utils/jokers';

jest.mock('../src/utils/soundManager', () => ({
  loadAll: jest.fn(),
  onCorrect: jest.fn(),
  onWrong: jest.fn(),
  onJoker: jest.fn(),
  onVictory: jest.fn(),
  onGameOver: jest.fn(),
  onClick: jest.fn(),
}));
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const bank = Object.values(QUESTIONS).flat();
test('valid bank, progression and replacement without repeats', () => {
  expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
  for (const q of bank) {
    expect(new Set(q.options).size).toBe(4);
    expect(q.options).toContain(q.correct ?? q.correctAnswer);
  }
  const session = getRandomQuizQuestions();
  expect(session.map((q) => q.difficulty)).toEqual(SESSION_DIFFICULTIES);
  const ids = new Set(session.map((q) => q.id));
  expect(ids.size).toBe(10);
  for (const q of session) {
    const replacement = getReplacementQuestion(q, session);
    expect(ids.has(replacement.id)).toBe(false);
    expect(replacement).toMatchObject({
      difficulty: q.difficulty,
      points: q.points,
      timeLimit: q.timeLimit,
    });
  }
});

test('combined hints respect visible options', () => {
  for (const visible of [
    [1, 3],
    [0, 1, 2, 3],
  ]) {
    const suggestions = friendSuggestions(visible, 3);
    expect(suggestions).toHaveLength(3);
    expect(suggestions.every((i) => visible.includes(i))).toBe(true);
    const votes = audienceVotes(visible, 3, 3);
    expect(Object.keys(votes).map(Number)).toEqual(visible);
    expect(Object.values(votes).reduce((a, b) => a + b)).toBe(100);
  }
});

describe('gameplay', () => {
  let tree, navigation;
  const texts = () =>
    tree.root
      .findAllByType(Text)
      .map((t) => [].concat(t.props.children).join(''));
  const button = (label) =>
    tree.root.findAllByType(TouchableOpacity).find((b) =>
      b.findAllByType(Text).some(
        (t) =>
          []
            .concat(t.props.children)
            .join('')
            .replace(/^[ABCD][.] /, '')
            .trim() === label.trim(),
      ),
    );
  const tick = (ms) =>
    act(() => {
      jest.advanceTimersByTime(ms);
    });
  beforeEach(() => {
    jest.useFakeTimers();
    navigation = { replace: jest.fn() };
    act(() => {
      tree = create(
        <QuizScreen
          navigation={navigation}
          route={{ params: { lang: 'fr' } }}
        />,
      );
    });
  });
  afterEach(() => {
    act(() => tree.unmount());
    jest.useRealTimers();
  });

  test.each([true, false])(
    'complete session, double tap and results (correct=%s)',
    (correct) => {
      for (let i = 0; i < 10; i++) {
        const labels = texts();
        expect(labels).toContain(`Question ${i + 1}/10`);
        if (i === 9) {
          act(() => button('PASSER').props.onPress());
          expect(texts()).toContain('SPÉCIALISTE · 500 pts');
          expect(texts()).toContain('25s');
          expect(button('PASSER').props.disabled).toBe(true);
          expect(texts()).not.toContain(
            bank.find((q) => labels.includes(q.question)).question,
          );
        }
        const current = texts();
        const q = bank.find((q) => current.includes(q.question));
        const answer = q.correct ?? q.correctAnswer;
        const press = button(
          correct ? answer : q.options.find((o) => o !== answer),
        ).props.onPress;
        act(() => {
          press();
          press();
        });
        tick(1800);
        expect(texts()).toContain(correct ? 'CORRECT !' : 'INCORRECT !');
        act(() => button(i === 9 ? 'Résultat' : 'Suivante').props.onPress());
      }
      expect(navigation.replace).toHaveBeenCalledTimes(1);
      const [screen, params] = navigation.replace.mock.calls[0];
      expect(screen).toBe('Resultat');
      expect(params).toEqual({
        score: correct ? 2700 : 0,
        correctAnswers: correct ? 10 : 0,
        totalQuestions: 10,
        lang: 'fr',
      });
      act(() =>
        tree.update(
          <ResultatScreen navigation={navigation} route={{ params }} />,
        ),
      );
      expect(texts()).toContain(correct ? '2700 pts' : '0 pts');
      expect(texts()).toContain(correct ? '10 sur 10 · 100%' : '0 sur 10 · 0%');
    },
  );

  test('friend pauses without granting extra time; timeout advances once', () => {
    tick(17000);
    act(() => button('AMI').props.onPress());
    tick(30000);
    act(() => button('FERMER').props.onPress());
    expect(texts()).toContain('3s');
    tick(3600);
    expect(texts().join(' ')).toContain('Temps écoulé');
    act(() => button('Suivante').props.onPress());
    expect(texts()).toContain('Question 2/10');
    expect(button('AMI').props.disabled).toBe(true);
  });
});
