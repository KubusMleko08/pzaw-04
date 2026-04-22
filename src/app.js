require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');

require('./db');

const { requireAuth } = require('./middleware/requireAuth');
const homeRouter = require('./routes/home');
const authRouter = require('./routes/auth');
const entriesRouter = require('./routes/entries');
const adminRouter = require('./routes/admin');

const app = express();

app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const sessionSecret = process.env.SESSION_SECRET || 'dev-only-change-me';
app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 },
  })
);
app.use(flash());

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.successFlash = req.flash('success');
  res.locals.errorFlash = req.flash('error');
  next();
});

app.use('/', homeRouter);
app.use('/', authRouter);
app.use('/entries', requireAuth, entriesRouter);
app.use('/', adminRouter);

app.use((req, res) => {
  res.status(404).render('404', { title: 'Nie znaleziono' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Błąd serwera',
    message: 'Wystąpił nieoczekiwany błąd.',
  });
});

module.exports = app;
