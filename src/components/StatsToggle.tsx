import React from 'react';
import { BarChart3, Eye, EyeOff } from 'lucide-react';

interface StatsToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

const StatsToggle: React.FC<StatsToggleProps> = ({ enabled, onChange }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <BarChart3 className="w-6 h-6 text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Sekcja statystyk</h3>
            <p className="text-sm text-gray-600">
              Pokaż lub ukryj sekcję ze statystykami na stronie głównej
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className={`text-sm font-medium ${enabled ? 'text-green-600' : 'text-gray-500'}`}>
            {enabled ? 'Włączone' : 'Wyłączone'}
          </span>
          
          <button
            onClick={() => onChange(!enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              enabled ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          
          <div className="text-gray-400">
            {enabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </div>
        </div>
      </div>
      
      {/* Preview */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600 mb-2">Podgląd sekcji statystyk:</p>
        <div className={`grid grid-cols-4 gap-2 ${!enabled ? 'opacity-50 grayscale' : ''}`}>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">500+</div>
            <div className="text-xs text-gray-600">Klientów</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">15</div>
            <div className="text-xs text-gray-600">Lat</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">1000+</div>
            <div className="text-xs text-gray-600">Godzin</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">100%</div>
            <div className="text-xs text-gray-600">Bezpieczeństwo</div>
          </div>
        </div>
        {!enabled && (
          <div className="text-center mt-2">
            <span className="text-xs text-red-500 font-medium">UKRYTE NA STRONIE</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsToggle;