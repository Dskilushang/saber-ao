import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import SoundManager from './src/utils/soundManager';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import {
  createStackNavigator,
  CardStyleInterpolators,
} from '@react-navigation/stack';
import SplashScreen from './src/screens/SplashScreen';
import AccueilScreen from './src/screens/AccueilScreen';
import QuizScreen from './src/screens/QuizScreen';
import ResultatScreen from './src/screens/ResultatScreen';
const Stack = createStackNavigator();
export default function App() {
  const [loaded, error] = useFonts({
    ...Ionicons.font,
    Medium: require('@expo-google-fonts/montserrat/Montserrat_500Medium.ttf'),
    Bold: require('@expo-google-fonts/montserrat/Montserrat_700Bold.ttf'),
    Black: require('@expo-google-fonts/montserrat/Montserrat_900Black.ttf'),
    Display: require('@expo-google-fonts/montserrat/Montserrat_900Black_Italic.ttf'),
  });
  React.useEffect(() => {
    SoundManager.loadAll();
    return () => {
      SoundManager.unloadAll();
    };
  }, []);
  if (!loaded && !error) return null;
  return (
    <NavigationContainer theme={DarkTheme}>
      <StatusBar style="light" backgroundColor="#040919" />
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Accueil" component={AccueilScreen} />
        <Stack.Screen name="Quiz" component={QuizScreen} />
        <Stack.Screen name="Resultat" component={ResultatScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
