import React from 'react';
import { Settings, Phone, Lock, Eye, EyeOff, Mail, Facebook, Instagram, MessageCircle, Key, Shield } from 'lucide-react';
import StatsToggle from './StatsToggle';
import { SiteContent, supabase } from '../lib/supabase';

interface AdminSettingsProps {
  content: SiteContent;
  onContentUpdate: (content: SiteContent) => void;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ content, onContentUpdate }) => {
  const [showPasswordSection, setShowPasswordSection] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [passwordChangeLoading, setPasswordChangeLoading] = React.useState(false);
  const [passwordMessage, setPasswordMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleStatsToggle = (enabled: boolean) => {
    const updatedContent = {
      ...content,
      settings: {
        ...content.settings,
        statsEnabled: enabled
      }
    };
    onContentUpdate(updatedContent);
  };

  const handleSitePasswordToggle = (enabled: boolean) => {
    const updatedContent = {
      ...content,
      settings: {
        ...content.settings,
        sitePasswordEnabled: enabled
      }
    };
    onContentUpdate(updatedContent);
  };

  const handleSitePasswordChange = (password: string) => {
    const updatedContent = {
      ...content,
      settings: {
        ...content.settings,
        sitePassword: password
      }
    };
    onContentUpdate(updatedContent);
  };

  const handleCallPhoneChange = (phone: string) => {
    const updatedContent = {
      ...content,
      settings: {
        ...content.settings,
        callPhone: phone.replace(/\D/g, '') // Remove non-digits
      }
    };
    onContentUpdate(updatedContent);
  };

  const handleSocialMediaChange = (platform: string, url: string) => {
    const updatedContent = {
      ...content,
      settings: {
        ...content.settings,
        socialMedia: {
          ...content.settings.socialMedia,
          [platform]: url
        }
      }
    };
    onContentUpdate(updatedContent);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeLoading(true);
    setPasswordMessage(null);

    // Walidacja
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Wszystkie pola są wymagane' });
      setPasswordChangeLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Nowe hasła nie są identyczne' });
      setPasswordChangeLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Nowe hasło musi mieć co najmniej 4 znaki' });
      setPasswordChangeLoading(false);
      return;
    }

    try {
      // Sprawdź aktualne hasło poprzez próbę logowania
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: 'admin@lotypodskrzydlem.pl',
        password: currentPassword,
      });

      if (signInError) {
        setPasswordMessage({ type: 'error', text: 'Aktualne hasło jest nieprawidłowe' });
        setPasswordChangeLoading(false);
        return;
      }

      // Zmień hasło
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        setPasswordMessage({ type: 'error', text: `Błąd zmiany hasła: ${updateError.message}` });
        setPasswordChangeLoading(false);
        return;
      }

      // Sukces
      setPasswordMessage({ type: 'success', text: 'Hasło zostało pomyślnie zmienione' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordSection(false);
      
      // Ukryj komunikat po 5 sekundach
      setTimeout(() => setPasswordMessage(null), 5000);

    } catch (error) {
      setPasswordMessage({ type: 'error', text: 'Wystąpił nieoczekiwany błąd' });
    }

    setPasswordChangeLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Settings className="w-6 h-6 text-blue-600 mr-3" />
        <h2 className="text-2xl font-bold text-gray-900">Ustawienia strony</h2>
      </div>

      {/* Stats Toggle */}
      <StatsToggle
        enabled={content.settings?.statsEnabled !== false}
        onChange={handleStatsToggle}
      />

      {/* Site Password Settings */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Lock className="w-6 h-6 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Hasło dostępu do strony</h3>
              <p className="text-sm text-gray-600">
                Zabezpiecz stronę hasłem przed publikacją
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className={`text-sm font-medium ${
              content.settings?.sitePasswordEnabled !== false ? 'text-red-600' : 'text-green-600'
            }`}>
              {content.settings?.sitePasswordEnabled !== false ? 'Chroniona' : 'Publiczna'}
            </span>
            
            <button
              onClick={() => handleSitePasswordToggle(content.settings?.sitePasswordEnabled === false)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                content.settings?.sitePasswordEnabled !== false ? 'bg-red-600' : 'bg-green-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  content.settings?.sitePasswordEnabled !== false ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            
            <div className="text-gray-400">
              {content.settings?.sitePasswordEnabled !== false ? <Lock className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </div>
          </div>
        </div>

        {content.settings?.sitePasswordEnabled !== false && (
          <div className="mt-4">
            <label htmlFor="sitePassword" className="block text-sm font-medium text-gray-700 mb-2">
              Hasło dostępu
            </label>
            <input
              type="text"
              id="sitePassword"
              value={content.settings?.sitePassword || 'fredx1'}
              onChange={(e) => handleSitePasswordChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Wprowadź hasło dostępu"
            />
            <p className="text-xs text-gray-500 mt-1">
              Aktualne hasło: <code className="bg-gray-100 px-2 py-1 rounded">{content.settings?.sitePassword || 'fredx1'}</code>
            </p>
          </div>
        )}
      </div>

      {/* Contact Phone Settings */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center mb-4">
          <Phone className="w-6 h-6 text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Numer telefonu</h3>
            <p className="text-sm text-gray-600">
              Główny numer telefonu wyświetlany na stronie
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="callPhone" className="block text-sm font-medium text-gray-700 mb-2">
              Numer do dzwonienia (tylko cyfry)
            </label>
            <input
              type="tel"
              id="callPhone"
              value={content.settings?.callPhone || '537358265'}
              onChange={(e) => handleCallPhoneChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="537358265"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Wyświetlany numer
            </label>
            <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700">
              {content.contact?.phone || '537 358 265'}
            </div>
          </div>
        </div>
      </div>

      {/* Social Media Settings */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center mb-4">
          <MessageCircle className="w-6 h-6 text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Social Media</h3>
            <p className="text-sm text-gray-600">
              Zarządzaj linkami do profili w mediach społecznościowych
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="facebook" className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Facebook className="w-4 h-4 mr-2 text-blue-600" />
              Facebook
            </label>
            <input
              type="url"
              id="facebook"
              value={content.settings?.socialMedia?.facebook || ''}
              onChange={(e) => handleSocialMediaChange('facebook', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://facebook.com/lotypodskrzydlem"
            />
          </div>

          <div>
            <label htmlFor="instagram" className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <Instagram className="w-4 h-4 mr-2 text-pink-600" />
              Instagram
            </label>
            <input
              type="url"
              id="instagram"
              value={content.settings?.socialMedia?.instagram || ''}
              onChange={(e) => handleSocialMediaChange('instagram', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://instagram.com/lotypodskrzydlem"
            />
          </div>

          <div>
            <label htmlFor="whatsapp" className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <MessageCircle className="w-4 h-4 mr-2 text-green-600" />
              WhatsApp (numer telefonu)
            </label>
            <input
              type="tel"
              id="whatsapp"
              value={content.settings?.socialMedia?.whatsapp || ''}
              onChange={(e) => handleSocialMediaChange('whatsapp', e.target.value.replace(/\D/g, ''))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="48537358265"
            />
            <p className="text-xs text-gray-500 mt-1">
              Wprowadź numer w formacie międzynarodowym (bez znaku +)
            </p>
          </div>

          <div>
            <label htmlFor="tiktok" className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <div className="w-4 h-4 mr-2 bg-black rounded-sm flex items-center justify-center">
                <span className="text-white text-xs font-bold">T</span>
              </div>
              TikTok
            </label>
            <input
              type="url"
              id="tiktok"
              value={content.settings?.socialMedia?.tiktok || ''}
              onChange={(e) => handleSocialMediaChange('tiktok', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://tiktok.com/@lotypodskrzydlem"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Podgląd linków:</h4>
          <div className="flex space-x-3">
            {content.settings?.socialMedia?.facebook && (
              <a
                href={content.settings.socialMedia.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                title="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {content.settings?.socialMedia?.instagram && (
              <a
                href={content.settings.socialMedia.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-pink-600 text-white p-2 rounded-full hover:bg-pink-700 transition-colors"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {content.settings?.socialMedia?.whatsapp && (
              <a
                href={`https://wa.me/${content.settings.socialMedia.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition-colors"
                title="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            )}
            {content.settings?.socialMedia?.tiktok && (
              <a
                href={content.settings.socialMedia.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black text-white p-2 rounded-full hover:bg-gray-800 transition-colors"
                title="TikTok"
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  <span className="text-xs font-bold">T</span>
                </div>
              </a>
            )}
          </div>
          {!content.settings?.socialMedia?.facebook && 
           !content.settings?.socialMedia?.instagram && 
           !content.settings?.socialMedia?.whatsapp && 
           !content.settings?.socialMedia?.tiktok && (
            <p className="text-gray-500 text-sm">Brak skonfigurowanych linków</p>
          )}
        </div>
      </div>

      {/* Admin Password Change */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Shield className="w-6 h-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Hasło administratora</h3>
              <p className="text-sm text-gray-600">
                Zmień hasło dostępu do panelu administratora
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              showPasswordSection
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            <div className="flex items-center">
              <Key className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">
                {showPasswordSection ? 'Anuluj' : 'Zmień hasło'}
              </span>
              <span className="sm:hidden">
                {showPasswordSection ? 'Anuluj' : 'Zmień'}
              </span>
            </div>
          </button>
        </div>

        {showPasswordSection && (
          <form onSubmit={handlePasswordChange} className="mt-6 space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <Lock className="w-5 h-5 text-yellow-600 mr-2" />
                <p className="text-yellow-800 text-sm font-medium">
                  Uwaga: Zmiana hasła jest trwała i nie może być cofnięta
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Aktualne hasło
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  id="currentPassword"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all text-sm sm:text-base"
                  placeholder="Wprowadź aktualne hasło"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Nowe hasło
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all text-sm sm:text-base"
                  placeholder="Wprowadź nowe hasło (min. 4 znaki)"
                  minLength={4}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Potwierdź nowe hasło
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all text-sm sm:text-base"
                  placeholder="Potwierdź nowe hasło"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              </div>
            </div>

            {passwordMessage && (
              <div className={`p-3 sm:p-4 rounded-lg flex items-center ${
                passwordMessage.type === 'success' 
                  ? 'bg-green-50 border border-green-200 text-green-800' 
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}>
                {passwordMessage.type === 'success' ? (
                  <Shield className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                ) : (
                  <Lock className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                )}
                <span className="text-sm sm:text-base">{passwordMessage.text}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                disabled={passwordChangeLoading}
                className="flex-1 bg-red-600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm sm:text-base font-medium"
              >
                {passwordChangeLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                    <span className="hidden sm:inline">Zmienianie hasła...</span>
                    <span className="sm:hidden">Zmiana...</span>
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    <span className="hidden sm:inline">Zmień hasło</span>
                    <span className="sm:hidden">Zmień</span>
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setShowPasswordSection(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setPasswordMessage(null);
                }}
                className="flex-1 sm:flex-none bg-gray-200 text-gray-700 py-2 sm:py-3 px-4 sm:px-6 rounded-lg hover:bg-gray-300 transition-colors text-sm sm:text-base font-medium"
              >
                Anuluj
              </button>
            </div>
          </form>
        )}
      </div>

    </div>
  );
};

export default AdminSettings;