const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware/requireAuth');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();

router.get('/admin', requireAuth, requireAdmin, (req, res) => {
  const entries = db
    .prepare(
      `SELECT e.id, e.userId, e.title, e.content, e.createdAt, e.updatedAt, u.login AS ownerLogin
       FROM entries e
       JOIN users u ON u.id = e.userId
       ORDER BY datetime(e.createdAt) DESC`
    )
    .all();
  res.render('admin-list', {
    title: 'Panel administratora — wszystkie wpisy',
    entries,
  });
});

module.exports = router;
