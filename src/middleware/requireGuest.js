function requireGuest(req, res, next) {
  if (req.session.user) {
    req.flash('success', 'Jesteś już zalogowany.');
    return res.redirect('/');
  }
  next();
}

module.exports = { requireGuest };
