import { shuffle } from '../questions';

export function friendSuggestions(visible, correct) {
  const others = shuffle(visible.filter((i) => i !== correct));
  // Three friends may agree when only two choices remain.
  return shuffle([
    correct,
    others[0] ?? correct,
    others[1] ?? shuffle(visible)[0],
  ]);
}

export function audienceVotes(visible, correct, difficulty) {
  const reliability = [0, 0.95, 0.85, 0.7, 0.55][difficulty];
  const wrong = visible.filter((i) => i !== correct);
  const favorite = Math.random() < reliability ? correct : shuffle(wrong)[0];
  const votes = Object.fromEntries(visible.map((i) => [i, 0]));
  for (let vote = 0; vote < 100; vote++) {
    const index =
      Math.random() < 0.45
        ? favorite
        : visible[Math.floor(Math.random() * visible.length)];
    votes[index]++;
  }
  return votes;
}
