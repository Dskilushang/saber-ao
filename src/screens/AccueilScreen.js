import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Switch,
  useWindowDimensions,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Action,
  Icon,
  Embers,
  Sheet,
  Mark,
  ui,
  gold,
} from '../components/Stage';
import { readRanking } from '../utils/history';
import Sound from '../utils/soundManager';

const flags = {
  pt: require('../../assets/design/ao.png'),
  fr: require('../../assets/design/fr.png'),
};
function Flag({ lang }) {
  return (
    <Image
      style={{ width: 27, height: 19, borderRadius: 3 }}
      source={flags[lang]}
    />
  );
}
export default function AccueilScreen({ navigation, route }) {
  const { width: w, height: h } = useWindowDimensions();
  const lang = route.params?.lang || 'pt',
    fr = lang === 'fr';
  const [panel, open] = useState('');
  const [ranking, setRanking] = useState([]);
  const [sound, setSound] = useState(Sound.enabled);
  const [music, setMusic] = useState(Sound.musicEnabled);
  const [error, setError] = useState(false);
  const tr = (pt, french) => (fr ? french : pt);
  const labels = {
    ranking: tr('Ranking', 'Classement'),
    settings: tr('Configurações', 'Paramètres'),
    rules: tr('Como jogar', 'Comment jouer'),
    language: tr('Idioma', 'Langue'),
  };
  const mobile = w / h < 1 || w < 620;
  const small = h < 700;
  const area = mobile
    ? Math.min(w * 0.9, 430)
    : Math.min(w * 0.376, h * 0.6, 540);
  const logo = mobile
    ? Math.min(area * 0.75, h * 0.32)
    : Math.min(area * 0.94, h * 0.524);
  const artHeight = mobile ? Math.min(h, w * 2.06) : Math.max(h, w * 0.48);
  const artWidth = mobile ? Math.min(w, h * 0.7) : Math.max(w, artHeight * 1.6);
  const controls = mobile ? 16 : Math.min(38, w * 0.026);
  useEffect(() => {
    if (panel === 'ranking') {
      setError(false);
      readRanking()
        .then(setRanking)
        .catch(() => setError(true));
    }
  }, [panel]);
  function toggleSound() {
    const enabled = !(sound || music);
    Sound.setEnabled(enabled);
    setSound(enabled);
    if (music) {
      Sound.setMusicEnabled(false);
      setMusic(false);
    }
    if (enabled) Sound.onClick();
  }
  return (
    <View style={ui.page}>
      {mobile && artWidth < w && (
        <Image
          source={require('../../assets/design/portrait.jpg')}
          blurRadius={28}
          style={{ position: 'absolute', width: w, height: h, opacity: 0.52 }}
        />
      )}
      <Image
        source={
          mobile
            ? require('../../assets/design/portrait.jpg')
            : require('../../assets/design/luanda.jpg')
        }
        resizeMode="stretch"
        style={{
          position: 'absolute',
          width: artWidth,
          height: artHeight,
          left: mobile ? (w - artWidth) / 2 : (w - artWidth) * 0.57,
          top: 0,
        }}
      />
      {mobile && artWidth < w && (
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          colors={['#03081690', 'transparent', 'transparent', '#03081690']}
          locations={[0, 0.2, 0.8, 1]}
          style={{ position: 'absolute', width: w, height: h }}
        />
      )}
      {mobile ? (
        <LinearGradient
          colors={['transparent', '#02061110', '#030714df', '#020611']}
          locations={[0, 0.46, 0.74, 1]}
          style={{ position: 'absolute', width: '100%', height: artHeight }}
        />
      ) : (
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          colors={
            w / h < 1.5
              ? ['#020516c9', '#02051697', 'transparent']
              : ['#02051755', '#03071742', 'transparent']
          }
          locations={[0, 0.33, 0.58]}
          style={{ position: 'absolute', width: w, height: h }}
        />
      )}
      <Embers />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: mobile ? 'flex-start' : 'center',
            paddingTop: mobile
              ? artHeight * (small ? 0.41 : 0.435)
              : small
                ? 65
                : 26,
            paddingBottom: mobile ? 18 : small ? 25 : 42,
          }}
        >
          <View
            style={{
              width: area,
              alignItems: 'center',
              alignSelf: mobile ? 'center' : 'flex-start',
              marginLeft: mobile ? 0 : w * 0.249 - area / 2,
            }}
          >
            <Mark width={logo} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                ui.shadow,
                {
                  fontFamily: 'Display',
                  color: 'white',
                  fontSize: area * (fr ? 0.049 : 0.059),
                  marginTop: mobile ? 10 : Math.min(h * 0.026, 25),
                  textAlign: 'center',
                },
              ]}
            >
              {tr('CONHECIMENTO ', 'LE SAVOIR, ')}
              <Text style={{ color: gold }}>
                {tr('É PODER!', 'C’EST LE POUVOIR !')}
              </Text>
            </Text>
            {(!mobile || !small) && (
              <Text
                style={[
                  ui.shadow,
                  ui.body,
                  {
                    fontSize: Math.max(13, area * 0.037),
                    lineHeight: Math.max(18, area * 0.052),
                    textAlign: 'center',
                    marginTop: 7,
                    maxWidth: area * 0.92,
                  },
                ]}
              >
                {tr(
                  'Testa os teus conhecimentos sobre Angola e muito mais!',
                  'Teste tes connaissances sur l’Angola et bien plus encore !',
                )}
              </Text>
            )}
            <Action
              label={tr('JOGAR', 'JOUER')}
              primary
              icon="play-circle"
              style={{
                width: '100%',
                marginTop: mobile ? 16 : Math.min(30, h * 0.033),
              }}
              onPress={() => navigation.navigate('Quiz', { lang })}
            />
            <View style={[ui.row, { marginTop: 14, width: '100%', gap: 12 }]}>
              <Action
                label={labels.rules}
                icon="book"
                style={{ flex: 1.12 }}
                onPress={() => open('rules')}
              />
              <Action
                label={labels.ranking}
                icon="trophy"
                style={{ flex: 1 }}
                onPress={() => open('ranking')}
              />
            </View>
          </View>
        </ScrollView>
        <View
          pointerEvents="box-none"
          style={[
            ui.row,
            {
              position: 'absolute',
              top: controls * 0.82,
              left: controls,
              right: controls,
              justifyContent: 'space-between',
            },
          ]}
        >
          <Action
            label={labels.language}
            style={{ width: 108, borderRadius: 30 }}
            onPress={() => open('language')}
          >
            <Flag lang={lang} />
            <Text style={ui.label}>{lang.toUpperCase()}</Text>
            <Icon name="chevron-down" size={14} />
          </Action>
          <View style={ui.row}>
            <Action
              quiet
              round
              icon={sound || music ? 'volume-high' : 'volume-mute'}
              label={
                sound || music
                  ? tr('Silenciar', 'Couper le son')
                  : tr('Ativar som', 'Activer le son')
              }
              onPress={toggleSound}
            />
            <Action
              round
              label={labels.settings}
              icon="settings"
              onPress={() => open('settings')}
            />
          </View>
        </View>
      </SafeAreaView>
      <Sheet visible={!!panel} title={labels[panel]} onClose={() => open('')}>
        {panel === 'language' &&
          Object.keys(flags).map((code) => (
            <Action
              key={code}
              label={code}
              onPress={() => {
                navigation.setParams({ lang: code });
                open('');
              }}
            >
              <Flag lang={code} />
              <Text style={[ui.label, { flex: 1 }]}>
                {code === 'pt' ? 'Português' : 'Français'}
              </Text>
              {lang === code && <Icon name="checkmark-circle" />}
            </Action>
          ))}
        {panel === 'settings' && (
          <>
            <View style={[ui.panel, ui.row]}>
              <Icon name="volume-high" />
              <Text style={[ui.label, { flex: 1 }]}>
                {tr('Efeitos sonoros', 'Effets sonores')}
              </Text>
              <Switch
                trackColor={{ true: gold }}
                value={sound}
                onValueChange={(v) => {
                  Sound.setEnabled(v);
                  setSound(v);
                  if (v) Sound.onClick();
                }}
              />
            </View>
            <View style={[ui.panel, ui.row]}>
              <Icon name="musical-notes" />
              <Text style={[ui.label, { flex: 1 }]}>
                {tr('Música de fundo', 'Musique de fond')}
              </Text>
              <Switch
                trackColor={{ true: gold }}
                value={music}
                onValueChange={(v) => {
                  Sound.setMusicEnabled(v);
                  setMusic(v);
                }}
              />
            </View>
            <Action
              label={labels.language}
              icon="language"
              onPress={() => open('language')}
            />
          </>
        )}
        {(panel === 'language' || panel === 'settings') && (
          <Text style={ui.body}>
            {tr(
              'Perguntas disponíveis em português.',
              'Les questions sont disponibles en portugais.',
            )}
          </Text>
        )}
        {panel === 'rules' && (
          <>
            <Text style={ui.body}>
              {tr(
                '10 perguntas sobre Angola, de 100 a 500 pontos. Tens 20 segundos por pergunta e 25 nas duas últimas. Máximo: 2 700 pontos.',
                '10 questions en portugais sur l’Angola, de 100 à 500 points. Tu as 20 secondes par question et 25 pour les deux dernières. Maximum : 2 700 points.',
              )}
            </Text>
            <Text style={[ui.label, { color: gold }]}>
              {tr(
                'Ajudas · uma vez por partida',
                'Jokers · une fois par partie',
              )}
            </Text>
            {rules(fr).map(([icon, text]) => (
              <View key={icon} style={ui.row}>
                <Icon name={icon} />
                <Text style={[ui.body, { flex: 1 }]}>{text}</Text>
              </View>
            ))}
          </>
        )}
        {panel === 'ranking' && (
          <>
            <Text style={ui.body}>
              {tr(
                'As tuas 10 melhores partidas neste dispositivo',
                'Tes 10 meilleures parties sur cet appareil',
              )}
            </Text>
            {ranking.map((r, i) => (
              <View
                style={[
                  ui.panel,
                  ui.row,
                  { borderColor: i === 0 ? gold : '#37465c' },
                ]}
                key={r.date}
              >
                <Icon name={i < 3 ? 'medal' : 'star-outline'} />
                <Text style={ui.label}>{i + 1}</Text>
                <Text style={[ui.caption, { flex: 1 }]}>
                  {new Date(r.date).toLocaleDateString(fr ? 'fr-FR' : 'pt-PT')}
                </Text>
                <Text style={[ui.label, { color: gold }]}>{r.score} pts</Text>
              </View>
            ))}
            {!ranking.length && (
              <View style={[ui.panel, ui.center, { gap: 14 }]}>
                <Icon name="trophy" size={54} />
                <Text style={[ui.body, { textAlign: 'center' }]}>
                  {error
                    ? tr('Ranking indisponível.', 'Classement indisponible.')
                    : tr(
                        'Completa a primeira partida para entrar no ranking.',
                        'Termine une première partie pour entrer au classement.',
                      )}
                </Text>
              </View>
            )}
          </>
        )}
        {(panel === 'rules' || panel === 'ranking') && (
          <Action
            primary
            icon="play-circle"
            label={tr('JOGAR', 'JOUER')}
            onPress={() => {
              open('');
              navigation.navigate('Quiz', { lang });
            }}
          />
        )}
      </Sheet>
    </View>
  );
}
function rules(fr) {
  return [
    [
      'cut',
      fr
        ? '50/50 élimine deux mauvaises réponses.'
        : '50/50 elimina duas respostas erradas.',
    ],
    [
      'people',
      fr
        ? 'Public simule un vote, parfois trompeur.'
        : 'Público simula uma votação e pode errar.',
    ],
    [
      'call',
      fr
        ? 'Ami suspend le temps et propose trois avis.'
        : 'Amigo pausa o tempo e mostra três opiniões.',
    ],
    [
      'play-forward',
      fr
        ? 'Passer échange la question pour une autre du même niveau.'
        : 'Passar troca a pergunta por outra do mesmo nível.',
    ],
  ];
}
