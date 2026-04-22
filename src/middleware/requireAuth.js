function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.flash('error', 'Musisz być zalogowany, aby zobaczyć tę stronę.');
    return res.redirect('/login');
  }
  next();
}

module.exports = { requireAuth };
