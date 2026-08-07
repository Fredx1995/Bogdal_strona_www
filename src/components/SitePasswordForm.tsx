import React, { useState } from 'react';
import { Lock, Eye, EyeOff, Wind, Phone } from 'lucide-react';
import { SiteContent } from '../lib/supabase';

interface SitePasswordFormProps {
  onUnlock: (password: string) => void;
  siteContent?: SiteContent;
}

const SitePasswordForm: React.FC<SitePasswordFormProps> = ({ onUnlock, siteContent }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check if site password is disabled
  if (siteContent?.settings?.sitePasswordEnabled === false) {
    // Auto-unlock if password protection is disabled
    React.useEffect(() => {
      onUnlock('auto-unlock');
    }, [onUnlock]);
    
    // Show loading while auto-unlocking
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4 animate-pulse">
            <Wind className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Przekierowywanie...</h1>
          <p className="text-blue-100">Strona jest dostępna publicznie</p>
        </div>
      </div>
    );
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const correctPassword = siteContent?.settings?.sitePassword || 'fredx1';
    if (password === correctPassword) {
      onUnlock(password);
    } else {
      setError('Nieprawidłowe hasło');
      setPassword(''); // Clear password on error
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-6 shadow-lg">
            <Wind className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">Pod Skrzydłem</h1>
          <p className="text-blue-100 text-lg">Strona w trakcie przygotowania</p>
        </div>

        {/* Password Form */}
        <div className="bg-white rounded-xl shadow-2xl p-8 mb-6">
          <div className="text-center mb-6">
            <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Dostęp do strony</h2>
            <p className="text-gray-600">Wprowadź hasło aby uzyskać dostęp do strony</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Hasło dostępu
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Wprowadź hasło"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sprawdzanie...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 mr-2" />
                  Wejdź na stronę
                </>
              )}
            </button>
          </form>
        </div>

        {/* Contact Info */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
          <h3 className="text-white font-semibold mb-3">Informacje kontaktowe</h3>
          <a 
            href="tel:537358265" 
            className="inline-flex items-center justify-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold"
          >
            <Phone className="w-5 h-5 mr-2" />
            537 358 265
          </a>
          <p className="text-blue-100 text-sm mt-3">
            Kontakt
          </p>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-blue-100 text-sm">
            © 2025 Loty pod Skrzydłem. Wszystkie prawa zastrzeżone.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SitePasswordForm;