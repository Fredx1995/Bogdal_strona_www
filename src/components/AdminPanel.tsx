import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  FileText, 
  Image, 
  Users, 
  BarChart3, 
  Mail, 
  LogOut, 
  Save, 
  Plus, 
  X, 
  Edit3, 
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Link,
  Database,
  Wifi,
  WifiOff,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Star,
  Phone,
  MapPin,
  Clock,
  DollarSign,
  HelpCircle,
  TrendingUp,
  Menu,
  Home,
  Wind
} from 'lucide-react';
import { SiteContent } from '../lib/supabase';
import AdminSettings from './AdminSettings';
import MediaManager from './MediaManager';
import { EmailService } from '../lib/emailService';

interface AdminPanelProps {
  content: SiteContent;
  onContentUpdate: (content: SiteContent) => void;
  dbConnected: boolean;
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ content, onContentUpdate, dbConnected, onLogout }) => {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [activeTab, setActiveTab] = useState<string>('hero');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [emailStats, setEmailStats] = useState(EmailService.getEmailStats());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Update email stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setEmailStats(EmailService.getEmailStats());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false); // Close mobile menu when tab is selected
  };

  const handleAddImage = (imageUrl: string) => {
    console.log('🖼️ Dodawanie zdjęcia do galerii:', imageUrl);
    
    // Sprawdź czy zdjęcie już istnieje
    if (content.gallery?.includes(imageUrl)) {
      console.log('⚠️ Zdjęcie już istnieje w galerii');
      return;
    }
    
    const updatedContent = {
      ...content,
      gallery: [...(content.gallery || []), imageUrl]
    };
    
    console.log('📤 Aktualizacja galerii:', updatedContent.gallery);
    onContentUpdate(updatedContent);
  };

  const handleRemoveImage = (index: number) => {
    console.log('🗑️ Usuwanie zdjęcia z galerii, indeks:', index);
    
    if (!window.confirm('Czy na pewno chcesz usunąć to zdjęcie z galerii?')) {
      console.log('❌ Usuwanie anulowane przez użytkownika');
      return;
    }
    
    const currentGallery = content.gallery || [];
    console.log('📋 Aktualna galeria:', currentGallery);
    
    const updatedGallery = currentGallery.filter((_, i) => i !== index);
    console.log('🔄 Nowa galeria po usunięciu:', updatedGallery);
    
    const updatedContent = {
      ...content,
      gallery: updatedGallery
    };
    
    console.log('💾 Zapisywanie zaktualizowanej galerii...');
    onContentUpdate(updatedContent);
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    
    if (content.gallery?.includes(newImageUrl.trim())) {
      alert('To zdjęcie już istnieje w galerii');
      return;
    }
    
    handleAddImage(newImageUrl.trim());
    setNewImageUrl('');
  };

  const handleContentChange = (section: string, field: string, value: any) => {
    const updatedContent = {
      ...content,
      [section]: {
        ...content[section as keyof SiteContent],
        [field]: value
      }
    };
    onContentUpdate(updatedContent);
  };

  const handleArrayItemChange = (section: string, index: number, field: string, value: any) => {
    const currentArray = content[section as keyof SiteContent] as any[];
    const updatedArray = [...currentArray];
    updatedArray[index] = {
      ...updatedArray[index],
      [field]: value
    };
    
    const updatedContent = {
      ...content,
      [section]: updatedArray
    };
    onContentUpdate(updatedContent);
  };

  const handleAddArrayItem = (section: string, newItem: any) => {
    const currentArray = (content[section as keyof SiteContent] as any[]) || [];
    const updatedContent = {
      ...content,
      [section]: [...currentArray, newItem]
    };
    onContentUpdate(updatedContent);
  };

  const handleRemoveArrayItem = (section: string, index: number) => {
    const currentArray = content[section as keyof SiteContent] as any[];
    const updatedArray = currentArray.filter((_, i) => i !== index);
    const updatedContent = {
      ...content,
      [section]: updatedArray
    };
    onContentUpdate(updatedContent);
  };

  const tabs = [
    { 
      id: 'hero', 
      name: 'Sekcja główna', 
      description: 'Tytuł, podtytuł i film w tle',
      icon: FileText 
    },
    { 
      id: 'services', 
      name: 'Usługi', 
      description: 'Zarządzanie ofertą usług',
      icon: Users 
    },
    { 
      id: 'testimonials', 
      name: 'Opinie', 
      description: 'Opinie klientów z ocenami',
      icon: Star 
    },
    { 
      id: 'pricing', 
      name: 'Cennik', 
      description: 'Pakiety cenowe z funkcjami',
      icon: DollarSign 
    },
    { 
      id: 'faq', 
      name: 'FAQ', 
      description: 'Pytania i odpowiedzi',
      icon: HelpCircle 
    },
    { 
      id: 'contact', 
      name: 'Kontakt', 
      description: 'Dane kontaktowe',
      icon: Phone 
    },
    { 
      id: 'gallery', 
      name: 'Galeria', 
      description: 'Zarządzanie zdjęciami',
      icon: Image 
    },
    { 
      id: 'media', 
      name: 'Media', 
      description: 'Upload i zarządzanie plikami',
      icon: Upload 
    },
    { 
      id: 'settings', 
      name: 'Ustawienia', 
      description: 'Konfiguracja strony',
      icon: Settings 
    },
    { 
      id: 'email', 
      name: 'System Email', 
      description: 'EmailJS i statystyki',
      icon: Mail 
    }
  ];

  const updateContent = (updatedContent: SiteContent) => {
    onContentUpdate(updatedContent);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'hero':
        return (
          <div className="space-y-6">
            <div className="flex items-center mb-6">
              <Home className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Sekcja główna</h2>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Edytuj sekcję główną</h3>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="heroTitle" className="block text-sm font-medium text-gray-700 mb-2">
                    Główny tytuł
                  </label>
                  <input
                    type="text"
                    id="heroTitle"
                    value={content.hero?.title || ''}
                    onChange={(e) => handleContentChange('hero', 'title', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Pod Skrzydłem"
                  />
                </div>
                <div>
                  <label htmlFor="heroSubtitle" className="block text-sm font-medium text-gray-700 mb-2">
                    Podtytuł/Opis
                  </label>
                  <textarea
                    id="heroSubtitle"
                    value={content.hero?.subtitle || ''}
                    onChange={(e) => handleContentChange('hero', 'subtitle', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Odkryj magię lotu z naszymi profesjonalnymi instruktorami..."
                  />
                </div>
                <div>
                  <label htmlFor="heroVideoUrl" className="block text-sm font-medium text-gray-700 mb-2">
                    URL filmu w tle
                  </label>
                  <input
                    type="url"
                    id="heroVideoUrl"
                    value={content.hero?.videoUrl || ''}
                    onChange={(e) => handleContentChange('hero', 'videoUrl', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/video.mp4"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Link do filmu MP4, który będzie wyświetlany w tle sekcji głównej
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16 relative">
            {/* Mobile menu button */}
            <button
              onClick={toggleMobileMenu}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center">
              <Settings className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 mr-2 sm:mr-3" />
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 hidden sm:block">Panel Administratora</h1>
                <h1 className="text-lg font-bold text-gray-900 sm:hidden">Admin</h1>
                <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">Pod Skrzydłem</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Database Status */}
              <div className="flex items-center space-x-1 sm:space-x-2">
                {dbConnected ? (
                  <>
                    <Wifi className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                    <span className="text-xs sm:text-sm text-green-600 font-medium hidden sm:inline">Połączono</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                    <span className="text-xs sm:text-sm text-red-600 font-medium hidden sm:inline">Demo</span>
                  </>
                )}
              </div>
              
              {/* Logout Button */}
              <button
                onClick={onLogout}
                className="flex items-center px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <LogOut className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Wyloguj</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b sticky top-14 sm:top-16 z-40 hidden lg:block">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex space-x-2 sm:space-x-4 lg:space-x-8 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap min-w-0 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 flex-shrink-0" />
                  <span className="hidden sm:inline">{tab.name}</span>
                  <span className="sm:hidden text-xs">{tab.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        
        {/* Sidebar */}
        <div className={`fixed left-0 top-0 h-screen w-80 max-w-[85vw] bg-white shadow-xl transform transition-transform duration-300 ease-in-out overflow-y-auto flex flex-col ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          {/* Sidebar Header */}
          <div className="flex-shrink-0 flex items-center justify-between p-4 border-b bg-blue-50">
            <div className="flex items-center">
              <Settings className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h2 className="text-lg font-bold text-gray-900">Panel Admin</h2>
                <p className="text-sm text-gray-600">Pod Skrzydłem</p>
              </div>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Sidebar Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <div className="space-y-1 px-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <div>
                    <div className="font-medium">{tab.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{tab.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </nav>
          
          {/* Sidebar Footer */}
          <div className="flex-shrink-0 border-t p-4">
            <button
              onClick={onLogout}
              className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 mr-3" />
              <span className="font-medium">Wyloguj się</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:pt-6">
        {/* Mobile Tab Indicator */}
        <div className="lg:hidden mb-4 bg-white rounded-lg shadow-sm border p-3">
          <div className="flex items-center">
            {tabs.find(tab => tab.id === activeTab)?.icon && (
              <div className="mr-3">
                {React.createElement(tabs.find(tab => tab.id === activeTab)!.icon, { 
                  className: "w-5 h-5 text-blue-600" 
                })}
              </div>
            )}
            <div>
              <h2 className="font-semibold text-gray-900">
                {tabs.find(tab => tab.id === activeTab)?.name}
              </h2>
              <p className="text-sm text-gray-600">
                {tabs.find(tab => tab.id === activeTab)?.description}
              </p>
            </div>
          </div>
        </div>

        {activeTab === 'hero' && (
          <div className="space-y-4 sm:space-y-6 lg:space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                <span className="hidden sm:inline">Sekcja główna (Hero)</span>
                <span className="sm:hidden">Hero</span>
              </h2>
              <div className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-500">
                <Database className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden lg:inline">{dbConnected ? 'Zmiany są automatycznie zapisywane' : 'Tryb demo - zmiany nie są zapisywane'}</span>
                <span className="lg:hidden">{dbConnected ? 'Auto-save' : 'Demo'}</span>
              </div>
            </div>

            {/* Hero Section */}
            <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Edycja sekcji głównej</h3>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Tytuł główny</label>
                  <input
                    type="text"
                    value={content.hero?.title || ''}
                    onChange={(e) => handleContentChange('hero', 'title', e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Podtytuł</label>
                  <textarea
                    value={content.hero?.subtitle || ''}
                    onChange={(e) => handleContentChange('hero', 'subtitle', e.target.value)}
                    rows={2}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">URL filmu w tle</label>
                  <input
                    type="url"
                    value={content.hero?.videoUrl || ''}
                    onChange={(e) => handleContentChange('hero', 'videoUrl', e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                    placeholder="https://example.com/video.mp4"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="space-y-4 sm:space-y-6 lg:space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                <span className="hidden sm:inline">Zarządzanie usługami</span>
                <span className="sm:hidden">Usługi</span>
              </h2>
              <div className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-500">
                <Database className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden lg:inline">{dbConnected ? 'Zmiany są automatycznie zapisywane' : 'Tryb demo - zmiany nie są zapisywane'}</span>
                <span className="lg:hidden">{dbConnected ? 'Auto-save' : 'Demo'}</span>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">Usługi</h3>
                <button
                  onClick={() => handleAddArrayItem('services', {
                    title: 'Nowa usługa',
                    description: 'Opis nowej usługi',
                    features: ['Cecha 1', 'Cecha 2'],
                    badge: 'Nowe',
                    image: 'https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=800'
                  })}
                  className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center text-sm sm:text-base w-full sm:w-auto"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Dodaj usługę
                </button>
              </div>
              
              <div className="space-y-4 sm:space-y-6">
                {content.services?.map((service, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3 sm:p-4">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <h4 className="font-medium text-gray-900 text-sm sm:text-base">Usługa {index + 1}</h4>
                      <button
                        onClick={() => handleRemoveArrayItem('services', index)}
                        className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">Tytuł</label>
                        <input
                          type="text"
                          value={service.title}
                          onChange={(e) => handleArrayItemChange('services', index, 'title', e.target.value)}
                          className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">Badge</label>
                        <input
                          type="text"
                          value={service.badge}
                          onChange={(e) => handleArrayItemChange('services', index, 'badge', e.target.value)}
                          className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-3 sm:mt-4">
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">Opis</label>
                      <textarea
                        value={service.description}
                        onChange={(e) => handleArrayItemChange('services', index, 'description', e.target.value)}
                        rows={2}
                        className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                      />
                    </div>
                    
                    <div className="mt-3 sm:mt-4">
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">URL zdjęcia</label>
                      <input
                        type="url"
                        value={service.image}
                        onChange={(e) => handleArrayItemChange('services', index, 'image', e.target.value)}
                        className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    
                    <div className="mt-3 sm:mt-4">
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">Cechy (jedna na linię)</label>
                      <textarea
                        value={service.features?.join('\n') || ''}
                        onChange={(e) => handleArrayItemChange('services', index, 'features', e.target.value.split('\n').filter(f => f.trim()))}
                        rows={3}
                        className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                        placeholder="Cecha 1&#10;Cecha 2&#10;Cecha 3"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'testimonials' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Opinie klientów</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Database className="w-4 h-4" />
                <span>{dbConnected ? 'Zmiany są automatycznie zapisywane' : 'Tryb demo - zmiany nie są zapisywane'}</span>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Zarządzanie opiniami</h3>
                <button
                  onClick={() => handleAddArrayItem('testimonials', {
                    name: 'Nowy klient',
                    text: 'Świetne doświadczenie!',
                    rating: 5,
                    image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150'
                  })}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Dodaj opinię
                </button>
              </div>
              
              <div className="space-y-6">
                {content.testimonials?.map((testimonial, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Opinia {index + 1}</h4>
                      <button
                        onClick={() => handleRemoveArrayItem('testimonials', index)}
                        className="text-red-600 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Imię i nazwisko</label>
                        <input
                          type="text"
                          value={testimonial.name}
                          onChange={(e) => handleArrayItemChange('testimonials', index, 'name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Ocena (1-5)</label>
                        <select
                          value={testimonial.rating}
                          onChange={(e) => handleArrayItemChange('testimonials', index, 'rating', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value={1}>1 gwiazdka</option>
                          <option value={2}>2 gwiazdki</option>
                          <option value={3}>3 gwiazdki</option>
                          <option value={4}>4 gwiazdki</option>
                          <option value={5}>5 gwiazdek</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Treść opinii</label>
                      <textarea
                        value={testimonial.text}
                        onChange={(e) => handleArrayItemChange('testimonials', index, 'text', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">URL zdjęcia klienta</label>
                      <input
                        type="url"
                        value={testimonial.image}
                        onChange={(e) => handleArrayItemChange('testimonials', index, 'image', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Zarządzanie cennikiem</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Database className="w-4 h-4" />
                <span>{dbConnected ? 'Zmiany są automatycznie zapisywane' : 'Tryb demo - zmiany nie są zapisywane'}</span>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Cennik</h3>
                <button
                  onClick={() => handleAddArrayItem('pricing', {
                    title: 'Nowy pakiet',
                    price: '100 zł',
                    duration: '1 godzina',
                    features: ['Funkcja 1', 'Funkcja 2'],
                    popular: false,
                    premium: false
                  })}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Dodaj pakiet
                </button>
              </div>
              
              <div className="space-y-6">
                {content.pricing?.map((plan, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Pakiet {index + 1}</h4>
                      <button
                        onClick={() => handleRemoveArrayItem('pricing', index)}
                        className="text-red-600 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nazwa pakietu</label>
                        <input
                          type="text"
                          value={plan.title}
                          onChange={(e) => handleArrayItemChange('pricing', index, 'title', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cena</label>
                        <input
                          type="text"
                          value={plan.price}
                          onChange={(e) => handleArrayItemChange('pricing', index, 'price', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="350 zł"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Czas trwania</label>
                        <input
                          type="text"
                          value={plan.duration}
                          onChange={(e) => handleArrayItemChange('pricing', index, 'duration', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="20-30 min"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Funkcje (jedna na linię)</label>
                      <textarea
                        value={plan.features?.join('\n') || ''}
                        onChange={(e) => handleArrayItemChange('pricing', index, 'features', e.target.value.split('\n').filter(f => f.trim()))}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Funkcja 1&#10;Funkcja 2&#10;Funkcja 3"
                      />
                    </div>
                    
                    <div className="mt-4 flex space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={plan.popular || false}
                          onChange={(e) => handleArrayItemChange('pricing', index, 'popular', e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">Najpopularniejszy</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={plan.premium || false}
                          onChange={(e) => handleArrayItemChange('pricing', index, 'premium', e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">Premium</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Często zadawane pytania</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Database className="w-4 h-4" />
                <span>{dbConnected ? 'Zmiany są automatycznie zapisywane' : 'Tryb demo - zmiany nie są zapisywane'}</span>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Zarządzanie FAQ</h3>
                <button
                  onClick={() => handleAddArrayItem('faq', {
                    question: 'Nowe pytanie?',
                    answer: 'Odpowiedź na nowe pytanie.'
                  })}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Dodaj pytanie
                </button>
              </div>
              
              <div className="space-y-6">
                {content.faq?.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">Pytanie {index + 1}</h4>
                      <button
                        onClick={() => handleRemoveArrayItem('faq', index)}
                        className="text-red-600 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pytanie</label>
                        <input
                          type="text"
                          value={item.question}
                          onChange={(e) => handleArrayItemChange('faq', index, 'question', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Odpowiedź</label>
                        <textarea
                          value={item.answer}
                          onChange={(e) => handleArrayItemChange('faq', index, 'answer', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Informacje kontaktowe</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Database className="w-4 h-4" />
                <span>{dbConnected ? 'Zmiany są automatycznie zapisywane' : 'Tryb demo - zmiany nie są zapisywane'}</span>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Edycja danych kontaktowych</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Telefon</label>
                  <input
                    type="tel"
                    value={content.contact?.phone || ''}
                    onChange={(e) => handleContentChange('contact', 'phone', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={content.contact?.email || ''}
                    onChange={(e) => handleContentChange('contact', 'email', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Lokalizacja</label>
                  <input
                    type="text"
                    value={content.contact?.location || ''}
                    onChange={(e) => handleContentChange('contact', 'location', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Godziny pracy</label>
                  <input
                    type="text"
                    value={content.contact?.hours || ''}
                    onChange={(e) => handleContentChange('contact', 'hours', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                <span className="hidden sm:inline">Zarządzanie galerią</span>
                <span className="sm:hidden">Galeria</span>
              </h2>
              <div className="text-xs sm:text-sm text-gray-500">
                {content.gallery?.length || 0} zdjęć w galerii
              </div>
            </div>

            {/* Add Image URL */}
            <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Dodaj zdjęcie przez URL</h3>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                />
                <button
                  onClick={handleAddImageUrl}
                  className="bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center text-sm sm:text-base"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Dodaj
                </button>
              </div>
            </div>

            {/* Gallery Grid */}
            <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Aktualna galeria</h3>
              
              {!content.gallery || content.gallery.length === 0 ? (
                <div className="text-center py-8 sm:py-12 text-gray-500">
                  <Image className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
                  <p className="text-base sm:text-lg font-medium mb-2">Brak zdjęć w galerii</p>
                  <p className="text-xs sm:text-sm px-4">Dodaj pierwsze zdjęcie używając formularza powyżej lub zakładki Media</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                  {content.gallery.map((imageUrl, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden touch-manipulation">
                        <img
                          src={imageUrl}
                          alt={`Galeria ${index + 1}`}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMDAgMTAwSDE5MFYxOTBIMTAwVjEwMFoiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSI0IiBmaWxsPSJub25lIi8+CjxjaXJjbGUgY3g9IjEzMCIgY3k9IjEzMCIgcj0iMTAiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTEwMCAxNzBMMTMwIDEzMEwxNjAgMTcwSDE5MFYxOTBIMTAwVjE3MFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHRleHQgeD0iMTUwIiB5PSIyMzAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5Q0EzQUYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCI+QmzEhWQgxYJhZG93YW5pYTwvdGV4dD4KPC9zdmc+';
                          }}
                        />
                      </div>
                      
                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-red-600 text-white p-1 sm:p-1.5 rounded-full opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-red-700 touch-manipulation"
                        title="Usuń zdjęcie"
                      >
                        <X className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                      
                      {/* Image Index */}
                      <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 bg-black bg-opacity-50 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <MediaManager 
            onSelectMedia={handleAddImage}
            selectedUrl=""
            galleryImages={content.gallery || []}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSettings 
            content={content} 
            onContentUpdate={onContentUpdate}
          />
        )}

        {activeTab === 'email' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">System Email</h2>
              <div className="flex items-center space-x-2">
                <RefreshCw 
                  className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" 
                  onClick={() => setEmailStats(EmailService.getEmailStats())}
                />
                <span className="text-sm text-gray-500">Odśwież statystyki</span>
              </div>
            </div>

            {/* Email Stats */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Statystyki EmailJS</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Mail className="w-8 h-8 text-blue-600 mr-3" />
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{emailStats.sent}</div>
                      <div className="text-sm text-blue-700">Wysłane w tym miesiącu</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                    <div>
                      <div className="text-2xl font-bold text-green-600">{emailStats.remaining}</div>
                      <div className="text-sm text-green-700">Pozostało w tym miesiącu</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <BarChart3 className="w-8 h-8 text-gray-600 mr-3" />
                    <div>
                      <div className="text-2xl font-bold text-gray-600">{emailStats.limit}</div>
                      <div className="text-sm text-gray-700">Limit miesięczny</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Wykorzystanie miesięczne</span>
                  <span>{Math.round((emailStats.sent / emailStats.limit) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((emailStats.sent / emailStats.limit) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Reset: {new Date(emailStats.resetDate).toLocaleDateString('pl-PL')}
                </p>
              </div>
            </div>

            {/* EmailJS Configuration */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Konfiguracja EmailJS</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Mail className="w-6 h-6 text-blue-600 mr-3" />
                    <div>
                      <h4 className="font-medium text-gray-900">Status EmailJS</h4>
                      <p className="text-sm text-gray-600">
                        {content.settings?.emailjs?.enabled 
                          ? 'System email jest aktywny' 
                          : 'System email jest wyłączony'
                        }
                      </p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    content.settings?.emailjs?.enabled
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {content.settings?.emailjs?.enabled ? 'Aktywny' : 'Nieaktywny'}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service ID</label>
                    <input
                      type="text"
                      value={content.settings?.emailjs?.serviceId || ''}
                      onChange={(e) => {
                        const updatedContent = {
                          ...content,
                          settings: {
                            ...content.settings,
                            emailjs: {
                              ...content.settings?.emailjs,
                              serviceId: e.target.value,
                              enabled: content.settings?.emailjs?.enabled || false
                            }
                          }
                        };
                        onContentUpdate(updatedContent);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="service_xxxxxxx"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Template ID</label>
                    <input
                      type="text"
                      value={content.settings?.emailjs?.templateId || ''}
                      onChange={(e) => {
                        const updatedContent = {
                          ...content,
                          settings: {
                            ...content.settings,
                            emailjs: {
                              ...content.settings?.emailjs,
                              templateId: e.target.value,
                              enabled: content.settings?.emailjs?.enabled || false
                            }
                          }
                        };
                        onContentUpdate(updatedContent);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="template_xxxxxxx"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Public Key</label>
                    <input
                      type="text"
                      value={content.settings?.emailjs?.publicKey || ''}
                      onChange={(e) => {
                        const updatedContent = {
                          ...content,
                          settings: {
                            ...content.settings,
                            emailjs: {
                              ...content.settings?.emailjs,
                              publicKey: e.target.value,
                              enabled: content.settings?.emailjs?.enabled || false
                            }
                          }
                        };
                        onContentUpdate(updatedContent);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="user_xxxxxxxxxxxxxxxx"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <h4 className="font-medium text-gray-900">Włącz system email</h4>
                    <p className="text-sm text-gray-600">Aktywuj wysyłanie emaili przez formularz kontaktowy</p>
                  </div>
                  <button
                    onClick={() => {
                      const updatedContent = {
                        ...content,
                        settings: {
                          ...content.settings,
                          emailjs: {
                            ...content.settings?.emailjs,
                            enabled: !content.settings?.emailjs?.enabled,
                            serviceId: content.settings?.emailjs?.serviceId || '',
                            templateId: content.settings?.emailjs?.templateId || '',
                            publicKey: content.settings?.emailjs?.publicKey || ''
                          }
                        }
                      };
                      onContentUpdate(updatedContent);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                      content.settings?.emailjs?.enabled ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        content.settings?.emailjs?.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h4 className="font-medium text-blue-900 mb-3">Instrukcja konfiguracji EmailJS</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
                <li>Utwórz konto na <a href="https://emailjs.com" target="_blank" rel="noopener noreferrer" className="underline">emailjs.com</a></li>
                <li>Dodaj nowy serwis email (Gmail, Outlook, itp.)</li>
                <li>Utwórz szablon email z polami: from_name, from_email, phone, message</li>
                <li>Skopiuj Service ID, Template ID i Public Key do pól powyżej</li>
                <li>Włącz system email przełącznikiem</li>
                <li>Przetestuj formularz kontaktowy na stronie głównej</li>
              </ol>
            </div>
          </div>
        )}

        {activeSection === 'branding' && (
          <div className="space-y-8">
            <div className="flex items-center mb-6">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                <Wind className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Branding</h2>
                <p className="text-gray-600">Zarządzaj logo i nazwą firmy</p>
              </div>
            </div>

            {/* Logo Settings */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Logo firmy</h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="showLogo"
                    checked={content.branding?.showLogo || false}
                    onChange={(e) => {
                      const updatedContent = {
                        ...content,
                        branding: {
                          ...content.branding,
                          showLogo: e.target.checked
                        }
                      };
                      onContentUpdate(updatedContent);
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="showLogo" className="text-sm font-medium text-gray-700">
                    Użyj logo zamiast ikony
                  </label>
                </div>

                {content.branding?.showLogo && (
                  <div>
                    <label htmlFor="logoUrl" className="block text-sm font-medium text-gray-700 mb-2">
                      URL logo
                    </label>
                    <input
                      type="url"
                      id="logoUrl"
                      value={content.branding?.logoUrl || ''}
                      onChange={(e) => {
                        const updatedContent = {
                          ...content,
                          branding: {
                            ...content.branding,
                            logoUrl: e.target.value
                          }
                        };
                        onContentUpdate(updatedContent);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://example.com/logo.png"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Zalecane wymiary: 200x80px (PNG lub SVG)
                    </p>
                  </div>
                )}

                <div>
                  <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
                    Nazwa firmy
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    value={content.branding?.companyName || 'Pod Skrzydłem'}
                    onChange={(e) => {
                      const updatedContent = {
                        ...content,
                        branding: {
                          ...content.branding,
                          companyName: e.target.value
                        }
                      };
                      onContentUpdate(updatedContent);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Pod Skrzydłem"
                  />
                </div>

                {/* Preview */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Podgląd:</h4>
                  <div className="flex items-center">
                    {content.branding?.showLogo && content.branding?.logoUrl ? (
                      <img 
                        src={content.branding.logoUrl} 
                        alt="Logo preview" 
                        className="h-8 w-auto mr-3"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04IDhIMjRWMjRIOFY4WiIgc3Ryb2tlPSIjOUNBM0FGIiBzdHJva2Utd2lkdGg9IjIiIGZpbGw9Im5vbmUiLz4KPHRleHQgeD0iMTYiIHk9IjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOUNBM0FGIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTAiPkxPR088L3RleHQ+Cjwvc3ZnPgo=';
                        }}
                      />
                    ) : (
                      <Wind className="w-8 h-8 text-blue-600 mr-3" />
                    )}
                    <span className="text-xl font-bold text-gray-900">
                      {content.branding?.companyName || "Pod Skrzydłem"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;