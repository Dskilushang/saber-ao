import AsyncStorage from '@react-native-async-storage/async-storage';
const key = 'saber-ao.ranking';
export async function readRanking() {
  const data = JSON.parse((await AsyncStorage.getItem(key)) || '[]');
  return Array.isArray(data) ? data : [];
}
export async function recordGame(score, correctAnswers) {
  const best = await readRanking();
  const game = { score, correctAnswers, date: Date.now() };
  const next = [game, ...best].sort((a, b) => b.score - a.score).slice(0, 10);
  await AsyncStorage.setItem(key, JSON.stringify(next));
}
