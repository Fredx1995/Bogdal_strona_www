# 🚀 Instrukcja wdrożenia - Loty pod Skrzydłem

## 📋 Wymagania przed wdrożeniem

### 1. Konfiguracja Supabase
- [ ] Utwórz projekt w [Supabase](https://supabase.com)
- [ ] Skopiuj URL projektu i Anon Key
- [ ] Uruchom migracje bazy danych (pliki w `supabase/migrations/`)
- [ ] Skonfiguruj Authentication (email/password)
- [ ] Utwórz konto administratora: `admin@lotypodskrzydlem.pl`

### 2. Zmienne środowiskowe
Skonfiguruj następujące zmienne w panelu hostingu:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_SITE_URL=https://lotypodskrzydlem.pl
VITE_ENVIRONMENT=production
```

## 🌐 Opcje wdrożenia

### Option 1: Netlify (Zalecane)
1. Połącz repozytorium z Netlify
2. Ustaw build command: `npm run build`
3. Ustaw publish directory: `dist`
4. Dodaj zmienne środowiskowe
5. Deploy automatycznie z każdym push

### Option 2: Vercel
1. Importuj projekt do Vercel
2. Dodaj zmienne środowiskowe
3. Deploy automatycznie

### Option 3: Tradycyjny hosting (cPanel/FTP)
1. Uruchom lokalnie: `npm run build`
2. Prześlij zawartość folderu `dist/` na serwer
3. Skopiuj plik `.htaccess` do głównego katalogu
4. Skonfiguruj zmienne środowiskowe w panelu hostingu

## 🔧 Konfiguracja po wdrożeniu

### 1. Panel administratora
- Zaloguj się na: `https://yourdomain.com/admin`
- Login: `admin@lotypodskrzydlem.pl`
- Hasło: ustaw podczas tworzenia konta w Supabase

### 2. Konfiguracja EmailJS (opcjonalne)
1. Utwórz konto w [EmailJS](https://emailjs.com)
2. Skonfiguruj service i template
3. Dodaj konfigurację w panelu admin → System Email

### 3. Testowanie funkcjonalności
- [ ] Formularz kontaktowy
- [ ] Panel administratora
- [ ] Edycja treści
- [ ] Upload mediów (jeśli skonfigurowany)
- [ ] Responsywność na urządzeniach mobilnych

## 📁 Struktura plików produkcyjnych

```
dist/
├── index.html          # Główna strona
├── assets/            # Skompilowane CSS/JS
├── vite.svg          # Favicon
└── .htaccess         # Konfiguracja Apache (jeśli potrzebna)
```

## 🔒 Bezpieczeństwo

### Nagłówki bezpieczeństwa (automatyczne)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: strict-origin-when-cross-origin

### Hasła
- Hasło dostępu do strony: można wyłączyć w panelu admin
- Hasło administratora: zmień po pierwszym logowaniu

## 🚨 Rozwiązywanie problemów

### Problem: Strona nie ładuje się
- Sprawdź czy zmienne środowiskowe są ustawione
- Sprawdź logi w panelu hostingu
- Sprawdź czy build się wykonał poprawnie

### Problem: Panel admin nie działa
- Sprawdź konfigurację Supabase
- Sprawdź czy migracje zostały uruchomione
- Sprawdź czy konto administratora zostało utworzone

### Problem: Formularz kontaktowy nie działa
- Skonfiguruj EmailJS w panelu admin
- Sprawdź czy Edge Function jest wdrożona (jeśli używana)

## 📞 Kontakt techniczny
Email: przemekb3biznes@gmail.com

---
© 2025 Loty pod Skrzydłem - Instrukcja wdrożenia