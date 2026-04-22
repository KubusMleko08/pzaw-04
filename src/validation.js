const LOGIN_RE = /^[a-zA-Z0-9_]{3,32}$/;

function trim(s) {
  return typeof s === 'string' ? s.trim() : '';
}

function validateRegister({ login, password }) {
  const errors = [];
  login = trim(login);
  if (!login) errors.push('Login jest wymagany.');
  else if (!LOGIN_RE.test(login)) {
    errors.push('Login: 3–32 znaki, tylko litery, cyfry i podkreślenie.');
  }
  password = trim(password);
  if (!password) errors.push('Hasło jest wymagane.');
  else if (password.length < 8) errors.push('Hasło musi mieć co najmniej 8 znaków.');
  return { errors, login, password };
}

function validateEntry({ title, content }) {
  const errors = [];
  title = trim(title);
  content = trim(content);
  if (!title) errors.push('Tytuł jest wymagany.');
  else if (title.length > 200) errors.push('Tytuł może mieć maksymalnie 200 znaków.');
  if (!content) errors.push('Treść jest wymagana.');
  else if (content.length > 5000) errors.push('Treść może mieć maksymalnie 5000 znaków.');
  return { errors, title, content };
}

module.exports = { validateRegister, validateEntry, trim };
