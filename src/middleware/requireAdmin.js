function requireAdmin(req, res, next) {
  if (!req.session.user) {
    req.flash('error', 'Musisz być zalogowany.');
    return res.redirect('/login');
  }
  if (req.session.user.role !== 'admin') {
    req.flash('error', 'Brak uprawnień administratora.');
    return res.redirect('/');
  }
  next();
}

module.exports = { requireAdmin };
