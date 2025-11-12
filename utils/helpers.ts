
export const calculateOneRepMax = (weight: number, reps: number): number => {
  if (reps === 1) {
    return weight;
  }
  if (reps < 1 || weight < 0) {
    return 0;
  }
  // Brzycki formula
  return Math.round(weight / (1.0278 - (0.0278 * reps)));
};
