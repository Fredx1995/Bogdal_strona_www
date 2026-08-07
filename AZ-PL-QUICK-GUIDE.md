# ⚡ SZYBKI PRZEWODNIK - AZ.pl (5 minut)

## 🎯 Cel: Naprawić połączenie Supabase na serwerze AZ.pl

### Błąd który widzisz:
```
Failed to construct 'URL': Invalid URL
VITE_SUPABASE_URL: BRAK/PUSTY lub undefined
```

---

## 🚀 SZYBKA NAPRAWA (5 kroków)

### 1️⃣ Masz już projekt Supabase ✅
**Twoje dane:**
- **Project URL**: `https://zhdgkcfsduyhbqwphbsp.supabase.co`
- **anon public**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### 2️⃣ Ustaw zmienne na AZ.pl (2 min)

#### Opcja A: Panel DirectAdmin
1. **Panel AZ.pl** → **Node.js** → **Environment Variables**
2. Dodaj zmienne:
```
VITE_SUPABASE_URL = https://zhdgkcfsduyhbqwphbsp.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
```
3. **Zapisz** → **Restart aplikacji**

#### Opcja B: Plik .env
1. **Menedżer plików** → **public_html/**
2. **Nowy plik**: `.env`
3. Zawartość:
```env
VITE_SUPABASE_URL=https://zhdgkcfsduyhbqwphbsp.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
VITE_SITE_URL=https://twoja-domena.az.pl
VITE_ENVIRONMENT=production
```
4. **Zapisz** → **Restart Node.js**

### 3️⃣ Uruchom SQL (1 min)
W Supabase → **SQL Editor** wklej i uruchom pliki z `supabase/migrations/`

### 4️⃣ Utwórz konto admin (30 sek)
Supabase → **Authentication** → **Users** → **Add user**:
- **Email**: `admin@lotypodskrzydlem.pl`
- **Password**: `twoje-haslo`

---

## ✅ GOTOWE!

**Sprawdź:**
1. Odśwież stronę - błąd powinien zniknąć
2. `/admin` - panel powinien działać
3. F12 → Console - brak błędów Supabase

**W konsoli powinieneś zobaczyć:**
```
✅ Supabase połączony pomyślnie
✅ Zawartość załadowana z bazy danych Supabase
```

---

## 🆘 Jeśli nie działa:

### Nie ma Node.js w panelu?
- **Kontakt**: support@home.pl
- **Telefon**: 801 33 44 55
- Poproś o włączenie Node.js

### Błąd 500?
1. Sprawdź czy URL zaczyna się od `https://`
2. Sprawdź czy nie ma spacji w kluczach
3. Restart aplikacji w panelu

### Panel admin nie działa?
1. Sprawdź czy SQL został uruchomiony
2. Sprawdź czy konto admin zostało utworzone
3. Sprawdź Console (F12) w przeglądarce

### Błąd "Invalid URL"?
1. Sprawdź czy zmienne są ustawione w panelu
2. Sprawdź czy nie ma literówek w nazwach zmiennych
3. Sprawdź czy aplikacja została zrestartowana

---

**Kontakt techniczny**: przemekb3biznes@gmail.com

---

© 2025 Loty pod Skrzydłem