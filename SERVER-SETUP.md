# 🚨 BŁĄD KONFIGURACJI SUPABASE - INSTRUKCJA NAPRAWY

## Problem
Widzisz błąd: `Failed to construct 'URL': Invalid URL` - oznacza to, że zmienne środowiskowe Supabase nie zostały skonfigurowane na serwerze.

## ⚡ SZYBKA NAPRAWA

### Krok 1: Utwórz projekt Supabase
1. Idź na https://supabase.com
2. Zaloguj się lub utwórz konto
3. Kliknij "New Project"
4. Wybierz organizację i nazwij projekt (np. "loty-pod-skrzydlem")
5. Ustaw hasło bazy danych (zapisz je!)
6. Wybierz region (Europe West - Ireland)
7. Kliknij "Create new project"

### Krok 2: Pobierz dane konfiguracyjne
1. W panelu Supabase idź do **Settings** → **API**
2. Skopiuj:
   - **Project URL** (np. `https://abcdefgh.supabase.co`)
   - **anon public key** (długi klucz zaczynający się od `eyJ...`)

### Krok 3: Skonfiguruj zmienne na serwerze

#### A) Netlify:
1. Idź do **Site settings** → **Environment variables**
2. Dodaj zmienne:
   ```
   VITE_SUPABASE_URL = https://twoj-projekt.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Kliknij **Deploy** → **Trigger deploy**

#### B) Vercel:
1. Idź do **Settings** → **Environment Variables**
2. Dodaj zmienne:
   ```
   VITE_SUPABASE_URL = https://twoj-projekt.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Redeploy projekt

#### C) Tradycyjny hosting (cPanel):
1. W panelu hostingu znajdź **Environment Variables** lub **Node.js**
2. Dodaj zmienne lub utwórz plik `.env`:
   ```
   VITE_SUPABASE_URL=https://twoj-projekt.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Krok 4: Uruchom migracje bazy danych
1. W panelu Supabase idź do **SQL Editor**
2. Skopiuj i uruchom zawartość plików z folderu `supabase/migrations/`:
   - `20250805104316_sparkling_harbor.sql`
   - `20250805214439_shrill_dream.sql` 
   - `20250805215212_broken_fog.sql`
   - `20250805220300_muddy_sun.sql`

### Krok 5: Utwórz konto administratora
1. W panelu Supabase idź do **Authentication** → **Users**
2. Kliknij **Add user**
3. Email: `admin@lotypodskrzydlem.pl`
4. Hasło: Ustaw bezpieczne hasło (min. 6 znaków)
5. Kliknij **Create user**

## ✅ Sprawdzenie
Po skonfigurowaniu:
1. Odśwież stronę
2. Nie powinno być błędów w konsoli
3. Strona powinna się załadować
4. Panel admin powinien działać pod `/admin`

## 🆘 Jeśli nadal nie działa:

### Sprawdź w konsoli przeglądarki (F12):
- Czy zmienne są prawidłowo ustawione
- Czy nie ma błędów CORS
- Czy URL Supabase jest prawidłowy

### Typowe błędy:
- **URL bez https://**: Musi zaczynać się od `https://`
- **Błędny klucz**: Sprawdź czy skopiowałeś **anon public** (nie service_role)
- **Cache**: Wyczyść cache przeglądarki (Ctrl+F5)

## 📞 Kontakt techniczny
Email: przemekb3biznes@gmail.com

---
© 2025 Loty pod Skrzydłem