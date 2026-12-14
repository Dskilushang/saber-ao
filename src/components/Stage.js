import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Animated,
  Easing,
  ScrollView,
  AccessibilityInfo,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import Sound from '../utils/soundManager';

export const gold = '#ffda42';
export const native = Platform.OS !== 'web';
export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#030816' },
  center: { justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  body: {
    fontFamily: 'Medium',
    color: '#ebeff9',
    fontSize: 15,
    lineHeight: 23,
  },
  label: { fontFamily: 'Bold', color: '#fff', fontSize: 15 },
  title: {
    fontFamily: 'Black',
    color: gold,
    textAlign: 'center',
    fontSize: 24,
  },
  caption: { color: '#cbd3e6', fontFamily: 'Bold', fontSize: 12 },
  panel: {
    backgroundColor: '#061121ed',
    borderWidth: 1,
    borderColor: '#354b66',
    borderRadius: 19,
    padding: 18,
  },
  shadow: {
    textShadowRadius: 6,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 2 },
  },
  screen: {
    flexGrow: 1,
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 620,
    padding: 18,
    gap: 16,
  },
});
export function Icon({ name, size = 21, color = gold }) {
  return <Ionicons name={name} size={size} color={color} accessible={false} />;
}
export function Mark({ width }) {
  return (
    <Image
      accessibilityLabel="Saber AO"
      source={require('../../assets/design/mark.webp')}
      resizeMode="contain"
      style={{ width, height: (width * 694) / 900 }}
    />
  );
}

function useMotion() {
  const [motion, set] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()?.then((v) => {
      if (active) set(!v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) =>
      set(!v),
    );
    return () => {
      active = false;
      sub?.remove();
    };
  }, []);
  return motion;
}
export const Embers = React.memo(function Embers() {
  const phase = useRef(new Animated.Value(0)).current;
  const motion = useMotion();
  useEffect(() => {
    if (!motion) return;
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration: 6500,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [motion]);
  if (!motion) return null;
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
    >
      {Array.from({ length: 22 }, (_, i) => {
        const t = Animated.modulo(Animated.add(phase, i * 0.37), 1);
        const size = 1.5 + (i % 3);
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: `${(i * 37) % 100}%`,
              bottom: `${(i * 13) % 70}%`,
              backgroundColor: '#fff1a0',
              shadowColor: '#ff9700',
              shadowRadius: 6,
              shadowOpacity: 1,
              shadowOffset: { width: 0, height: 0 },
              width: size,
              height: size,
              borderRadius: 5,
              opacity: t.interpolate({
                inputRange: [0, 0.35, 0.55, 1],
                outputRange: [0, 0.9, 0.6, 0],
              }),
              transform: [
                { translateY: Animated.multiply(t, -140) },
                { translateX: Animated.multiply(t, 30) },
              ],
            }}
          />
        );
      })}
    </View>
  );
});
export function Stage({ children }) {
  return (
    <View style={ui.page}>
      <Image
        resizeMode="stretch"
        style={{ position: 'absolute', width: '100%', height: '100%' }}
        source={require('../../assets/design/stage.jpg')}
      />
      <Embers />
      <SafeAreaView style={{ flex: 1 }}>{children}</SafeAreaView>
    </View>
  );
}
export function Action({
  label,
  icon,
  primary = false,
  round = false,
  style,
  onPress,
  disabled = false,
  children,
  quiet = false,
}) {
  const [hover, setHover] = useState(false);
  const shine = useRef(new Animated.Value(0)).current;
  const motion = useMotion();
  useEffect(() => {
    if (!primary || !motion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(3100),
        Animated.timing(shine, {
          toValue: 1,
          duration: 920,
          useNativeDriver: native,
          isInteraction: false,
        }),
        Animated.timing(shine, {
          toValue: 0,
          duration: 0,
          useNativeDriver: native,
          isInteraction: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [primary, motion]);
  return (
    <TouchableOpacity
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      activeOpacity={0.75}
      {...(!native
        ? {
            onMouseEnter: () => setHover(true),
            onMouseLeave: () => setHover(false),
          }
        : {})}
      onPress={() => {
        if (!quiet) Sound.onClick();
        onPress();
      }}
      style={[
        {
          opacity: disabled ? 0.46 : 1,
          borderRadius: round ? 40 : primary ? 22 : 16,
          backgroundColor: primary ? '#b96004' : '#020714',
          paddingBottom: primary ? 4 : 1,
          shadowColor: primary ? '#ff9d00' : '#000',
          shadowRadius: primary ? 18 : 8,
          shadowOpacity: primary ? 0.32 : 0.5,
          shadowOffset: { width: 0, height: 4 },
        },
        round && { width: 48 },
        style,
      ]}
    >
      <LinearGradient
        colors={
          primary
            ? ['#fff697', '#ffdc24', '#ffc20b', '#ffa509']
            : ['#192c46', '#081526', '#050c18']
        }
        locations={primary ? [0, 0.2, 0.66, 1] : undefined}
        style={[
          ui.row,
          {
            justifyContent: 'center',
            minHeight: round ? 47 : primary ? 66 : 52,
            overflow: 'hidden',
            borderRadius: round ? 40 : primary ? 22 : 16,
            borderWidth: primary ? 2 : 1,
            borderColor: primary
              ? '#fff28c'
              : hover
                ? gold
                : round
                  ? '#d8a647'
                  : '#58708a',
            paddingHorizontal: round ? 0 : 8,
          },
          hover && { borderColor: primary ? '#fff' : '#ffda42' },
        ]}
      >
        {primary && motion && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: 45,
              height: 150,
              backgroundColor: '#ffffff38',
              transform: [
                {
                  translateX: shine.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-360, 360],
                  }),
                },
                { rotate: '27deg' },
              ],
            }}
          />
        )}
        {icon && (
          <Icon
            name={icon}
            size={primary ? 32 : round ? 24 : 21}
            color={primary ? '#111421' : gold}
          />
        )}
        {children ||
          (!round && (
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={[
                ui.label,
                { flexShrink: 1, fontSize: primary ? 26 : 14 },
                primary && {
                  fontFamily: 'Black',
                  color: '#0d1120',
                  letterSpacing: 1,
                },
              ]}
            >
              {label}
            </Text>
          ))}
      </LinearGradient>
    </TouchableOpacity>
  );
}
export function Sheet({ visible, title, onClose, children }) {
  if (!visible) return null;
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          ui.center,
          { flex: 1, backgroundColor: '#000511ce', padding: 16 },
        ]}
      >
        <LinearGradient
          colors={['#11233c', '#040b18', '#020711']}
          style={{
            width: '100%',
            maxHeight: '92%',
            maxWidth: 486,
            borderWidth: 1,
            borderColor: '#be963f',
            borderRadius: 24,
            padding: 20,
            gap: 18,
          }}
        >
          <View style={ui.row}>
            <Text
              style={[ui.title, { flex: 1, textAlign: 'left', fontSize: 20 }]}
            >
              {title}
            </Text>
            <Action round label="×" icon="close" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ gap: 13, paddingBottom: 6 }}>
            {children}
          </ScrollView>
        </LinearGradient>
      </View>
    </Modal>
  );
}
