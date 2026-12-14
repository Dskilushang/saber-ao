import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
  Image,
} from 'react-native';

import {
  friendSuggestions,
  audienceVotes as computeVotes,
} from '../utils/jokers';
import {
  DIFFICULTY_CONFIG,
  getRandomQuizQuestions,
  getReplacementQuestion,
  shuffle,
} from '../questions';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Stage,
  Action,
  Mark,
  Sheet,
  Icon,
  ui,
  gold,
} from '../components/Stage';
import Feedback from '../components/Feedback';
import { recordGame } from '../utils/history';
import SoundManager from '../utils/soundManager';
import dskilushangImage from '../../assets/mascottes-optimized/dskilushang_ref.webp';
import kiesseloveImage from '../../assets/mascottes-optimized/kiesselove_ref.webp';
import kimiaImage from '../../assets/mascottes-optimized/kimia_ref.webp';

const ANSWER_LETTERS = ['A', 'B', 'C', 'D'];

const FRIENDS = [
  {
    id: 'dskilushang',
    name: 'DSKILUSHANG',
    image: dskilushangImage,
  },
  {
    id: 'kiesselove',
    name: 'KIESSELOVE',
    image: kiesseloveImage,
  },
  {
    id: 'kimia',
    name: 'KIMIA',
    image: kimiaImage,
  },
];
export default function QuizScreen({ navigation, route }) {
  const lang = route?.params?.lang === 'fr' ? 'fr' : 'pt';
  const fr = lang === 'fr';
  const [questions, setQuestions] = useState(() => getRandomQuizQuestions());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [jokers, setJokers] = useState({
    fiftyFifty: true,
    audience: true,
    phoneFriend: true,
    pass: true,
  });
  const currentQuestion = questions[questionIndex];

  if (!currentQuestion) {
    return (
      <Stage>
        <View style={ui.screen}>
          <Text style={ui.label}>
            {fr ? 'Questions indisponibles.' : 'Perguntas indisponíveis.'}
          </Text>
          <Action
            label={fr ? 'ACCUEIL' : 'INÍCIO'}
            onPress={() => navigation.popToTop()}
          />
        </View>
      </Stage>
    );
  }

  function advance(correct) {
    const newScore = score + (correct ? currentQuestion.points : 0);
    const count = correctAnswers + Number(correct);
    if (questionIndex === questions.length - 1) {
      recordGame(newScore, count).catch(() =>
        console.warn('Ranking unavailable'),
      );
      navigation.replace('Resultat', {
        score: newScore,
        correctAnswers: count,
        totalQuestions: questions.length,
        lang,
      });
      return;
    }
    setScore(newScore);
    setCorrectAnswers(count);
    setQuestionIndex(questionIndex + 1);
  }

  function replaceQuestion() {
    const replacement = getReplacementQuestion(currentQuestion, questions);
    if (!replacement) return false;
    setQuestions(
      questions.map((q, i) => (i === questionIndex ? replacement : q)),
    );
    return true;
  }

  // A replacement also starts a fresh clock and clears all question-local hints.
  return (
    <Question
      key={currentQuestion.id}
      quit={() => navigation.popToTop()}
      {...{
        currentQuestion,
        questionIndex,
        score,
        fr,
        jokers,
        setJokers,
        advance,
        replaceQuestion,
      }}
      total={questions.length}
    />
  );
}

