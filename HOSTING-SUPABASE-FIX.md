# 🚨 NAPRAWA POŁĄCZENIA SUPABASE NA HOSTINGU

## 🔍 Diagnoza problemu

Jeśli widzisz błąd `Failed to construct 'URL': Invalid URL` na hostingu, problem jest z konfiguracją zmiennych środowiskowych.

## ✅ ROZWIĄZANIE KROK PO KROK:

### **1. Sprawdź zmienne w konsoli przeglądarki (F12)**

Otwórz stronę i sprawdź w konsoli:
```
🔍 Debug: VITE_SUPABASE_URL = ?
🔍 Debug: VITE_SUPABASE_ANON_KEY = ?
```

### **2. Jeśli zmienne są BRAK/PUSTY - skonfiguruj na hostingu:**

#### **NETLIFY:**
1. **Site Settings** → **Environment Variables**
2. **Dodaj zmienne:**
   ```
   VITE_SUPABASE_URL = https://zhdgkcfsduyhbqwphbsp.supabase.co
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
   ```
3. **Deploy** → **Trigger Deploy**

#### **VERCEL:**
1. **Settings** → **Environment Variables**
2. **Dodaj te same zmienne**
3. **Redeploy**

#### **TRADYCYJNY HOSTING (cPanel/DirectAdmin):**
1. **Panel hostingu** → **Environment Variables** lub **Node.js**
2. **Dodaj zmienne** lub utwórz plik `.env`:
   ```env
   VITE_SUPABASE_URL=https://zhdgkcfsduyhbqwphbsp.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZGdrY2ZzZHV5aGJxd3BoYnNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzOTExOTMsImV4cCI6MjA2OTk2NzE5M30.F_9tY2-30MZ-nnTobU6Q0E2C-orRPdAxAJ6xFVfiRoI
   ```
3. **Restart aplikacji**

### **3. Sprawdź czy Supabase projekt działa:**

1. **Idź na https://supabase.com**
2. **Sprawdź czy projekt `zhdgkcfsduyhbqwphbsp` istnieje**
3. **Settings** → **API** → sprawdź czy URL i klucz są poprawne

### **4. Uruchom migracje SQL (jeśli potrzebne):**

W panelu Supabase → **SQL Editor** uruchom pliki z `supabase/migrations/`:
- `20250805104316_sparkling_harbor.sql`
- `20250805214439_shrill_dream.sql`
- `20250805215212_broken_fog.sql`
- `20250805220300_muddy_sun.sql`

### **5. Utwórz konto admin:**

**Authentication** → **Users** → **Add user**:
- **Email**: `admin@lotypodskrzydlem.pl`
- **Password**: `twoje-bezpieczne-haslo`

## 🔧 SPRAWDZENIE PO NAPRAWIE:

1. **Odśwież stronę** (Ctrl+F5)
2. **Sprawdź konsolę** - powinno być:
   ```
   ✅ Supabase połączony pomyślnie
   ✅ Zawartość załadowana z bazy danych Supabase
   ```
3. **Test panelu admin**: `/admin`

## 🆘 JEŚLI NADAL NIE DZIAŁA:

### **Błąd CORS:**
- Sprawdź czy URL Supabase jest poprawny
- Sprawdź czy projekt nie jest wstrzymany

### **Błąd 401/403:**
- Sprawdź czy klucz API jest poprawny
- Sprawdź polityki RLS w Supabase

### **Błąd tabeli:**
- Uruchom migracje SQL
- Sprawdź czy tabela `site_content` istnieje

## 📞 KONTAKT TECHNICZNY:
Email: przemekb3biznes@gmail.com

---
© 2025 Pod Skrzydłem - Instrukcja naprawy Supabase