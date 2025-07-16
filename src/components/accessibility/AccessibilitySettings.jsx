import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Settings as SettingsIcon, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AccessibilitySettings() {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState(() => {
    if (typeof window === 'undefined') return {};
    return JSON.parse(localStorage.getItem('accessibilitySettings') || '{}');
  });

  // Apply settings on mount and when they change
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Initialize with default values if not set
    const defaultSettings = {
      highContrast: false,
      reducedMotion: false,
      fontSize: '1',
      lineHeight: '1.5',
      ...settings
    };
    
    // Save to localStorage
    localStorage.setItem('accessibilitySettings', JSON.stringify(defaultSettings));
    
    // Apply high contrast
    const root = document.documentElement;
    if (defaultSettings.highContrast) {
      root.classList.add('high-contrast');
      root.style.setProperty('--primary', '#000000');
      root.style.setProperty('--primary-foreground', '#ffffff');
      root.style.setProperty('--background', '#ffffff');
      root.style.setProperty('--foreground', '#000000');
    } else {
      root.classList.remove('high-contrast');
      // Reset to default theme colors
      root.style.removeProperty('--primary');
      root.style.removeProperty('--primary-foreground');
      root.style.removeProperty('--background');
      root.style.removeProperty('--foreground');
    }
    
    // Apply reduced motion
    if (defaultSettings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
    
    // Apply font size (clamp between 0.8 and 2.0 for safety)
    const fontSize = Math.min(Math.max(parseFloat(defaultSettings.fontSize) || 1, 0.8), 2.0);
    root.style.setProperty('--font-size-scale', fontSize);
    
    // Apply line height (clamp between 1.2 and 2.5 for safety)
    const lineHeight = Math.min(Math.max(parseFloat(defaultSettings.lineHeight) || 1.5, 1.2), 2.5);
    root.style.setProperty('--line-height-scale', lineHeight);
    
    // Log current settings for debugging
    console.log('Applied accessibility settings:', {
      highContrast: defaultSettings.highContrast,
      reducedMotion: defaultSettings.reducedMotion,
      fontSize: fontSize,
      lineHeight: lineHeight
    });
  }, [settings]);

  const toggleSetting = (setting) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const updateSetting = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const resetSettings = () => {
    setSettings({});
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-4 bottom-4 bg-primary text-primary-foreground p-3 rounded-full shadow-lg z-40 hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        aria-label="Configurações de acessibilidade"
      >
        <SettingsIcon className="h-6 w-6" />
      </button>
    );
  }

  return (
    <div 
      role="dialog"
      aria-labelledby="accessibility-settings-title"
      className="fixed right-4 bottom-4 w-80 bg-card border rounded-lg shadow-xl z-50 p-4"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 id="accessibility-settings-title" className="text-lg font-semibold">
          Configurações de Acessibilidade
        </h2>
        <button
          onClick={() => setIsOpen(false)}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Fechar configurações"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="font-medium">Tamanho do texto</h3>
          <div className="flex items-center space-x-2">
            {['0.875', '1', '1.125', '1.25'].map((size) => (
              <button
                key={size}
                onClick={() => updateSetting('fontSize', size === '1' ? null : size)}
                className={cn(
                  'px-3 py-1 rounded border',
                  (settings.fontSize === size || (!settings.fontSize && size === '1')) 
                    ? 'bg-primary text-primary-foreground border-primary' 
                    : 'border-input hover:bg-accent hover:text-accent-foreground'
                )}
                aria-pressed={(settings.fontSize === size || (!settings.fontSize && size === '1'))}
              >
                {size === '0.875' ? 'Pequeno' : 
                 size === '1' ? 'Padrão' : 
                 size === '1.125' ? 'Grande' : 'Muito Grande'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-medium">Altura da linha</h3>
          <div className="flex items-center space-x-2">
            {['1.2', '1.5', '1.8', '2'].map((height) => (
              <button
                key={height}
                onClick={() => updateSetting('lineHeight', height === '1.5' ? null : height)}
                className={cn(
                  'px-3 py-1 rounded border',
                  (settings.lineHeight === height || (!settings.lineHeight && height === '1.5')) 
                    ? 'bg-primary text-primary-foreground border-primary' 
                    : 'border-input hover:bg-accent hover:text-accent-foreground'
                )}
                aria-pressed={(settings.lineHeight === height || (!settings.lineHeight && height === '1.5'))}
              >
                {height === '1.2' ? 'Compacto' : 
                 height === '1.5' ? 'Padrão' : 
                 height === '1.8' ? 'Amplo' : 'Muito Amplo'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={settings.highContrast || false}
              onChange={() => toggleSetting('highContrast')}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span>Alto contraste</span>
          </label>

          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={settings.reducedMotion || false}
              onChange={() => toggleSetting('reducedMotion')}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span>Reduzir movimento</span>
          </label>
        </div>

        <div className="pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={resetSettings}
            className="w-full"
          >
            Redefinir configurações
          </Button>
        </div>
      </div>
    </div>
  );
}