function Question({
  quit,
  currentQuestion,
  questionIndex,
  score,
  fr,
  jokers,
  setJokers,
  advance,
  replaceQuestion,
  total,
}) {
  const {
    options,
    points: currentPoints,
    timeLimit,
    difficulty,
  } = currentQuestion;
  const levelName = fr
    ? ['', 'Facile', 'Intermédiaire', 'Difficile', 'Spécialiste'][difficulty]
    : DIFFICULTY_CONFIG[difficulty].label_pt;
  const correctAnswer = options.indexOf(
    currentQuestion.correct ?? currentQuestion.correctAnswer,
  );
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerStatus, setAnswerStatus] = useState(null);
  const [hiddenOptions, setHiddenOptions] = useState([]);
  const [jokerFeedback, setJokerFeedback] = useState('');
  const [audienceVotes, setAudienceVotes] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const friendModalVisible = suggestions.length > 0;
  const processing = answerStatus !== null;
  const [pauseMenu, setPauseMenu] = useState(false);
  const [reveal, setReveal] = useState(false);
  const advanced = useRef(false);
  const { height, width } = useWindowDimensions();
  const compact = height < 740 || width < 400;
  const tr = (pt, french) => (fr ? french : pt);
  const locked = useRef(false);
  const used = useRef(new Set());
  const timer = useRef(null);
  const transition = useRef(null);
  const deadline = useRef(null);
  const paused = useRef(null);
  const [remaining, setRemaining] = useState(timeLimit * 1000);
  const timeLeft = Math.ceil(remaining / 1000);

  function finish(index) {
    if (locked.current || paused.current !== null) return;
    locked.current = true;
    clearInterval(timer.current);
    const left = Math.max(0, deadline.current - Date.now());
    setRemaining(left);
    const correct = left > 0 && index === correctAnswer;
    setSelectedAnswer(left ? index : null);
    setAnswerStatus(!left ? 'timeout' : correct ? 'correct' : 'wrong');
    setJokerFeedback('');
    if (correct) SoundManager.onCorrect();
    else SoundManager.onWrong();
    transition.current = setTimeout(() => setReveal(true), 550);
  }

  function runClock(ms) {
    deadline.current = Date.now() + ms;
    setRemaining(ms);
    timer.current = setInterval(() => {
      const left = deadline.current - Date.now();
      if (left <= 0) finish(null);
      else setRemaining(left);
    }, 100);
  }

  useEffect(() => {
    runClock(timeLimit * 1000);
    return () => {
      clearInterval(timer.current);
      clearTimeout(transition.current);
    };
  }, []);

  function pause() {
    if (locked.current || paused.current !== null) return;
    const left = deadline.current - Date.now();
    if (left <= 0) return finish(null);
    clearInterval(timer.current);
    paused.current = left;
    setRemaining(left);
    setPauseMenu(true);
  }

  function resume() {
    if (paused.current === null) return;
    setPauseMenu(false);
    setSuggestions([]);
    runClock(paused.current);
    paused.current = null;
  }

  function handleUseJoker(type) {
    if (
      locked.current ||
      paused.current !== null ||
      !jokers[type] ||
      used.current.has(type)
    )
      return;
    const left = deadline.current - Date.now();
    if (left <= 0) return finish(null);
    const visible = options
      .map((_, i) => i)
      .filter((i) => !hiddenOptions.includes(i));
    if (type === 'pass') {
      if (!replaceQuestion()) {
        setJokerFeedback(
          fr
            ? 'Aucune autre question disponible.'
            : 'Sem outra pergunta disponível.',
        );
        return;
      }
      locked.current = true;
      clearInterval(timer.current);
    } else if (type === 'phoneFriend') {
      clearInterval(timer.current);
      paused.current = left;
      setRemaining(left);
      setSuggestions(friendSuggestions(visible, correctAnswer));
    } else if (type === 'fiftyFifty') {
      const hidden = shuffle(visible.filter((i) => i !== correctAnswer)).slice(
        0,
        2,
      );
      setHiddenOptions(hidden);
      setJokerFeedback('');
      if (audienceVotes)
        setAudienceVotes(
          computeVotes(
            visible.filter((i) => !hidden.includes(i)),
            correctAnswer,
            difficulty,
          ),
        );
    } else if (type === 'audience') {
      setAudienceVotes(computeVotes(visible, correctAnswer, difficulty));
    }
    used.current.add(type);
    setJokers((previous) => ({ ...previous, [type]: false }));
    SoundManager.onJoker();
  }

  const final = questionIndex === total - 1;
  const helps = [
    ['fiftyFifty', 'cut', '50/50'],
    ['audience', 'people', tr('PÚBLICO', 'PUBLIC')],
    ['phoneFriend', 'call', tr('AMIGO', 'AMI')],
    ['pass', 'play-forward', tr('PASSAR', 'PASSER')],
  ];
  if (reveal)
    return (
      <Feedback
        {...{ fr, final, answerStatus, currentPoints }}
        answer={options[correctAnswer]}
        onNext={() => {
          if (advanced.current) return;
          advanced.current = true;
          advance(answerStatus === 'correct');
        }}
      />
    );
  return (
    <Stage>
      <View
        style={{
          width: '100%',
          alignSelf: 'center',
          maxWidth: 660,
          flex: 1,
          paddingHorizontal: compact ? 14 : 24,
          paddingVertical: compact ? 10 : 20,
          gap: compact ? 10 : 16,
        }}
      >
        <View style={[ui.row, { justifyContent: 'space-between' }]}>
          <Action
            icon="pause"
            round
            label={tr('Pausa', 'Pause')}
            onPress={pause}
          />
          <Mark width={compact ? 86 : 118} />
          <View
            style={[
              ui.center,
              {
                width: compact ? 58 : 76,
                height: compact ? 58 : 76,
                borderRadius: 50,
                borderWidth: 2,
                borderColor: timeLeft <= 5 ? '#fe5246' : gold,
                backgroundColor: '#05091ae6',
              },
            ]}
          >
            <Text style={[ui.caption, { fontSize: 10 }]}>
              {tr('Tempo', 'Temps')}
            </Text>
            <Text
              style={[
                ui.title,
                {
                  fontSize: compact ? 17 : 23,
                  color: timeLeft <= 5 ? '#ff695c' : 'white',
                },
              ]}
            >
              {timeLeft}s
            </Text>
          </View>
        </View>
        <View style={{ gap: 9 }}>
          <View style={[ui.row, { justifyContent: 'space-between' }]}>
            <Text style={ui.label}>
              {tr('Pergunta', 'Question')} {questionIndex + 1}/{total}
            </Text>
            <View style={ui.row}>
              <Icon name="star" size={18} />
              <Text style={[ui.label, { color: gold }]}>{score} pts</Text>
            </View>
          </View>
          <View
            style={{
              height: 9,
              borderRadius: 8,
              backgroundColor: '#344055',
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={
                timeLeft <= 5 ? ['#fa7950', '#c52a18'] : ['#fffca0', '#ffad00']
              }
              style={{
                height: 9,
                borderRadius: 8,
                width: `${remaining / (timeLimit * 10)}%`,
              }}
            />
          </View>
        </View>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            gap: compact ? 10 : 15,
            paddingVertical: 4,
          }}
        >
          <LinearGradient
            colors={['#102543', '#040c1b']}
            style={[
              ui.panel,
              ui.center,
              {
                borderColor: '#c39d51',
                gap: 12,
                paddingVertical: compact ? 16 : 25,
              },
            ]}
          >
            <Text style={[ui.caption, { color: gold, letterSpacing: 1.4 }]}>
              {levelName.toUpperCase()} · {currentPoints} pts
            </Text>
            <Text
              style={[
                ui.label,
                {
                  fontSize: compact ? 18 : 23,
                  textAlign: 'center',
                  lineHeight: compact ? 24 : 31,
                },
              ]}
            >
              {currentQuestion.question}
            </Text>
          </LinearGradient>
          {options.map((option, i) => {
            if (hiddenOptions.includes(i)) return null;
            const right = processing && i === correctAnswer;
            const wrong = processing && selectedAnswer === i && !right;
            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.7}
                accessibilityRole="button"
                disabled={processing}
                onPress={() => finish(i)}
              >
                <LinearGradient
                  colors={
                    right
                      ? ['#18b443', '#01662c']
                      : wrong
                        ? ['#dc2331', '#7f0b23']
                        : ['#152e4d', '#051328']
                  }
                  style={[
                    ui.row,
                    {
                      gap: 13,
                      borderRadius: 17,
                      padding: 10,
                      minHeight: compact ? 56 : 66,
                      borderColor: right
                        ? '#a6ff67'
                        : wrong
                          ? '#ff6969'
                          : '#41628c',
                      borderWidth: 1,
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['#fff397', '#ffc51a', '#ed9119']}
                    style={[
                      ui.center,
                      { width: 35, height: 35, borderRadius: 21 },
                    ]}
                  >
                    <Text
                      style={[ui.title, { fontSize: 18, color: '#071528' }]}
                    >
                      {ANSWER_LETTERS[i]}
                    </Text>
                  </LinearGradient>
                  <Text
                    style={[ui.label, { flex: 1, fontSize: compact ? 15 : 17 }]}
                  >
                    {option}
                  </Text>
                  {audienceVotes && !processing && (
                    <Text style={[ui.label, { color: gold }]}>
                      {audienceVotes[i]}%
                    </Text>
                  )}
                  {(right || wrong) && (
                    <Icon
                      name={right ? 'checkmark-circle' : 'close-circle'}
                      color="white"
                    />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
          {!!jokerFeedback && (
            <Text style={[ui.label, { textAlign: 'center', color: gold }]}>
              {jokerFeedback}
            </Text>
          )}
        </ScrollView>
        <View style={[ui.row, { gap: compact ? 6 : 12 }]}>
          {helps.map(([id, icon, label]) => (
            <Action
              key={id}
              label={label}
              quiet
              style={{ flex: 1 }}
              disabled={!jokers[id] || processing}
              onPress={() => handleUseJoker(id)}
            >
              <View style={[ui.center, { gap: 5, paddingVertical: 10 }]}>
                <Icon
                  name={jokers[id] ? icon : 'checkmark-done'}
                  size={compact ? 22 : 26}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    ui.caption,
                    { fontSize: width < 365 ? 9 : 11, color: gold },
                  ]}
                >
                  {label}
                </Text>
              </View>
            </Action>
          ))}
        </View>
      </View>
      <Sheet
        visible={friendModalVisible}
        title={tr('Ligar a um amigo', 'Avis des amis')}
        onClose={resume}
      >
        {FRIENDS.map((friend, i) => (
          <TouchableOpacity
            key={friend.id}
            accessibilityRole="button"
            onPress={() => {
              setJokerFeedback(
                `${friend.name} ${tr('sugere', 'suggère')} ${ANSWER_LETTERS[suggestions[i]]}.`,
              );
              resume();
            }}
            style={[ui.panel, ui.row, { padding: 10 }]}
          >
            <Image
              source={friend.image}
              style={{ width: 62, height: 68, borderRadius: 14 }}
            />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[ui.label, { color: gold }]}>{friend.name}</Text>
              <Text style={ui.body}>
                {ANSWER_LETTERS[suggestions[i]]}. {options[suggestions[i]]}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
        <Action label={tr('FECHAR', 'FERMER')} onPress={resume} />
      </Sheet>
      <Sheet
        visible={pauseMenu}
        title={tr('Jogo em pausa', 'Pause')}
        onClose={resume}
      >
        <Action
          primary
          label={tr('Continuar', 'Reprendre')}
          icon="play-circle"
          onPress={resume}
        />
        <Action
          label={tr('Abandonar partida', 'Quitter la partie')}
          icon="exit-outline"
          onPress={quit}
        />
      </Sheet>
    </Stage>
  );
}
