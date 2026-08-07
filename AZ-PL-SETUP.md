# 🚀 Konfiguracja zmiennych środowiskowych na serwerze AZ.pl (home.pl)

## 📋 Wymagania wstępne

### 1. Utwórz projekt Supabase
1. Idź na https://supabase.com
2. Zaloguj się lub utwórz konto
3. Kliknij **"New Project"**
4. Wybierz organizację i nazwij projekt: `loty-pod-skrzydlem`
5. Ustaw hasło bazy danych (zapisz je!)
6. Wybierz region: **Europe West (Ireland)**
7. Kliknij **"Create new project"**
8. **Czekaj 2-3 minuty** na utworzenie projektu

### 2. Pobierz dane konfiguracyjne
1. W panelu Supabase idź do **Settings** → **API**
2. Skopiuj:
   - **Project URL** (np. `https://abcdefghijk.supabase.co`)
   - **anon public key** (długi klucz zaczynający się od `eyJ...`)

---

## ⚙️ Konfiguracja na serwerze AZ.pl

### Metoda 1: Panel DirectAdmin (Zalecana)

#### Krok 1: Zaloguj się do panelu
1. Idź na `https://panel.az.pl` lub `https://panel.home.pl`
2. Zaloguj się swoimi danymi

#### Krok 2: Znajdź sekcję Node.js
1. W panelu głównym znajdź sekcję **"Zaawansowane"** lub **"Advanced"**
2. Kliknij **"Node.js"** lub **"Node.js Apps"**
3. Jeśli nie ma takiej opcji, sprawdź sekcję **"Aplikacje"** lub **"Applications"**

#### Krok 3: Konfiguracja zmiennych
1. Znajdź swoją aplikację lub utwórz nową
2. Kliknij **"Environment Variables"** lub **"Zmienne środowiskowe"**
3. Dodaj następujące zmienne:

```
VITE_SUPABASE_URL = https://twoj-projekt.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_SITE_URL = https://twoja-domena.az.pl
VITE_ENVIRONMENT = production
```

4. Kliknij **"Zapisz"** lub **"Save"**
5. **Restart aplikacji** (przycisk Restart)

### Metoda 2: Plik .env (Alternatywna)

#### Krok 1: Menedżer plików
1. W panelu DirectAdmin idź do **"File Manager"** lub **"Menedżer plików"**
2. Przejdź do głównego katalogu swojej domeny (np. `public_html/`)

#### Krok 2: Utwórz plik .env
1. Kliknij **"Nowy plik"** lub **"New File"**
2. Nazwij plik: `.env`
3. Wklej następującą zawartość:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://twoj-projekt.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Site Configuration  
VITE_SITE_URL=https://twoja-domena.az.pl
VITE_ENVIRONMENT=production

# EmailJS (opcjonalne)
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

4. **Zapisz plik**
5. **Restart aplikacji** w panelu Node.js

### Metoda 3: SSH/Terminal (Dla zaawansowanych)

Jeśli masz dostęp SSH:

```bash
# Przejdź do katalogu aplikacji
cd /home/twoja-nazwa/domains/twoja-domena.az.pl/public_html

# Utwórz plik .env
nano .env

# Wklej konfigurację i zapisz (Ctrl+X, Y, Enter)

# Restart aplikacji
pm2 restart all
# lub
systemctl restart nodejs
```

---

## 🔧 Konfiguracja bazy danych Supabase

### 1. Uruchom migracje SQL
1. W panelu Supabase idź do **SQL Editor**
2. Skopiuj i uruchom zawartość każdego pliku z folderu `supabase/migrations/`:
   - `20250805104316_sparkling_harbor.sql`
   - `20250805214439_shrill_dream.sql` 
   - `20250805215212_broken_fog.sql`
   - `20250805220300_muddy_sun.sql`
3. Kliknij **"Run"** dla każdego pliku

### 2. Utwórz konto administratora
1. W panelu Supabase idź do **Authentication** → **Users**
2. Kliknij **"Add user"**
3. **Email**: `admin@lotypodskrzydlem.pl`
4. **Password**: Ustaw bezpieczne hasło (min. 6 znaków)
5. Kliknij **"Create user"**

---

## ✅ Sprawdzenie konfiguracji

### 1. Test strony
1. Odśwież stronę w przeglądarce
2. Otwórz **Narzędzia deweloperskie** (F12)
3. Sprawdź **Console** - nie powinno być błędów Supabase
4. Strona powinna się załadować bez problemów

### 2. Test panelu admin
1. Idź na `https://twoja-domena.az.pl/admin`
2. Zaloguj się danymi:
   - **Email**: `admin@lotypodskrzydlem.pl`
   - **Hasło**: hasło ustawione w Supabase
3. Panel powinien się otworzyć bez błędów

---

## 🚨 Rozwiązywanie problemów

### Problem: "Nie mogę znaleźć Node.js w panelu"
**Rozwiązanie:**
- Sprawdź czy masz włączoną obsługę Node.js w pakiecie
- Skontaktuj się z supportem AZ.pl: support@home.pl
- Poproś o włączenie Node.js dla Twojej domeny

### Problem: "Zmienne się nie zapisują"
**Rozwiązanie:**
1. Sprawdź czy plik `.env` jest w głównym katalogu
2. Upewnij się że nie ma spacji wokół znaku `=`
3. Restart aplikacji w panelu
4. Wyczyść cache przeglądarki (Ctrl+F5)

### Problem: "Błąd 500 po dodaniu zmiennych"
**Rozwiązanie:**
1. Sprawdź logi błędów w panelu DirectAdmin
2. Upewnij się że URL Supabase zaczyna się od `https://`
3. Sprawdź czy klucz Supabase nie zawiera spacji na końcu
4. Restart serwera Node.js

### Problem: "Panel admin nie działa"
**Rozwiązanie:**
1. Sprawdź czy migracje SQL zostały uruchomione
2. Sprawdź czy konto admin zostało utworzone
3. Sprawdź logi w konsoli przeglądarki (F12)

---

## 📞 Kontakt techniczny

**W przypadku problemów:**
- **Email**: przemekb3biznes@gmail.com
- **Support AZ.pl**: support@home.pl
- **Telefon AZ.pl**: 801 33 44 55

---

## 📝 Przykład kompletnej konfiguracji

```env
# ✅ PRZYKŁAD PRAWIDŁOWEJ KONFIGURACJI
VITE_SUPABASE_URL=https://abcdefghijk.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprc3VwYWJhc2UiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0MjU0MjQwMCwiZXhwIjoxOTU4MTE4NDAwfQ.example-key-here
VITE_SITE_URL=https://lotypodskrzydlem.az.pl
VITE_ENVIRONMENT=production
```

**UWAGA**: Zastąp `abcdefghijk` i klucz prawdziwymi wartościami z Twojego projektu Supabase!

---

© 2025 Loty pod Skrzydłem - Instrukcja konfiguracji serwera AZ.pl