const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dataDirectory = path.join(__dirname, '..', 'data');
const databasePath = path.join(dataDirectory, 'gym-trainer.sqlite');

fs.mkdirSync(dataDirectory, { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(dataDirectory, 'schema.sql'), 'utf8'));
db.exec(fs.readFileSync(path.join(dataDirectory, 'exercises.sql'), 'utf8'));

module.exports = db;