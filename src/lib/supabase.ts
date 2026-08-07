import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Initialize Supabase client
let supabaseClient: any = null;

// UWAGA: Ta walidacja została dodana dla bezpieczeństwa produkcji
// Wcześniej aplikacja działała bez Supabase, używając tylko lokalnych danych

// Walidacja zmiennych środowiskowych
const isValidUrl = (url: string) => {
  try {
    if (!url || url.trim() === '') return false;
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const isPlaceholder = (value: string) => {
  return !value || 
         value.trim() === '' ||
         value.includes('your_supabase') || 
         value.includes('TWOJ-PROJEKT') ||
         value.includes('TWOJ_ANON_KEY') ||
         value.includes('placeholder') ||
         value === 'undefined' ||
         value === 'null' ||
         value.length < 10; // Too short to be valid
};

// Inicjalizacja Supabase
const initializeSupabase = () => {
  console.log('🔍 Debug: Sprawdzanie zmiennych środowiskowych...');
  console.log('🔍 Debug: VITE_SUPABASE_URL =', supabaseUrl || 'BRAK/PUSTY');
  console.log('🔍 Debug: VITE_SUPABASE_ANON_KEY =', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'BRAK/PUSTY');
  console.log('🔍 Debug: Environment =', import.meta.env.MODE);
  console.log('🔍 Debug: All env vars =', Object.keys(import.meta.env).filter(key => key.startsWith('VITE_')));
  
  // Sprawdź czy zmienne są skonfigurowane
  if (!supabaseUrl || !supabaseAnonKey || isPlaceholder(supabaseUrl) || isPlaceholder(supabaseAnonKey)) {
    console.warn('📄 Supabase nie jest skonfigurowany - używam trybu demo');
    console.warn('💡 Aby połączyć z bazą danych, skonfiguruj zmienne środowiskowe:');
    console.warn('   - VITE_SUPABASE_URL (np. https://abc123.supabase.co)');
    console.warn('   - VITE_SUPABASE_ANON_KEY (długi klucz zaczynający się od eyJ...)');
    console.warn('🔍 Hosting: Sprawdź czy zmienne są ustawione w panelu hostingu');
    console.warn('🔍 Problem z konfiguracją:');
    if (!supabaseUrl) console.warn('   ❌ VITE_SUPABASE_URL nie jest ustawiony');
    if (!supabaseAnonKey) console.warn('   ❌ VITE_SUPABASE_ANON_KEY nie jest ustawiony');
    if (supabaseUrl && isPlaceholder(supabaseUrl)) console.warn('   ❌ VITE_SUPABASE_URL zawiera placeholder');
    if (supabaseAnonKey && isPlaceholder(supabaseAnonKey)) console.warn('   ❌ VITE_SUPABASE_ANON_KEY zawiera placeholder');
    return null;
  }

  // Walidacja URL
  if (!isValidUrl(supabaseUrl)) {
    console.error('❌ Nieprawidłowy URL Supabase:', supabaseUrl);
    console.error('💡 URL powinien wyglądać tak: https://twojprojekt.supabase.co');
    console.error('🔍 Twój URL:', supabaseUrl);
    return null;
  }

  // Walidacja klucza API
  if (!supabaseAnonKey.startsWith('eyJ')) {
    console.error('❌ Nieprawidłowy format klucza API Supabase');
    console.error('💡 Klucz powinien zaczynać się od "eyJ" i być bardzo długi');
    console.error('🔍 Twój klucz zaczyna się od:', supabaseAnonKey.substring(0, 10));
    console.error('🔍 Długość klucza:', supabaseAnonKey.length, 'znaków');
    return null;
  }

  try {
    const client = createClient(supabaseUrl, supabaseAnonKey);
    console.log('✅ Supabase połączony pomyślnie');
    console.log('🔗 URL:', supabaseUrl.substring(0, 50) + '...');
    console.log('🔑 Klucz:', `${supabaseAnonKey.substring(0, 30)}...`);
    return client;
  } catch (error) {
    console.error('⚠️ Błąd inicjalizacji Supabase:', error);
    return null;
  }
};

// Inicjalizuj klienta
supabaseClient = initializeSupabase();

export const supabase = supabaseClient;

// Types for our database
export interface SiteContent {
  hero: {
    title: string;
    subtitle: string;
    videoUrl: string;
  };
  branding?: {
    logoUrl?: string;
    showLogo?: boolean;
    companyName?: string;
  };
  stats: Array<{
    number: string;
    label: string;
    icon: string;
  }>;
  services: Array<{
    title: string;
    description: string;
    features: string[];
    badge: string;
    image: string;
  }>;
  testimonials: Array<{
    name: string;
    text: string;
    rating: number;
    image: string;
  }>;
  pricing: Array<{
    title: string;
    price: string;
    duration: string;
    features: string[];
    popular?: boolean;
    premium?: boolean;
  }>;
  faq: Array<{
    question: string;
    answer: string;
  }>;
  contact: {
    phone: string;
    email: string;
    location: string;
    hours: string;
    form?: {
      fields?: {
        firstName?: { label?: string; placeholder?: string; required?: boolean };
        lastName?: { label?: string; placeholder?: string; required?: boolean };
        phone?: { label?: string; placeholder?: string; required?: boolean };
        email?: { label?: string; placeholder?: string; required?: boolean };
        flightDate?: { label?: string; placeholder?: string; required?: boolean };
        package?: { label?: string; placeholder?: string; required?: boolean };
        message?: { label?: string; placeholder?: string; required?: boolean };
      };
      submitButton?: string;
    };
  };
  settings: {
    callPhone: string;
    sitePassword?: string;
    sitePasswordEnabled?: boolean;
    statsEnabled?: boolean;
    emailjs?: {
      serviceId: string;
      templateId: string;
      publicKey: string;
      enabled: boolean;
    };
    socialMedia: {
      facebook: string;
      instagram: string;
      whatsapp: string;
      tiktok: string;
    };
  };
  organization?: {
    content: string;
    lastUpdated: string;
  };
  gallery: string[];
}

export interface DatabaseRow {
  id: string;
  content: SiteContent;
  updated_at: string;
  updated_by: string;
}

// Database functions
export const getSiteContent = async (): Promise<SiteContent | null> => {
  try {
    // Jeśli Supabase nie jest skonfigurowany, zwróć null (będą użyte domyślne dane)
    if (!supabase) {
      console.warn('📄 Tryb demo - używam domyślnych danych');
      return null;
    }

    console.log('🔍 Pobieranie zawartości z bazy danych Supabase...');
    
    const { data, error } = await supabase
      .from('site_content')
      .select('content')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('❌ Błąd pobierania danych:', error.message);
      
      if (error.message.includes('Invalid API key') || error.message.includes('JWT')) {
        console.error('🔑 Nieprawidłowy klucz API Supabase');
        console.error('💡 Sprawdź konfigurację VITE_SUPABASE_ANON_KEY');
      } else if (error.message.includes('relation') || error.message.includes('site_content')) {
        console.error('🗄️ Tabela site_content nie istnieje');
        console.error('💡 Uruchom migracje SQL z folderu supabase/migrations/');
      } else {
        console.error('🗄️ Błąd bazy danych:', error.message);
      }
      
      console.warn('📄 Używam domyślnych danych (tryb demo)');
      return null;
    }

    if (data?.content) {
      console.log('✅ Zawartość załadowana z bazy danych Supabase');
      console.log('📊 Ostatnia aktualizacja:', new Date().toLocaleString());
      return data.content;
    } else {
      console.warn('📄 Brak danych w bazie - używam domyślnych');
      console.warn('💡 Możesz dodać dane przez panel admin (/admin)');
      return null;
    }
  } catch (error) {
    console.error('⚠️ Nieoczekiwany błąd:', error);
    console.warn('📄 Używam domyślnych danych (tryb demo)');
    return null;
  }
};

export const updateSiteContent = async (content: SiteContent): Promise<boolean> => {
  try {
    // Sprawdź czy Supabase jest dostępny
    if (!supabase) {
      console.warn('⚠️ Nie można zapisać - Supabase nie jest skonfigurowany');
      console.log('💡 Skonfiguruj zmienne środowiskowe aby włączyć zapisywanie');
      return false;
    }

    console.log('🔄 Zapisywanie do bazy danych...');
    
    // First, try to get existing content
    const { data: existingData } = await supabase
      .from('site_content')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (existingData) {
      // Update existing record
      const { error } = await supabase
        .from('site_content')
        .update({
          content,
          updated_at: new Date().toISOString(),
          updated_by: 'admin'
        })
        .eq('id', existingData.id);

      if (error) {
        console.error('❌ Błąd aktualizacji zawartości:', error.message);
        return false;
      }
      
      console.log('✅ Zawartość zaktualizowana w bazie danych');
    } else {
      // Insert new record
      const { error } = await supabase
        .from('site_content')
        .insert({
          content,
          updated_by: 'admin'
        });

      if (error) {
        console.error('❌ Błąd dodawania zawartości:', error.message);
        return false;
      }
      
      console.log('✅ Nowa zawartość dodana do bazy danych');
    }

    return true;
  } catch (error) {
    console.error('❌ Nieoczekiwany błąd podczas zapisywania:', error);
    return false;
  }
};

// Test database connection
export const testDatabaseConnection = async (): Promise<boolean> => {
  try {
    if (!supabase) {
      console.warn('📄 Supabase nie jest skonfigurowany - tryb demo');
      return false;
    }

    console.log('🔍 Testuję połączenie z bazą danych Supabase...');
    
    const { data, error } = await supabase
      .from('site_content')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('❌ Błąd połączenia z bazą danych:', error.message);
      
      if (error.message.includes('Invalid API key') || error.message.includes('JWT')) {
        console.error('🔑 Problem z kluczem API:');
        console.error('   1. Sprawdź czy klucz jest poprawny w panelu Supabase');
        console.error('   2. Idź do Settings → API → anon public key');
        console.error('   3. Skopiuj cały klucz (powinien być bardzo długi)');
      } else if (error.message.includes('relation') || error.message.includes('does not exist')) {
        console.error('🗄️ Problem z tabelami w bazie danych:');
        console.error('   1. Uruchom migracje SQL z folderu supabase/migrations/');
        console.error('   2. W panelu Supabase idź do SQL Editor');
        console.error('   3. Skopiuj i uruchom każdy plik .sql');
      } else if (error.message.includes('permission') || error.message.includes('RLS')) {
        console.error('🔒 Problem z uprawnieniami (RLS):');
        console.error('   1. Sprawdź polityki RLS w panelu Supabase');
        console.error('   2. Tabela site_content powinna mieć polityki odczytu');
      }
      
      console.warn('📄 Aplikacja przełącza się na tryb demo');
      return false;
    }
    
    console.log('✅ Połączenie z bazą danych udane');
    console.log('📊 Znaleziono rekordów:', data?.length || 0);
    return true;
  } catch (error) {
    console.error('⚠️ Nieoczekiwany błąd połączenia:', error);
    console.warn('📄 Aplikacja przełącza się na tryb demo');
    return false;
  }
};

