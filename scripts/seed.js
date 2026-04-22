require('dotenv').config();
const bcrypt = require('bcrypt');
const path = require('path');

const { db } = require(path.join(__dirname, '..', 'src', 'db'));

const ADMIN_LOGIN = 'admin';
const ADMIN_PASSWORD = 'admin123';
const DEMO_USER_LOGIN = 'user';
const DEMO_USER_PASSWORD = 'user123';

function ensureUser(login, plainPassword, role) {
  const row = db.prepare('SELECT id FROM users WHERE login = ?').get(login);
  if (row) return row.id;
  const passwordHash = bcrypt.hashSync(plainPassword, 10);
  const info = db
    .prepare('INSERT INTO users (login, passwordHash, role) VALUES (?, ?, ?)')
    .run(login, passwordHash, role);
  return Number(info.lastInsertRowid);
}

const adminId = ensureUser(ADMIN_LOGIN, ADMIN_PASSWORD, 'admin');
const userId = ensureUser(DEMO_USER_LOGIN, DEMO_USER_PASSWORD, 'user');

const entryCount = db.prepare('SELECT COUNT(*) AS c FROM entries').get().c;
if (entryCount === 0) {
  db.prepare(
    `INSERT INTO entries (userId, title, content) VALUES (?, ?, ?)`
  ).run(
    adminId,
    'Rano: bieg',
    '20 min lekkiego biegu, bez przyspieszeń.'
  );
  db.prepare(
    `INSERT INTO entries (userId, title, content) VALUES (?, ?, ?)`
  ).run(
    userId,
    'Trening siłowy: nogi',
    'Przysiady 3x8, martwy ciąg na prostych nogach 3x5.'
  );
  db.prepare(
    `INSERT INTO entries (userId, title, content) VALUES (?, ?, ?)`
  ).run(
    adminId,
    'Mobilność',
    '10 min rozciągania bioder i kręgosłupa.'
  );
  console.log('Dodano przykładowe wpisy treningowe.');
} else {
  console.log('Pominięto przykładowe wpisy (baza już zawiera wpisy).');
}

console.log('Seed zakończony.');
console.log(`  Admin: login="${ADMIN_LOGIN}" hasło="${ADMIN_PASSWORD}"`);
console.log(`  Demo user: login="${DEMO_USER_LOGIN}" hasło="${DEMO_USER_PASSWORD}"`);
