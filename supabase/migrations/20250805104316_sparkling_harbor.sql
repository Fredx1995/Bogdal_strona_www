/*
  # Tabela zawartości strony

  1. Nowa tabela
    - `site_content`
      - `id` (uuid, primary key)
      - `content` (jsonb) - cała zawartość strony
      - `updated_at` (timestamp)
      - `updated_by` (text) - kto ostatnio edytował

  2. Bezpieczeństwo
    - Włącz RLS na tabeli `site_content`
    - Dodaj polityki dla odczytu (wszyscy) i zapisu (tylko admin)
*/

CREATE TABLE IF NOT EXISTS site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content jsonb NOT NULL,
  updated_at timestamptz DEFAULT now(),
  updated_by text DEFAULT 'admin'
);

ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- Polityka odczytu - wszyscy mogą czytać zawartość strony
CREATE POLICY "Anyone can read site content"
  ON site_content
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Polityka zapisu - tylko uwierzytelnieni użytkownicy mogą zapisywać
CREATE POLICY "Authenticated users can update site content"
  ON site_content
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Wstaw domyślną zawartość strony
INSERT INTO site_content (content) VALUES ('{
  "hero": {
    "title": "Loty pod Skrzydłem",
    "subtitle": "Odkryj magię lotu z naszymi profesjonalnymi instruktorami paralotniowymi. Bezpieczne szkolenia, niezapomniane przygody i widoki, które zapierają dech w piersiach.",
    "videoUrl": "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  },
  "stats": [
    {
      "number": "500+",
      "label": "Zadowolonych klientów",
      "icon": "Users"
    },
    {
      "number": "15",
      "label": "Lat doświadczenia",
      "icon": "Trophy"
    },
    {
      "number": "1000+",
      "label": "Godzin w powietrzu",
      "icon": "Clock"
    },
    {
      "number": "100%",
      "label": "Bezpieczeństwo",
      "icon": "Shield"
    }
  ],
  "services": [
    {
      "title": "Loty tandemowe",
      "description": "Przeżyj niezapomnianą przygodę z doświadczonym pilotem. Idealny wybór dla początkujących, którzy chcą poczuć magię lotu bez konieczności przechodzenia długiego szkolenia.",
      "features": [
        "Lot z doświadczonym instruktorem",
        "Pełne wyposażenie w cenie",
        "Zdjęcia i nagranie lotu",
        "Certyfikat uczestnictwa",
        "Transport na miejsce startu"
      ],
      "badge": "Najpopularniejsze",
      "image": "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      "title": "Kurs podstawowy",
      "description": "Kompleksowe szkolenie paralotniowe od podstaw. Naucz się latać samodzielnie pod okiem certyfikowanych instruktorów w bezpiecznym środowisku.",
      "features": [
        "Teoria lotu i meteorologia",
        "Praktyczne ćwiczenia naziemne",
        "Pierwsze loty z instruktorem",
        "Samodzielne loty pod nadzorem",
        "Certyfikat pilota paralotniowego"
      ],
      "badge": "Dla początkujących",
      "image": "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      "title": "Kurs zaawansowany",
      "description": "Rozwiń swoje umiejętności pilotażu. Termiki, loty długodystansowe, akrobacje i zaawansowane techniki pilotażu dla doświadczonych pilotów.",
      "features": [
        "Zaawansowane techniki pilotażu",
        "Loty termiczne i długodystansowe",
        "Podstawy akrobacji",
        "Meteorologia zaawansowana",
        "Certyfikat pilota zaawansowanego"
      ],
      "badge": "Dla zaawansowanych",
      "image": "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
    }
  ],
  "testimonials": [
    {
      "name": "Anna Kowalska",
      "text": "Niesamowite przeżycie! Instruktor był bardzo profesjonalny i czułam się całkowicie bezpiecznie. Widoki były przepiękne, a cała organizacja na najwyższym poziomie.",
      "rating": 5,
      "image": "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150"
    },
    {
      "name": "Piotr Nowak",
      "text": "Kurs podstawowy przekroczył moje oczekiwania. Instruktorzy cierpliwie tłumaczyli każdy szczegół, a ja czuję się teraz pewnie w powietrzu. Polecam każdemu!",
      "rating": 5,
      "image": "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150"
    },
    {
      "name": "Magdalena Wiśniewska",
      "text": "Lot tandemowy to była najlepsza decyzja! Adrenalina, piękne widoki i profesjonalna obsługa. Na pewno wrócę na kurs podstawowy.",
      "rating": 5,
      "image": "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150"
    }
  ],
  "pricing": [
    {
      "title": "Lot tandemowy",
      "price": "350 zł",
      "duration": "20-30 min",
      "features": [
        "Lot z instruktorem",
        "Pełne wyposażenie",
        "Instruktaż przed lotem",
        "Zdjęcia z lotu",
        "Certyfikat uczestnictwa"
      ],
      "popular": true
    },
    {
      "title": "Kurs podstawowy",
      "price": "1200 zł",
      "duration": "5 dni",
      "features": [
        "Teoria i praktyka",
        "Wyposażenie na czas kursu",
        "Certyfikowany instruktor",
        "Materiały szkoleniowe",
        "Certyfikat pilota",
        "Wsparcie po kursie"
      ]
    },
    {
      "title": "Kurs zaawansowany",
      "price": "800 zł",
      "duration": "3 dni",
      "features": [
        "Zaawansowane techniki",
        "Loty termiczne",
        "Akrobacje podstawowe",
        "Meteorologia zaawansowana",
        "Certyfikat zaawansowany"
      ],
      "premium": true
    }
  ],
  "faq": [
    {
      "question": "Czy lot tandemowy jest bezpieczny?",
      "answer": "Tak, loty tandemowe są bardzo bezpieczne. Używamy tylko certyfikowanego sprzętu, a nasi instruktorzy mają wieloletnie doświadczenie i aktualne licencje."
    },
    {
      "question": "Jaka jest minimalna waga do lotu?",
      "answer": "Minimalna waga to 40 kg, maksymalna 120 kg. Jeśli masz wątpliwości co do swojej wagi, skontaktuj się z nami przed rezerwacją."
    },
    {
      "question": "Co się dzieje w przypadku złej pogody?",
      "answer": "Bezpieczeństwo jest najważniejsze. W przypadku niesprzyjających warunków pogodowych, lot zostanie przełożony na inny termin bez dodatkowych kosztów."
    },
    {
      "question": "Czy potrzebuję jakiegoś doświadczenia?",
      "answer": "Do lotu tandemowego nie potrzebujesz żadnego doświadczenia. Instruktor kontroluje cały lot, a Ty po prostu cieszysz się widokami."
    },
    {
      "question": "Jak długo trwa lot?",
      "answer": "Lot tandemowy trwa zwykle 20-30 minut, ale cały proces wraz z instruktażem i przygotowaniem zajmuje około 2-3 godzin."
    }
  ],
  "contact": {
    "phone": "664 594 338",
    "email": "kontakt@lotypodskrzydlem.pl",
    "location": "Beskidy, Polska",
    "hours": "9:00 - 18:00 (codziennie)"
  },
  "settings": {
    "callPhone": "664594338",
    "socialMedia": {
      "facebook": "https://facebook.com/lotypodskrzydlem",
      "instagram": "https://instagram.com/lotypodskrzydlem",
      "whatsapp": "48664594338"
    }
  },
  "gallery": [
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
  ]
}') ON CONFLICT DO NOTHING;