// Проверка данных, которые приходят от браузера в /api/ask.

const MAX_MESSAGES = 10; // сколько последних сообщений берём в контекст
const MAX_LENGTH = 600; // максимальная длина одного сообщения

const GENDERS = ['female', 'male', 'other'];
const GOALS = ['maintain', 'lose_weight', 'gain_muscle'];
const LEVELS = ['beginner', 'intermediate', 'advanced'];

// Оставляем только известные поля профиля с допустимыми значениями
function sanitizeProfile(profile) {
  if (!profile || typeof profile !== 'object') return null;
  const age = Number(profile.age);
  const workouts = Number(profile.workoutsPerWeek);
  const result = {};
  if (age >= 1 && age <= 120) result.age = age;
  if (GENDERS.includes(profile.gender)) result.gender = profile.gender;
  if (GOALS.includes(profile.goal)) result.goal = profile.goal;
  if (LEVELS.includes(profile.trainingLevel)) result.trainingLevel = profile.trainingLevel;
  if (workouts >= 1 && workouts <= 7) result.workoutsPerWeek = workouts;
  return Object.keys(result).length > 0 ? result : null;
}

function validateAskBody(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return { error: 'Нужен непустой список messages.' };
  }

  const messages = body.messages
    .slice(-MAX_MESSAGES)
    .map((m) => ({
      role: m && m.role === 'assistant' ? 'assistant' : 'user',
      content: String((m && m.content) || '').trim().slice(0, MAX_LENGTH),
    }))
    .filter((m) => m.content);

  while (messages.length > 0 && messages[0].role !== 'user') messages.shift();

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return { error: 'Последнее сообщение должно быть от пользователя.' };
  }
  return { messages, profile: sanitizeProfile(body.profile) };
}

module.exports = { validateAskBody, sanitizeProfile };