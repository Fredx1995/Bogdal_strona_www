# 🚨 SZYBKA NAPRAWA BŁĘDU SUPABASE

## Błąd który widzisz:
```
Failed to construct 'URL': Invalid URL
VITE_SUPABASE_URL: your_supabase_project_url_here
```

## ⚡ CO ZROBIĆ (5 minut):

### 1. Utwórz projekt Supabase
- Idź na https://supabase.com
- Zaloguj się → "New Project"
- Nazwa: `loty-pod-skrzydlem`
- Hasło bazy: `ustaw-bezpieczne-haslo`
- Region: Europe West
- **Czekaj 2-3 minuty na utworzenie**

### 2. Skopiuj dane
W panelu Supabase → **Settings** → **API**:
- **Project URL**: `https://abcdefgh.supabase.co`
- **anon public**: `eyJ0eXAiOiJKV1Q...` (długi klucz)

### 3. Ustaw zmienne na serwerze

**Netlify:**
```
Site settings → Environment variables → Add:
VITE_SUPABASE_URL = https://twoj-projekt.supabase.co
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Vercel:**
```
Settings → Environment Variables → Add:
VITE_SUPABASE_URL = https://twoj-projekt.supabase.co  
VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**cPanel/FTP:**
Utwórz plik `.env` w głównym katalogu:
```
VITE_SUPABASE_URL=https://twoj-projekt.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Redeploy
- **Netlify**: Trigger deploy
- **Vercel**: Redeploy  
- **cPanel**: Restart aplikacji

### 5. Uruchom SQL (później)
W Supabase → **SQL Editor** wklej zawartość plików z `supabase/migrations/`

## ✅ Gotowe!
Strona powinna działać bez błędów.

---
**Kontakt**: przemekb3biznes@gmail.com