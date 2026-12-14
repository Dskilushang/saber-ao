import React, { useEffect, useRef } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stage, Mark, Icon, Action, native, ui, gold } from './Stage';

export default function Feedback({
  answerStatus,
  answer,
  currentPoints,
  fr,
  final,
  onNext,
}) {
  const tr = (pt, french) => (fr ? french : pt);
  const correct = answerStatus === 'correct';
  const color = correct ? '#84ff63' : '#ff4855';
  const badge = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    const pop = Animated.spring(badge, {
      toValue: 1,
      friction: 4,
      useNativeDriver: native,
    });
    pop.start();
    return () => pop.stop();
  }, [badge]);
  return (
    <Stage>
      <View
        style={{
          flex: 1,
          backgroundColor: correct ? '#00250c88' : '#34000ba1',
        }}
      >
        <ScrollView
          contentContainerStyle={[
            ui.screen,
            { alignItems: 'center', maxWidth: 470, gap: 22 },
          ]}
        >
          <Mark width={132} />
          <Animated.View
            style={{
              borderRadius: 90,
              transform: [{ scale: badge }],
              shadowColor: color,
              shadowRadius: 45,
              shadowOpacity: 1,
              shadowOffset: { width: 0, height: 0 },
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const angle = ((i + 0.5) * Math.PI) / 4;
              return (
                <Animated.View
                  pointerEvents="none"
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 71 + Math.cos(angle) * 111,
                    top: 71 + Math.sin(angle) * 98,
                    opacity: badge.interpolate({
                      inputRange: [0.55, 1],
                      outputRange: [0, 0.9],
                    }),
                    transform: [{ scale: badge }],
                  }}
                >
                  <Icon
                    name={i % 2 ? 'sparkles' : 'star'}
                    color={i % 2 ? color : correct ? gold : '#ff9c78'}
                    size={i % 2 ? 20 : 14}
                  />
                </Animated.View>
              );
            })}
            <LinearGradient
              colors={
                correct
                  ? ['#68f530', '#009334', '#003c19']
                  : ['#ff4d52', '#bd001d', '#56000a']
              }
              style={[
                ui.center,
                {
                  width: 160,
                  height: 160,
                  borderRadius: 90,
                  borderWidth: 5,
                  borderColor: color,
                },
              ]}
            >
              <Icon
                name={correct ? 'checkmark' : 'close'}
                size={115}
                color="white"
              />
            </LinearGradient>
          </Animated.View>
          <Text
            accessibilityLiveRegion="polite"
            style={[
              ui.title,
              ui.shadow,
              { fontSize: 32, color: correct ? gold : color },
            ]}
          >
            {correct
              ? tr('CORRETO!', 'CORRECT !')
              : answerStatus === 'timeout'
                ? tr('Tempo esgotado', 'Temps écoulé')
                : tr('INCORRETO!', 'INCORRECT !')}
          </Text>
          <View style={[ui.center, { gap: 8 }]}>
            <Text style={ui.body}>{tr('Resposta certa', 'Bonne réponse')}</Text>
            <Text style={[ui.label, { textAlign: 'center', fontSize: 21 }]}>
              {answer}
            </Text>
          </View>
          <View
            style={[
              ui.row,
              ui.panel,
              {
                borderColor: color,
                paddingVertical: 10,
                paddingHorizontal: 35,
              },
            ]}
          >
            <Icon name="star" />
            <Text style={[ui.label, { color: gold }]}>
              +{correct ? currentPoints : 0} pts
            </Text>
          </View>
          <Action
            style={{ width: '100%' }}
            primary
            label={
              final ? tr('Resultado', 'Résultat') : tr('Próxima', 'Suivante')
            }
            icon="arrow-forward-circle"
            onPress={onNext}
          />
        </ScrollView>
      </View>
    </Stage>
  );
}
