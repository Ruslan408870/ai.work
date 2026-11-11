CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  age INTEGER NOT NULL CHECK (age BETWEEN 1 AND 120),
  gender TEXT NOT NULL CHECK (gender IN ('female', 'male', 'other')),
  height_cm REAL NOT NULL CHECK (height_cm BETWEEN 50 AND 250),
  weight_kg REAL NOT NULL CHECK (weight_kg BETWEEN 10 AND 500),
  goal TEXT NOT NULL CHECK (goal IN ('maintain', 'lose_weight', 'gain_muscle')),
  training_level TEXT NOT NULL CHECK (training_level IN ('beginner', 'intermediate', 'advanced')),
  workouts_per_week INTEGER NOT NULL CHECK (workouts_per_week BETWEEN 1 AND 7),
  equipment_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TRIGGER IF NOT EXISTS enforce_minor_maintenance_goal_insert
BEFORE INSERT ON user_profiles
WHEN NEW.age < 18 AND NEW.goal <> 'maintain'
BEGIN
  SELECT RAISE(ABORT, 'Пользователям младше 18 лет доступна только цель поддержания.');
END;

CREATE TRIGGER IF NOT EXISTS enforce_minor_maintenance_goal_update
BEFORE UPDATE OF age, goal ON user_profiles
WHEN NEW.age < 18 AND NEW.goal <> 'maintain'
BEGIN
  SELECT RAISE(ABORT, 'Пользователям младше 18 лет доступна только цель поддержания.');
END;

CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  technique TEXT NOT NULL,
  common_mistakes TEXT NOT NULL,
  video_url TEXT,
  equipment_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS training_plans (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_start TEXT NOT NULL,
  plan_json TEXT NOT NULL,
  nutrition_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_training_plans_user_created
  ON training_plans(user_id, created_at);