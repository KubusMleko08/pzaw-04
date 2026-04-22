# TreningLog

Prosta aplikacja webowa w Node.js: **Express**, **SQLite** (better-sqlite3), **EJS**. Temat: dziennik krótkich wpisów treningowych z rejestracją, logowaniem, rolami użytkownika i administratora.

## Wymagania

- [Node.js](https://nodejs.org/) w wersji **18** lub nowszej (skrypt `dev` używa `node --watch`).

## Instalacja

```bash
npm install
```

## Konfiguracja

1. Skopiuj plik przykładowy środowiska:

   ```bash
   cp .env.example .env
   ```

2. Edytuj `.env`:

   | Zmienna | Opis |
   |---------|------|
   | `PORT` | Port HTTP (domyślnie `3000`). |
   | `SESSION_SECRET` | Długi, losowy ciąg znaków — podpis ciasteczka sesji. **Zmień w produkcji.** |
   | `DATABASE_PATH` | Ścieżka do pliku bazy SQLite (np. `./data/treninglog.db`). Katalog zostanie utworzony przy pierwszym uruchomieniu. |

**Uwaga:** sesje są przechowywane w pamięci serwera (domyślny store w `express-session`). Po restarcie aplikacji użytkownicy muszą zalogować się ponownie; **wpisy i konta** pozostają w pliku SQLite.

## Baza danych i seed

Przed pierwszym uruchomieniem warto wypełnić bazę kontami testowymi i przykładowymi wpisami:

```bash
npm run seed
```

- Konto **administratora**: login `admin`, hasło `admin123` (wyłącznie do testów / zaliczenia).
- Konto **zwykłego użytkownika**: login `user`, hasło `user123`.

Skrypt jest **idempotentny** względem użytkowników (nie duplikuje tych samych loginów). Przykładowe wpisy dodawane są tylko wtedy, gdy tabela `entries` jest pusta.

## Uruchomienie

```bash
npm start
```

Tryb developerski (automatyczny restart przy zmianie plików):

```bash
npm run dev
```

Aplikacja domyślnie działa pod adresem **http://localhost:3000** (lub innym portem z `.env`).

## Struktura projektu

- `src/server.js` — start serwera HTTP.
- `src/app.js` — konfiguracja Express, sesja, komunikaty flash, trasy.
- `src/db.js` — połączenie SQLite i tworzenie tabel.
- `src/routes/` — trasy: strona główna, autoryzacja, wpisy, panel admina.
- `src/middleware/` — m.in. `requireAuth`, `requireAdmin`.
- `views/` — szablony EJS.
- `public/` — statyczne pliki (np. `styles.css`).
- `scripts/seed.js` — dane testowe.

## Funkcje i zasady dostępu

- Gość: strona główna, rejestracja, logowanie.
- Zalogowany użytkownik: własna lista wpisów, dodawanie, edycja i usuwanie **tylko** swoich wpisów.
- Administrator: dodatkowo panel `/admin` ze **wszystkimi** wpisami oraz możliwość edycji i usuwania dowolnego wpisu (te same endpointy co dla użytkownika, z kontrolą roli w kodzie).

Hasła zapisywane są jako **solony hash** (`bcrypt`).

## bcrypt a środowisko

Pakiet `bcrypt` wymaga kompilacji natywnych modułów. Jeśli instalacja się nie powiedzie, upewnij się, że masz zainstalowane narzędzia build (np. `build-essential` w Debianie). Alternatywnie można rozważyć zamianę na `bcryptjs` (czysty JavaScript) przy zachowaniu podobnego API.
