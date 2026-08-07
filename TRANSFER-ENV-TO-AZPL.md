# 🔄 Przeniesienie konfiguracji z bolt.new na serwer az.pl

## 📋 Twoje dane Supabase

Masz już gotowe dane Supabase. Teraz musisz je skonfigurować na serwerze az.pl.

## 🎯 Krok po kroku:

### **1. Twoje dane Supabase**

Użyj tych dokładnych wartości:
```env
VITE_SUPABASE_URL=https://zhdgkcfsduyhbqwphbsp.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
```

### **2. Zaloguj się do panelu az.pl**

1. Idź na **https://panel.az.pl** lub **https://panel.home.pl**
2. Zaloguj się swoimi danymi

### **3. Znajdź sekcję Node.js (Metoda 1 - Zalecana)**

1. W panelu głównym znajdź **"Zaawansowane"** lub **"Advanced"**
2. Kliknij **"Node.js"** lub **"Node.js Apps"**
3. Znajdź swoją aplikację
4. Kliknij **"Environment Variables"** lub **"Zmienne środowiskowe"**
5. Dodaj zmienne:
   ```
   Nazwa: VITE_SUPABASE_URL  
   Wartość: https://zhdgkcfsduyhbqwphbsp.supabase.co
   
   Nazwa: VITE_SUPABASE_ANON_KEY  
   Wartość: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
   ```
6. Kliknij **"Zapisz"**
7. **Restart aplikacji**

### **4. Alternatywnie - Plik .env (Metoda 2)**

Jeśli nie ma opcji Node.js:

1. Idź do **"File Manager"** lub **"Menedżer plików"**
2. Przejdź do **`public_html/`**
3. Kliknij **"Nowy plik"** → nazwij: **`.env`**
4. Wklej zawartość:
   ```env
   VITE_SUPABASE_URL=https://zhdgkcfsduyhbqwphbsp.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
   VITE_SITE_URL=https://twoja-domena.az.pl
   VITE_ENVIRONMENT=production
   ```
5. **Zapisz plik**
6. **Restart aplikacji** w panelu Node.js

### **5. Sprawdź czy działa**

1. Odśwież stronę w przeglądarce
2. Otwórz **Narzędzia deweloperskie** (F12)
3. Sprawdź **Console** - nie powinno być błędów Supabase
4. Przetestuj panel admin: `https://twoja-domena.az.pl/admin`

**Powinieneś zobaczyć w konsoli:**
```
✅ Supabase połączony pomyślnie
✅ Zawartość załadowana z bazy danych Supabase
```

## 🚨 Jeśli nie ma Node.js w panelu:

**Skontaktuj się z supportem az.pl:**
- **Email**: support@home.pl  
- **Telefon**: 801 33 44 55
- **Poproś o włączenie Node.js** dla Twojej domeny

## ✅ Po skonfigurowaniu:

- Błąd `Failed to construct 'URL'` zniknie
- Strona załaduje się poprawnie
- Panel admin będzie dostępny
- Wszystkie funkcjonalności będą działać

## 🎯 Ważne:

**UWAGA:** Klucz API nie może zaczynać się od `https:` - użyj dokładnie tych wartości które podałem powyżej! 🔑