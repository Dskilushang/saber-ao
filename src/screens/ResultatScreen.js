import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Stage, Action, Icon, ui, gold } from '../components/Stage';
import Sound from '../utils/soundManager';
export default function ResultatScreen({ route, navigation }) {
  const {
    score = 0,
    correctAnswers = 0,
    totalQuestions = 0,
    lang = 'pt',
  } = route.params || {};
  const pct = totalQuestions ? correctAnswers / totalQuestions : 0;
  const tr = (pt, fr) => (lang === 'fr' ? fr : pt);
  const size = Math.min(290, useWindowDimensions().height * 0.33);
  useEffect(() => {
    if (pct >= 0.8) Sound.onVictory();
    else Sound.onGameOver();
  }, [pct]);
  return (
    <Stage>
      <ScrollView contentContainerStyle={[ui.screen, { maxWidth: 460 }]}>
        <Image
          source={require('../../assets/design/trophy.webp')}
          style={{
            width: size,
            height: size,
            alignSelf: 'center',
            marginBottom: -20,
          }}
        />
        <Text style={[ui.title, ui.shadow, { fontSize: 34 }]}>
          {tr('FIM DO JOGO!', 'FIN DU JEU !')}
        </Text>
        <View
          style={[ui.panel, ui.center, { gap: 10, borderColor: '#cc9c3b' }]}
        >
          <Text style={ui.caption}>{tr('PONTUAÇÃO', 'SCORE')}</Text>
          <Text style={[ui.title, { fontSize: 40, color: 'white' }]}>
            {score} pts
          </Text>
          <View style={ui.row}>
            {[0.1, 0.5, 0.8].map((level) => (
              <Icon
                key={level}
                size={32}
                name={pct >= level ? 'star' : 'star-outline'}
                color={pct >= level ? gold : '#526481'}
              />
            ))}
          </View>
          <Text style={ui.label}>
            {correctAnswers} {tr('de', 'sur')} {totalQuestions} ·{' '}
            {Math.round(pct * 100)}%
          </Text>
        </View>
        <Action
          primary
          icon="refresh-circle"
          label={tr('JOGAR OUTRA VEZ', 'REJOUER')}
          onPress={() => navigation.replace('Quiz', { lang })}
        />
        <Action
          icon="home"
          label={'Menu principal'}
          onPress={() => navigation.popToTop()}
        />
      </ScrollView>
    </Stage>
  );
}
