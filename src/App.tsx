import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Phone, Menu, X, Wind, Facebook, Instagram, MessageCircle, Users, Trophy, Clock, Shield, Star, ChevronDown, ChevronUp, MapPin, Mail, PhoneCall, Calendar } from 'lucide-react';
import VideoHero from './components/VideoHero';
import GallerySlider from './components/GallerySlider';
import LoginForm from './components/LoginForm';
import SitePasswordForm from './components/SitePasswordForm';
import { getSiteContent, updateSiteContent, testDatabaseConnection, SiteContent, defaultSiteContent, supabase } from './lib/supabase';
import { EmailService } from './lib/emailService';

// Lazy load components for better performance
const LazyAdminPanel = React.lazy(() => import('./components/AdminPanel'));

// Memoized icon components to prevent re-renders
const iconMap = {
  Users,
  Trophy,
  Clock,
  Shield
};

// Memoized components
const MemoizedVideoHero = React.memo(VideoHero);
const MemoizedGallerySlider = React.memo(GallerySlider);

function App() {
  // State management with proper initial values
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    flightDate: '',
    package: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Memoized values to prevent unnecessary re-renders
  const isPasswordProtected = useMemo(() => 
    content?.settings?.sitePasswordEnabled !== false, 
    [content?.settings?.sitePasswordEnabled]
  );

  const callPhone = useMemo(() => 
    content?.settings?.callPhone || '537358265', 
    [content?.settings?.callPhone]
  );

  const socialMedia = useMemo(() => 
    content?.settings?.socialMedia || {}, 
    [content?.settings?.socialMedia]
  );

  // Optimized database connection test
  const checkDatabaseConnection = useCallback(async () => {
    if (!supabase) {
      setDbConnected(false);
      return false;
    }

    try {
      const connected = await testDatabaseConnection();
      setDbConnected(connected);
      return connected;
    } catch (error) {
      console.warn('Database connection test failed:', error);
      setDbConnected(false);
      return false;
    }
  }, []);

  // Optimized content loading
  const loadContent = useCallback(async () => {
    try {
      const siteContent = await getSiteContent();
      if (siteContent) {
        setContent(siteContent);
        
        // Initialize EmailJS if configured
        if (siteContent.settings?.emailjs) {
          EmailService.init(siteContent.settings.emailjs);
        }
      }
    } catch (error) {
      console.warn('Failed to load content, using defaults:', error);
      setContent(defaultSiteContent);
    }
  }, []);

  // Single initialization effect to prevent multiple refreshes
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setIsLoading(true);
        
        // Sprawdź połączenie z bazą danych
        const connected = await checkDatabaseConnection();
        
        // Załaduj zawartość strony
        const content = await getSiteContent();
        if (content) {
          console.log('✅ Zawartość załadowana z Supabase');
          setContent(content);
          
          // Initialize EmailJS if configured
          if (content.settings?.emailjs) {
            EmailService.init(content.settings.emailjs);
          }
        } else {
          console.log('📄 Używam domyślnych danych (tryb demo)');
          setContent(defaultSiteContent);
        }
      } catch (error) {
        console.error('❌ Błąd inicjalizacji aplikacji:', error);
        setContent(defaultSiteContent);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();

  }, []); // Empty dependency array - run only once

  // Auth state listener - separate effect
  useEffect(() => {
    if (!supabase || !dbConnected) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session);
      if (event === 'SIGNED_OUT') {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [dbConnected]);

  // Optimized scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, observerOptions);

    // Use requestIdleCallback for better performance
    const scheduleObservation = () => {
      const elements = document.querySelectorAll('.scroll-reveal');
      elements.forEach((el) => observer.observe(el));
    };

    setTimeout(scheduleObservation, 100);

    return () => observer.disconnect();
  }, [isLoading]);

  // Memoized handlers
  const handleMenuToggle = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  const handleCallClick = useCallback(() => {
    window.location.href = `tel:${callPhone}`;
  }, [callPhone]);

  const handleContentUpdate = useCallback(async (newContent: SiteContent) => {
    setContent(newContent);
    
    if (dbConnected) {
      try {
        await updateSiteContent(newContent);
      } catch (error) {
        console.error('Failed to save content:', error);
      }
    }
  }, [dbConnected]);

  const handleLogin = useCallback(() => {
    setIsLoggedIn(true);
    setIsAdmin(true);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setIsLoggedIn(false);
      setIsAdmin(false);
      // Przekieruj na stronę główną
      window.history.replaceState({}, document.title, '/');
      window.location.reload();
    } catch (error) {
      console.error('Błąd wylogowania:', error);
      // Wyloguj lokalnie nawet jeśli Supabase nie odpowiada
      setIsLoggedIn(false);
      setIsAdmin(false);
      window.history.replaceState({}, document.title, '/');
      window.location.reload();
    }
  }, []);

  const handleUnlock = useCallback((password: string) => {
    setIsUnlocked(true);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navHeight = 80;
      const elementPosition = element.offsetTop - navHeight;
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
    }
    setIsMenuOpen(false);
  }, []);

  const toggleFaq = useCallback((index: number) => {
    setOpenFaqIndex(prev => prev === index ? null : index);
  }, []);

  // Optimized form submission
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const result = await EmailService.sendContactEmail({
        ...formData,
        timestamp: new Date().toISOString(),
        source: 'Formularz kontaktowy - lotypodskrzydlem.pl'
      });

      if (result.success) {
        setSubmitMessage({ type: 'success', text: result.message });
        setFormData({
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          flightDate: '',
          package: '',
          message: ''
        });
      } else {
        setSubmitMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      setSubmitMessage({ 
        type: 'error', 
        text: 'Wystąpił błąd podczas wysyłania wiadomości. Spróbuj ponownie lub skontaktuj się telefonicznie.' 
      });
    }

    setIsSubmitting(false);
    setTimeout(() => setSubmitMessage(null), 8000);
  }, [formData, isSubmitting]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  // Memoized navigation component - moved after all required functions are defined
  const MemoizedNavigation = useMemo(() => (
    <nav className="bg-white shadow-lg fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          <div className="flex items-center">
            {content.branding?.showLogo && content.branding?.logoUrl ? (
              <img 
                src={content.branding.logoUrl} 
                alt={content.branding.companyName || "Logo"} 
                className="h-8 md:h-10 w-auto mr-3"
                onError={(e) => {
                  // Fallback to icon if logo fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : (
              <Wind className="w-8 h-8 text-blue-600 mr-3" />
            )}
            <span className="text-xl md:text-2xl font-bold text-gray-900">
              {content.branding?.companyName || "Pod Skrzydłem"}
            </span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <button onClick={() => scrollToSection('services')} className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Usługi
            </button>
            <button onClick={() => scrollToSection('pricing')} className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Cennik
            </button>
            <button onClick={() => scrollToSection('gallery')} className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Galeria
            </button>
            <button onClick={() => scrollToSection('contact')} className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Kontakt
            </button>
            <button
              onClick={handleCallClick}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center font-medium"
            >
              <Phone className="w-4 h-4 mr-2" />
              <span className="hidden lg:inline">{content.contact?.phone}</span>
              <span className="lg:hidden">Zadzwoń</span>
            </button>
          </div>

          <button
            onClick={handleMenuToggle}
            href="tel:537358265"
            className="md:hidden text-gray-700 hover:text-blue-600 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>


      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-2 space-y-2">
            <button onClick={() => scrollToSection('services')} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600 transition-colors">
              Usługi
            </button>
            <button onClick={() => scrollToSection('pricing')} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600 transition-colors">
              Cennik
            </button>
            <button onClick={() => scrollToSection('gallery')} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600 transition-colors">
              Galeria
            </button>
            <button onClick={() => scrollToSection('contact')} className="block w-full text-left py-2 text-gray-700 hover:text-blue-600 transition-colors">
              Kontakt
            </button>
            <button
              onClick={handleCallClick}
              className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center mt-4"
            >
              <Phone className="w-4 h-4 mr-2" />
              {content.contact?.phone}
            </button>
          </div>
        </div>
      )}
    </nav>
  ), [isMenuOpen, content.contact?.phone, scrollToSection, handleCallClick, handleMenuToggle]);

  // Show loading screen only during initial load
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4 animate-spin">
            <Wind className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Ładowanie...</h1>
          <p className="text-blue-100">Przygotowywanie strony</p>
        </div>
      </div>
    );
  }

  // Admin panel route
  if (typeof window !== 'undefined' && window.location.pathname === '/admin') {
    if (!isLoggedIn) {
      return <LoginForm onLogin={handleLogin} />;
    }
    
    return (
      <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>}>
        <LazyAdminPanel 
          content={content} 
          onContentUpdate={handleContentUpdate}
          dbConnected={dbConnected}
          onLogout={handleLogout}
        />
      </React.Suspense>
    );
  }

  // Site password protection
  if (isPasswordProtected && !isUnlocked) {
    return <SitePasswordForm onUnlock={handleUnlock} siteContent={content} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {MemoizedNavigation}

      <main className="pt-16 md:pt-20">
        {/* Hero Section */}
        <section id="hero" className="relative">
          <MemoizedVideoHero
            title={content.hero?.title || "Loty pod Skrzydłem"}
            subtitle={content.hero?.subtitle || "Odkryj magię lotu z naszymi profesjonalnymi instruktorami"}
            videoUrl={content.hero?.videoUrl || "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
            onCallClick={handleCallClick}
          />
        </section>

        {/* Stats Section - Conditionally rendered */}
        {content.settings?.statsEnabled !== false && (
          <section id="stats" className="py-12 md:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                {content.stats?.map((stat, index) => {
                  const IconComponent = iconMap[stat.icon as keyof typeof iconMap] || Users;
                  return (
                    <div key={index} className="text-center scroll-reveal animate-delay-100" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-full mb-3 md:mb-4">
                        <IconComponent className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                      </div>
                      <div className="text-2xl md:text-4xl font-bold text-gray-900 mb-1 md:mb-2">{stat.number}</div>
                      <div className="text-sm md:text-base text-gray-600">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Services Section */}
        <section id="services" className="py-12 md:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16 scroll-reveal">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">Nasze loty</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
                Oferujemy niezapomniane loty motoparalotnią z doświadczonym pilotem
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
              {content.services?.map((service, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 scroll-reveal" style={{ animationDelay: `${index * 0.2}s` }}>
                  <div className="relative">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-48 md:h-64 object-cover"
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        {service.badge}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 md:p-8">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 md:mb-4">{service.title}</h3>
                    <p className="text-gray-600 mb-4 md:mb-6 leading-relaxed">{service.description}</p>
                    <ul className="space-y-2 md:space-y-3">
                      {service.features?.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <span className="text-gray-700 text-sm md:text-base">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16 scroll-reveal">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">Opinie klientów</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
                Zobacz co mówią o nas nasi zadowoleni klienci
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {content.testimonials?.map((testimonial, index) => (
                <div key={index} className="bg-gray-50 rounded-xl p-6 md:p-8 scroll-reveal hover:shadow-lg transition-all duration-300" style={{ animationDelay: `${index * 0.2}s` }}>
                  <div className="flex items-center mb-4 md:mb-6">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 md:w-16 md:h-16 rounded-full object-cover mr-4"
                      loading="lazy"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900 text-base md:text-lg">{testimonial.name}</h4>
                      <div className="flex">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 md:w-5 md:h-5 text-yellow-400 fill-current" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 italic leading-relaxed text-sm md:text-base">"{testimonial.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-12 md:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16 scroll-reveal">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">Cennik</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
                Przejrzyste ceny bez ukrytych kosztów
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {content.pricing?.map((plan, index) => (
                <div key={index} className={`bg-white rounded-xl shadow-lg p-6 md:p-8 relative hover:shadow-xl transition-all duration-300 scroll-reveal ${plan.popular ? 'ring-2 ring-blue-500 scale-105' : ''} ${plan.premium ? 'bg-gradient-to-br from-purple-50 to-blue-50' : ''}`} style={{ animationDelay: `${index * 0.2}s` }}>
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                        Najpopularniejsze
                      </span>
                    </div>
                  )}
                  {plan.premium && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                        Premium
                      </span>
                    </div>
                  )}
                  
                  <div className="text-center mb-6 md:mb-8">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-4">{plan.title}</h3>
                    <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-1 md:mb-2">{plan.price}</div>
                    <div className="text-gray-600 text-sm md:text-base">{plan.duration}</div>
                  </div>
                  
                  <ul className="space-y-3 md:space-y-4 mb-6 md:mb-8">
                    {plan.features?.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700 text-sm md:text-base">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <button
                    onClick={() => scrollToSection('contact')}
                    className={`w-full py-3 md:py-4 rounded-lg font-semibold transition-all duration-300 text-sm md:text-base ${
                      plan.popular 
                        ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105' 
                        : plan.premium
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 hover:scale-105'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200 hover:scale-105'
                    }`}
                  >
                    Wybierz pakiet
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section id="gallery" className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16 scroll-reveal">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">Galeria</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
                Zobacz nasze najpiękniejsze zdjęcia z lotów
              </p>
            </div>

            <MemoizedGallerySlider images={content.gallery || []} />
          </div>

          {/* TikTok Link */}
          {content.settings?.socialMedia?.tiktok && (
            <div className="mt-8 text-center scroll-reveal">
              <a
                href={content.settings.socialMedia.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <div className="w-5 h-5 mr-3 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </div>
                <span className="font-semibold">Zobacz więcej na naszym TikToku</span>
              </a>
            </div>
          )}
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-12 md:py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16 scroll-reveal">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">Często zadawane pytania</h2>
              <p className="text-lg md:text-xl text-gray-600">
                Znajdź odpowiedzi na najczęściej zadawane pytania
              </p>
            </div>

            <div className="space-y-4 md:space-y-6">
              {content.faq?.map((item, index) => (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 scroll-reveal" style={{ animationDelay: `${index * 0.1}s` }}>
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full px-6 md:px-8 py-4 md:py-6 text-left flex items-center justify-between hover:bg-gray-50 transition-colors rounded-xl"
                  >
                    <span className="font-semibold text-gray-900 text-base md:text-lg pr-4">{item.question}</span>
                    {openFaqIndex === index ? (
                      <ChevronUp className="w-5 h-5 md:w-6 md:h-6 text-blue-600 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-gray-400 flex-shrink-0" />
                    )}
                  </button>
                  {openFaqIndex === index && (
                    <div className="px-6 md:px-8 pb-4 md:pb-6">
                      <p className="text-gray-700 leading-relaxed text-sm md:text-base">{item.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 md:mb-16 scroll-reveal">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-6">Kontakt</h2>
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
                Skontaktuj się z nami i zarezerwuj swój lot
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
              {/* Contact Info */}
              <div className="scroll-reveal">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 md:p-8 h-full">
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 md:mb-8">Informacje kontaktowe</h3>
                  
                  <div className="space-y-4 md:space-y-6">
                    <div className="flex items-start">
                      <PhoneCall className="w-5 h-5 md:w-6 md:h-6 text-blue-600 mr-3 md:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <div className="font-semibold text-gray-900 text-sm md:text-base">Telefon</div>
                        <a href={`tel:${callPhone}`} className="text-blue-600 hover:text-blue-700 transition-colors text-sm md:text-base">
                          {content.contact?.phone}
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <Mail className="w-5 h-5 md:w-6 md:h-6 text-blue-600 mr-3 md:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <div className="font-semibold text-gray-900 text-sm md:text-base">Email</div>
                        <a href={`mailto:${content.contact?.email}`} className="text-blue-600 hover:text-blue-700 transition-colors text-sm md:text-base">
                          {content.contact?.email}
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 md:w-6 md:h-6 text-blue-600 mr-3 md:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <div className="font-semibold text-gray-900 text-sm md:text-base">Lokalizacja</div>
                        <div className="text-gray-700 text-sm md:text-base">{content.contact?.location}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <Calendar className="w-5 h-5 md:w-6 md:h-6 text-blue-600 mr-3 md:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <div className="font-semibold text-gray-900 text-sm md:text-base">Godziny pracy</div>
                        <div className="text-gray-700 text-sm md:text-base">{content.contact?.hours}</div>
                      </div>
                    </div>
                  </div>

                  {/* Social Media */}
                  <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-blue-200">
                    <h4 className="font-semibold text-gray-900 mb-3 md:mb-4 text-sm md:text-base">Znajdź nas w social media</h4>
                    <div className="flex space-x-3 md:space-x-4">
                      {socialMedia.facebook && (
                        <a
                          href={socialMedia.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 text-white p-2 md:p-3 rounded-full hover:bg-blue-700 transition-colors"
                          aria-label="Facebook"
                        >
                          <Facebook className="w-4 h-4 md:w-5 md:h-5" />
                        </a>
                      )}
                      {socialMedia.instagram && (
                        <a
                          href={socialMedia.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-pink-600 text-white p-2 md:p-3 rounded-full hover:bg-pink-700 transition-colors"
                          aria-label="Instagram"
                        >
                          <Instagram className="w-4 h-4 md:w-5 md:h-5" />
                        </a>
                      )}
                      {socialMedia.whatsapp && (
                        <a
                          href={`https://wa.me/${socialMedia.whatsapp}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-green-600 text-white p-2 md:p-3 rounded-full hover:bg-green-700 transition-colors"
                          aria-label="WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4 md:w-5 md:h-5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="scroll-reveal">
                <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-6 md:p-8">
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 md:mb-8">Wyślij wiadomość</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                        Imię *
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm md:text-base"
                        placeholder="Twoje imię"
                      />
                    </div>
                    <div>
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                        Nazwisko
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm md:text-base"
                        placeholder="Twoje nazwisko"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                        Telefon *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm md:text-base"
                        placeholder="Twój numer telefonu"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm md:text-base"
                        placeholder="twoj@email.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
                    <div>
                      <label htmlFor="flightDate" className="block text-sm font-medium text-gray-700 mb-2">
                        Preferowany termin lotu
                      </label>
                      <input
                        type="date"
                        id="flightDate"
                        name="flightDate"
                        value={formData.flightDate}
                        onChange={handleInputChange}
                        className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm md:text-base"
                      />
                    </div>
                    <div>
                      <label htmlFor="package" className="block text-sm font-medium text-gray-700 mb-2">
                        Wybierz pakiet
                      </label>
                      <select
                        id="package"
                        name="package"
                        value={formData.package}
                        onChange={handleInputChange}
                        className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm md:text-base"
                      >
                        <option value="">Wybierz pakiet</option>
                        <option value="Lot tandemowy">Lot tandemowy</option>
                        <option value="Kurs podstawowy">Kurs podstawowy</option>
                        <option value="Kurs zaawansowany">Kurs zaawansowany</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-6 md:mb-8">
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Wiadomość
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-3 md:px-4 py-2 md:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none text-sm md:text-base"
                      placeholder="Dodatkowe informacje lub pytania..."
                    />
                  </div>

                  {submitMessage && (
                    <div className={`mb-4 md:mb-6 p-3 md:p-4 rounded-lg ${
                      submitMessage.type === 'success' 
                        ? 'bg-green-50 border border-green-200 text-green-800' 
                        : 'bg-red-50 border border-red-200 text-red-800'
                    }`}>
                      <p className="text-sm md:text-base">{submitMessage.text}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 text-white py-3 md:py-4 px-4 md:px-6 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm md:text-base font-medium"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 md:h-5 md:w-5 border-b-2 border-white mr-2"></div>
                        Wysyłanie...
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 md:w-5 md:h-5 mr-2" />
                        Wyślij wiadomość
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Wind className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mr-3" />
                <span className="text-lg md:text-xl font-bold">Pod Skrzydłem</span>
              </div>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                Profesjonalne loty motoparalotnią i niezapomniane przygody w powietrzu. 
                Odkryj magię lotu z naszym doświadczonym pilotem.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-base md:text-lg">Szybkie linki</h4>
              <ul className="space-y-2 text-sm md:text-base">
                <li><button onClick={() => scrollToSection('services')} className="text-gray-300 hover:text-white transition-colors">Usługi</button></li>
                <li><button onClick={() => scrollToSection('pricing')} className="text-gray-300 hover:text-white transition-colors">Cennik</button></li>
                <li><button onClick={() => scrollToSection('gallery')} className="text-gray-300 hover:text-white transition-colors">Galeria</button></li>
                <li><button onClick={() => scrollToSection('contact')} className="text-gray-300 hover:text-white transition-colors">Kontakt</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-base md:text-lg">Kontakt</h4>
              <div className="space-y-2 text-sm md:text-base">
                <p className="text-gray-300">
                  <Phone className="w-4 h-4 inline mr-2" />
                  {content.contact?.phone}
                </p>
                <p className="text-gray-300">
                  <Mail className="w-4 h-4 inline mr-2" />
                  {content.contact?.email}
                </p>
                <p className="text-gray-300">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  {content.contact?.location}
                </p>
                <div className="pt-2">
                  <a
                    href="/admin"
                    className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors text-sm"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 mr-2">
                      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                    </svg>
                    Panel administratora
                  </a>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-6 md:mt-8 pt-6 md:pt-8 text-center">
            <p className="text-gray-400 text-xs md:text-sm">
              © 2025 Pod Skrzydłem. Wszystkie prawa zastrzeżone.
            </p>
            <div className="mt-2 pt-2 border-t border-gray-800">
              <p className="text-gray-500 text-xs">
                Strona stworzona przez: <span className="text-gray-400 font-medium">Przemysław Kamiński</span>
              </p>
              <p className="text-gray-500 text-xs mt-1">
                Kontakt: <a href="tel:664594338" className="text-blue-400 hover:text-blue-300 transition-colors">664 594 338</a>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;