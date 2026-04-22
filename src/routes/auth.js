const express = require('express');
const bcrypt = require('bcrypt');
const { db } = require('../db');
const { requireGuest } = require('../middleware/requireGuest');
const { requireAuth } = require('../middleware/requireAuth');
const { validateRegister, trim } = require('../validation');

const router = express.Router();

router.get('/register', requireGuest, (req, res) => {
  res.render('register', { title: 'Rejestracja', errors: [], form: {} });
});

router.post('/register', requireGuest, (req, res) => {
  const { errors, login, password } = validateRegister(req.body);
  if (errors.length) {
    return res.status(400).render('register', {
      title: 'Rejestracja',
      errors,
      form: { login },
    });
  }

  const existing = db.prepare('SELECT id FROM users WHERE login = ?').get(login);
  if (existing) {
    return res.status(400).render('register', {
      title: 'Rejestracja',
      errors: ['Ten login jest już zajęty.'],
      form: { login },
    });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  try {
    db.prepare(
      'INSERT INTO users (login, passwordHash, role) VALUES (?, ?, ?)'
    ).run(login, passwordHash, 'user');
  } catch (e) {
    return res.status(400).render('register', {
      title: 'Rejestracja',
      errors: ['Nie udało się utworzyć konta. Spróbuj ponownie.'],
      form: { login },
    });
  }

  req.flash('success', 'Konto utworzone. Możesz się zalogować.');
  res.redirect('/login');
});

router.get('/login', requireGuest, (req, res) => {
  res.render('login', { title: 'Logowanie', errors: [], form: {} });
});

router.post('/login', requireGuest, (req, res) => {
  const login = trim(req.body.login);
  const password = trim(req.body.password);
  const errors = [];
  if (!login) errors.push('Login jest wymagany.');
  if (!password) errors.push('Hasło jest wymagane.');
  if (errors.length) {
    return res.status(400).render('login', {
      title: 'Logowanie',
      errors,
      form: { login },
    });
  }

  const user = db.prepare('SELECT id, login, passwordHash, role FROM users WHERE login = ?').get(login);
  const ok = user && bcrypt.compareSync(password, user.passwordHash);
  if (!ok) {
    return res.status(400).render('login', {
      title: 'Logowanie',
      errors: ['Nieprawidłowy login lub hasło.'],
      form: { login },
    });
  }

  req.session.user = { id: user.id, login: user.login, role: user.role };
  req.flash('success', 'Zalogowano pomyślnie.');
  res.redirect('/entries');
});

router.post('/logout', requireAuth, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      req.flash('error', 'Nie udało się wylogować.');
      return res.redirect('/');
    }
    res.clearCookie('connect.sid', { path: '/' });
    res.redirect('/?logout=1');
  });
});

module.exports = router;
