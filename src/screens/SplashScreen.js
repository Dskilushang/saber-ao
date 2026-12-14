import React, { useEffect, useRef } from 'react';
import {
  View,
  Animated,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Mark, Stage, ui, gold, native } from '../components/Stage';

export default function SplashScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const intro = Animated.timing(value, {
      toValue: 1,
      duration: 1450,
      useNativeDriver: native,
    });
    intro.start(({ finished }) => {
      if (finished) navigation.replace('Accueil');
    });
    return () => intro.stop();
  }, [navigation, value]);
  return (
    <Stage>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Saber AO"
        onPress={() => navigation.replace('Accueil')}
        style={[ui.center, { flex: 1, gap: 35 }]}
        activeOpacity={1}
      >
        <Animated.View
          style={{
            transform: [
              {
                scale: value.interpolate({
                  inputRange: [0, 0.6, 1],
                  outputRange: [0.72, 1.05, 1],
                }),
              },
            ],
          }}
        >
          <Mark width={Math.min(490, width * 0.82, height * 0.8)} />
        </Animated.View>
        <View
          style={{
            width: 192,
            height: 7,
            borderWidth: 1,
            borderColor: '#d48022',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <Animated.View
            style={{
              height: 5,
              width: 190,
              backgroundColor: gold,
              transform: [
                {
                  translateX: value.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-190, 0],
                  }),
                },
              ],
            }}
          />
        </View>
      </TouchableOpacity>
    </Stage>
  );
}
