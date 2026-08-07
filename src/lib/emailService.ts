import emailjs from '@emailjs/browser';

// Konfiguracja EmailJS
const EMAILJS_SERVICE_ID = 'service_lotypodskrzydlem';
const EMAILJS_TEMPLATE_ID = 'template_contact_form';
const EMAILJS_PUBLIC_KEY = 'your_public_key_here'; // Zostanie skonfigurowane w panelu admin

export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
  enabled: boolean;
}

export interface EmailStats {
  sent: number;
  remaining: number;
  limit: number;
  resetDate: string;
}

export class EmailService {
  private static config: EmailConfig = {
    serviceId: EMAILJS_SERVICE_ID,
    templateId: EMAILJS_TEMPLATE_ID,
    publicKey: EMAILJS_PUBLIC_KEY,
    enabled: false
  };

  // Inicjalizacja EmailJS
  static init(config: EmailConfig) {
    this.config = config;
    if (config.enabled && config.publicKey) {
      emailjs.init(config.publicKey);
    }
  }

  // Wysyłanie emaila przez EmailJS
  static async sendContactEmail(formData: any): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.config.enabled) {
        throw new Error('System emaili nie jest skonfigurowany. Skonfiguruj EmailJS w panelu administratora.');
      }

      if (!this.config.publicKey || !this.config.serviceId || !this.config.templateId) {
        throw new Error('Brakuje konfiguracji EmailJS. Sprawdź ustawienia w panelu administratora.');
      }

      // Przygotowanie danych dla EmailJS
      const templateParams = {
        from_name: `${formData.firstName} ${formData.lastName}`,
        from_email: formData.email,
        phone: formData.phone,
        flight_date: formData.flightDate || 'Nie podano',
        package: formData.package || 'Nie wybrano',
        message: formData.message || 'Brak dodatkowej wiadomości',
        to_email: 'kontakt@lotypodskrzydlem.pl',
        reply_to: formData.email,
        timestamp: new Date().toLocaleString('pl-PL'),
        source: 'Formularz kontaktowy - lotypodskrzydlem.pl'
      };

      console.log('📧 Wysyłanie emaila przez EmailJS...', templateParams);

      const response = await emailjs.send(
        this.config.serviceId,
        this.config.templateId,
        templateParams
      );

      console.log('✅ Email wysłany pomyślnie:', response);

      // Aktualizuj statystyki
      this.updateEmailStats();

      return {
        success: true,
        message: 'Email został wysłany pomyślnie!'
      };

    } catch (error) {
      console.error('❌ Błąd wysyłania emaila:', error);
      
      let errorMessage = 'Wystąpił błąd podczas wysyłania emaila.';
      
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          errorMessage = 'Nieprawidłowa konfiguracja EmailJS. Sprawdź Service ID i Template ID.';
        } else if (error.message.includes('Invalid')) {
          errorMessage = 'Nieprawidłowy klucz publiczny EmailJS.';
        } else if (error.message.includes('limit')) {
          errorMessage = 'Osiągnięto limit wysłanych emaili. Spróbuj ponownie później.';
        } else {
          errorMessage = error.message;
        }
      }

      return {
        success: false,
        message: errorMessage
      };
    }
  }

  // Pobieranie statystyk emaili (symulacja - EmailJS nie udostępnia API do statystyk)
  static getEmailStats(): EmailStats {
    const stored = localStorage.getItem('emailjs_stats');
    const now = new Date();
    const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1); // Pierwszy dzień następnego miesiąca
    
    if (stored) {
      const stats = JSON.parse(stored);
      // Reset statystyk na początku miesiąca
      if (new Date(stats.resetDate) < now) {
        const newStats = {
          sent: 0,
          remaining: 200, // EmailJS free plan limit
          limit: 200,
          resetDate: resetDate.toISOString()
        };
        localStorage.setItem('emailjs_stats', JSON.stringify(newStats));
        return newStats;
      }
      return stats;
    }

    // Domyślne statystyki
    const defaultStats = {
      sent: 0,
      remaining: 200,
      limit: 200,
      resetDate: resetDate.toISOString()
    };
    localStorage.setItem('emailjs_stats', JSON.stringify(defaultStats));
    return defaultStats;
  }

  // Aktualizacja statystyk po wysłaniu emaila
  private static updateEmailStats() {
    const stats = this.getEmailStats();
    stats.sent += 1;
    stats.remaining = Math.max(0, stats.limit - stats.sent);
    localStorage.setItem('emailjs_stats', JSON.stringify(stats));
  }

  // Sprawdzenie czy można wysłać email
  static canSendEmail(): boolean {
    const stats = this.getEmailStats();
    return stats.remaining > 0;
  }

  // Pobranie konfiguracji
  static getConfig(): EmailConfig {
    return { ...this.config };
  }

  // Test połączenia z EmailJS
  static async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.config.enabled || !this.config.publicKey) {
        return {
          success: false,
          message: 'EmailJS nie jest skonfigurowany'
        };
      }

      // Próba wysłania testowego emaila (do siebie)
      const testParams = {
        from_name: 'Test System',
        from_email: 'test@lotypodskrzydlem.pl',
        phone: '000-000-000',
        flight_date: 'Test',
        package: 'Test',
        message: 'To jest testowa wiadomość z systemu EmailJS.',
        to_email: 'kontakt@lotypodskrzydlem.pl',
        reply_to: 'test@lotypodskrzydlem.pl',
        timestamp: new Date().toLocaleString('pl-PL'),
        source: 'Test połączenia - Panel administratora'
      };

      await emailjs.send(
        this.config.serviceId,
        this.config.templateId,
        testParams
      );

      return {
        success: true,
        message: 'Połączenie z EmailJS działa poprawnie!'
      };

    } catch (error) {
      return {
        success: false,
        message: `Błąd połączenia: ${error instanceof Error ? error.message : 'Nieznany błąd'}`
      };
    }
  }
}

// Domyślna inicjalizacja
EmailService.init({
  serviceId: EMAILJS_SERVICE_ID,
  templateId: EMAILJS_TEMPLATE_ID,
  publicKey: EMAILJS_PUBLIC_KEY,
  enabled: false
});