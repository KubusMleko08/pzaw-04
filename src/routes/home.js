const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  const logoutOk = req.query.logout === '1';
  res.render('index', {
    title: 'TreningLog — strona główna',
    logoutOk,
  });
});

module.exports = router;
