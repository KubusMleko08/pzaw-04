const express = require('express');
const { db } = require('../db');
const { validateEntry } = require('../validation');

const router = express.Router();

function canModify(user, entry) {
  if (!user || !entry) return false;
  if (user.role === 'admin') return true;
  return entry.userId === user.id;
}

router.get('/', (req, res) => {
  const user = req.session.user;
  const entries = db
    .prepare(
      `SELECT id, userId, title, content, createdAt, updatedAt
       FROM entries WHERE userId = ? ORDER BY datetime(createdAt) DESC`
    )
    .all(user.id);
  res.render('entries-list', {
    title: 'Moje wpisy treningowe',
    entries,
    isAdminView: false,
  });
});

router.get('/new', (req, res) => {
  res.render('entry-form', {
    title: 'Nowy wpis',
    action: '/entries/new',
    entry: { title: '', content: '' },
    errors: [],
  });
});

router.post('/new', (req, res) => {
  const { errors, title, content } = validateEntry(req.body);
  if (errors.length) {
    return res.status(400).render('entry-form', {
      title: 'Nowy wpis',
      action: '/entries/new',
      entry: { title: req.body.title, content: req.body.content },
      errors,
    });
  }
  const userId = req.session.user.id;
  db.prepare(
    `INSERT INTO entries (userId, title, content) VALUES (?, ?, ?)`
  ).run(userId, title, content);
  req.flash('success', 'Wpis został dodany.');
  res.redirect('/entries');
});

router.get('/:id/edit', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    req.flash('error', 'Nieprawidłowy identyfikator wpisu.');
    return res.redirect('/entries');
  }
  const entry = db
    .prepare('SELECT id, userId, title, content FROM entries WHERE id = ?')
    .get(id);
  if (!entry) {
    req.flash('error', 'Nie znaleziono wpisu.');
    return res.redirect('/entries');
  }
  if (!canModify(req.session.user, entry)) {
    req.flash('error', 'Nie możesz edytować tego wpisu.');
    return res.redirect('/entries');
  }
  res.render('entry-form', {
    title: 'Edycja wpisu',
    action: `/entries/${id}/edit`,
    entry,
    errors: [],
  });
});

router.post('/:id/edit', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    req.flash('error', 'Nieprawidłowy identyfikator wpisu.');
    return res.redirect('/entries');
  }
  const entry = db
    .prepare('SELECT id, userId, title, content FROM entries WHERE id = ?')
    .get(id);
  if (!entry) {
    req.flash('error', 'Nie znaleziono wpisu.');
    return res.redirect('/entries');
  }
  if (!canModify(req.session.user, entry)) {
    req.flash('error', 'Nie możesz edytować tego wpisu.');
    return res.redirect('/entries');
  }

  const { errors, title, content } = validateEntry(req.body);
  if (errors.length) {
    return res.status(400).render('entry-form', {
      title: 'Edycja wpisu',
      action: `/entries/${id}/edit`,
      entry: { ...entry, title: req.body.title, content: req.body.content },
      errors,
    });
  }

  db.prepare(
    `UPDATE entries SET title = ?, content = ?, updatedAt = datetime('now') WHERE id = ?`
  ).run(title, content, id);
  req.flash('success', 'Wpis został zaktualizowany.');
  if (req.session.user.role === 'admin') {
    return res.redirect('/admin');
  }
  res.redirect('/entries');
});

router.post('/:id/delete', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    req.flash('error', 'Nieprawidłowy identyfikator wpisu.');
    return res.redirect('/entries');
  }
  const entry = db
    .prepare('SELECT id, userId FROM entries WHERE id = ?')
    .get(id);
  if (!entry) {
    req.flash('error', 'Nie znaleziono wpisu.');
    return res.redirect(req.session.user.role === 'admin' ? '/admin' : '/entries');
  }
  if (!canModify(req.session.user, entry)) {
    req.flash('error', 'Nie możesz usunąć tego wpisu.');
    return res.redirect('/entries');
  }
  db.prepare('DELETE FROM entries WHERE id = ?').run(id);
  req.flash('success', 'Wpis został usunięty.');
  if (req.session.user.role === 'admin') {
    return res.redirect('/admin');
  }
  res.redirect('/entries');
});

module.exports = router;
