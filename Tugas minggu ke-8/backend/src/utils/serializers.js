export function serializeUser(user) {
  if (!user) return null;
  return {
    id: String(user._id), name: user.name, email: user.email,
    birthDate: user.birthDate || '', gender: user.gender || '',
    heightCm: user.heightCm, startWeight: user.startWeight,
    targetWeight: user.targetWeight, bio: user.bio || '',
    calorieTarget: user.calorieTarget ?? null,
    createdAt: user.createdAt
  };
}

export function serializeWeight(log) {
  return { id: String(log._id), date: log.date, weight: log.weight, note: log.note || '' };
}

export function serializeCalorie(log) {
  return { id: String(log._id), date: log.date, mealTime: log.mealTime, foodName: log.foodName, calories: log.calories };
}

export function serializeProgram(program) {
  return program ? { id: String(program._id), type: program.type, startedAt: program.startedAt, status: program.status } : null;
}