// Default content for fallback
export const defaultSiteContent: SiteContent = {
  hero: {
    title: "Pod Skrzydłem",
    subtitle: "Kup lot motoparalotnią – wyjątkowa przygoda czeka!",
    videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  },
  branding: {
    logoUrl: "",
    showLogo: false,
    companyName: "Pod Skrzydłem"
  },
  stats: [
    {
      number: "500+",
      label: "Zadowolonych klientów",
      icon: "Users"
    },
    {
      number: "15",
      label: "Lat doświadczenia",
      icon: "Trophy"
    },
    {
      number: "1000+",
      label: "Godzin w powietrzu",
      icon: "Clock"
    },
    {
      number: "100%",
      label: "Bezpieczeństwo",
      icon: "Shield"
    }
  ],
  services: [
    {
      title: "Loty tandemowe",
      description: "Przeżyj niezapomnianą przygodę z doświadczonym pilotem. Idealny wybór dla początkujących, którzy chcą poczuć magię lotu bez konieczności przechodzenia długiego szkolenia.",
      features: [
        "Lot z doświadczonym instruktorem",
        "Pełne wyposażenie w cenie",
        "Zdjęcia i nagranie lotu",
        "Certyfikat uczestnictwa",
        "Transport na miejsce startu"
      ],
      badge: "Najpopularniejsze",
      image: "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      title: "Kurs podstawowy",
      description: "Kompleksowe szkolenie paralotniowe od podstaw. Naucz się latać samodzielnie pod okiem certyfikowanych instruktorów w bezpiecznym środowisku.",
      features: [
        "Teoria lotu i meteorologia",
        "Praktyczne ćwiczenia naziemne",
        "Pierwsze loty z instruktorem",
        "Samodzielne loty pod nadzorem",
        "Certyfikat pilota paralotniowego"
      ],
      badge: "Dla początkujących",
      image: "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      title: "Kurs zaawansowany",
      description: "Rozwiń swoje umiejętności pilotażu. Termiki, loty długodystansowe, akrobacje i zaawansowane techniki pilotażu dla doświadczonych pilotów.",
      features: [
        "Zaawansowane techniki pilotażu",
        "Loty termiczne i długodystansowe",
        "Podstawy akrobacji",
        "Meteorologia zaawansowana",
        "Certyfikat pilota zaawansowanego"
      ],
      badge: "Dla zaawansowanych",
      image: "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
    }
  ],
  testimonials: [
    {
      name: "Anna Kowalska",
      text: "Niesamowite przeżycie! Instruktor był bardzo profesjonalny i czułam się całkowicie bezpiecznie. Widoki były przepiękne, a cała organizacja na najwyższym poziomie.",
      rating: 5,
      image: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150"
    },
    {
      name: "Piotr Nowak",
      text: "Kurs podstawowy przekroczył moje oczekiwania. Instruktorzy cierpliwie tłumaczyli każdy szczegół, a ja czuję się teraz pewnie w powietrzu. Polecam każdemu!",
      rating: 5,
      image: "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150"
    },
    {
      name: "Magdalena Wiśniewska",
      text: "Lot tandemowy to była najlepsza decyzja! Adrenalina, piękne widoki i profesjonalna obsługa. Na pewno wrócę na kurs podstawowy.",
      rating: 5,
      image: "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150"
    }
  ],
  pricing: [
    {
      title: "Lot tandemowy",
      price: "350 zł",
      duration: "20-30 min",
      features: [
        "Lot z instruktorem",
        "Pełne wyposażenie",
        "Instruktaż przed lotem",
        "Zdjęcia z lotu",
        "Certyfikat uczestnictwa"
      ],
      popular: true
    },
    {
      title: "Kurs podstawowy",
      price: "1200 zł",
      duration: "5 dni",
      features: [
        "Teoria i praktyka",
        "Wyposażenie na czas kursu",
        "Certyfikowany instruktor",
        "Materiały szkoleniowe",
        "Certyfikat pilota",
        "Wsparcie po kursie"
      ]
    },
    {
      title: "Kurs zaawansowany",
      price: "800 zł",
      duration: "3 dni",
      features: [
        "Zaawansowane techniki",
        "Loty termiczne",
        "Akrobacje podstawowe",
        "Meteorologia zaawansowana",
        "Certyfikat zaawansowany"
      ],
      premium: true
    }
  ],
  faq: [
    {
      question: "Czy lot tandemowy jest bezpieczny?",
      answer: "Tak, loty tandemowe są bardzo bezpieczne. Używamy tylko certyfikowanego sprzętu, a nasi instruktorzy mają wieloletnie doświadczenie i aktualne licencje."
    },
    {
      question: "Jaka jest minimalna waga do lotu?",
      answer: "Minimalna waga to 40 kg, maksymalna 120 kg. Jeśli masz wątpliwości co do swojej wagi, skontaktuj się z nami przed rezerwacją."
    },
    {
      question: "Co się dzieje w przypadku złej pogody?",
      answer: "Bezpieczeństwo jest najważniejsze. W przypadku niesprzyjających warunków pogodowych, lot zostanie przełożony na inny termin bez dodatkowych kosztów."
    },
    {
      question: "Czy potrzebuję jakiegoś doświadczenia?",
      answer: "Do lotu tandemowego nie potrzebujesz żadnego doświadczenia. Instruktor kontroluje cały lot, a Ty po prostu cieszysz się widokami."
    },
    {
      question: "Jak długo trwa lot?",
      answer: "Lot tandemowy trwa zwykle 20-30 minut, ale cały proces wraz z instruktażem i przygotowaniem zajmuje około 2-3 godzin."
    }
  ],
  contact: {
    phone: "537 358 265",
    email: "kontakt@lotypodskrzydlem.pl",
    location: "Beskidy, Polska",
    hours: "9:00 - 18:00 (codziennie)"
  },
  settings: {
    callPhone: "537358265",
    statsEnabled: true,
    emailjs: {
      serviceId: '',
      templateId: '',
      publicKey: '',
      enabled: false
    },
    socialMedia: {
      facebook: "https://facebook.com/lotypodskrzydlem",
      instagram: "https://instagram.com/lotypodskrzydlem",
      whatsapp: "48537358265",
      tiktok: "https://tiktok.com/@lotypodskrzydlem"
    }
  },
  organization: {
    content: `# Informacje o organizacji

## O nas
Loty pod Skrzydłem to profesjonalna szkoła paralotniowa działająca w Beskidach.

## Nasza misja
Zapewniamy bezpieczne i niezapomniane doświadczenia lotnicze.`,
    lastUpdated: new Date().toISOString()
  },
  gallery: [
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800",
    "https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800"
  ]
};