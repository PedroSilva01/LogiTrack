import React, { React, { useState, useEffect, forwardRef } } from 'react';
;
import { Button } from '../ui/button';
import { X, Accessibility, Contrast, Type, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '../../lib/utils';
const AccessibilitySettings = forwardRef(({ onClose, className, style }, ref) => {
  const [settings, setSettings] = useState(() => {
    if (typeof window === 'undefined') return {
      highContrast: false,
      reducedMotion: false,
      fontSize: '1',
      lineHeight: '1.5',
    };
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
      // Apply high contrast colors directly to ensure they take effect
      Object.entries({
        '--background': '#ffffff',
        '--foreground': '#000000',
        '--primary': '#000000',
        '--primary-foreground': '#ffffff',
        '--secondary': '#f0f0f0',
        '--secondary-foreground': '#000000',
        '--muted': '#e5e5e5',
        '--muted-foreground': '#404040',
        '--accent': '#f0f0f0',
        '--accent-foreground': '#000000',
        '--destructive': '#d80000',
        '--destructive-foreground': '#ffffff',
        '--border': '#000000',
        '--input': '#ffffff',
        '--ring': '#000000',
      }).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    } else {
      root.classList.remove('high-contrast');
      // Reset to theme colors by removing inline styles
      [
        '--background', '--foreground', '--primary', '--primary-foreground',
        '--secondary', '--secondary-foreground', '--muted', '--muted-foreground',
        '--accent', '--accent-foreground', '--destructive', '--destructive-foreground',
        '--border', '--input', '--ring'
      ].forEach(prop => {
        root.style.removeProperty(prop);
      });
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

  return (
    <div 
      className={cn(
        'w-full bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 space-y-4 border border-gray-200 dark:border-gray-700',
        className
      )}
      style={style}
    >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Accessibility className="h-5 w-5" />
            Acessibilidade
          </h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
            aria-label="Fechar configurações de acessibilidade"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Contrast className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm font-medium">Alto Contraste</span>
            </div>
            <Button
              variant={settings.highContrast ? 'default' : 'outline'}
              size="sm"
              className="w-full justify-between"
              onClick={() => setSettings(prev => ({
                ...prev,
                highContrast: !prev.highContrast
              }))}
            >
              <span>Alto Contraste</span>
              <span>{settings.highContrast ? 'Ativado' : 'Desativado'}</span>
            </Button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Type className="h-4 w-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm font-medium">Tamanho do Texto</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setSettings(prev => ({
                  ...prev,
                  fontSize: Math.max(0.8, parseFloat(prev.fontSize || 1) - 0.1).toFixed(1)
                }))}
                aria-label="Diminuir tamanho do texto"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <div className="flex-1 text-center text-sm">
                {Math.round(parseFloat(settings.fontSize || 1) * 100)}%
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setSettings(prev => ({
                  ...prev,
                  fontSize: Math.min(2, parseFloat(prev.fontSize || 1) + 0.1).toFixed(1)
                }))}
                aria-label="Aumentar tamanho do texto"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Espaçamento entre Linhas</span>
              <span className="text-xs text-gray-500">
                {Math.round(parseFloat(settings.lineHeight || 1.5) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="2"
              step="0.1"
              value={settings.lineHeight || 1.5}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                lineHeight: parseFloat(e.target.value).toFixed(1)
              }))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              aria-label="Ajustar espaçamento entre linhas"
            />
          </div>
          
          <Button
            variant="outline"
            className="w-full mt-2 text-sm"
            onClick={() => {
              setSettings({
                highContrast: false,
                reducedMotion: false,
                fontSize: '1',
                lineHeight: '1.5',
              });
            }}
          >
            Redefinir para Padrão
          </Button>
        </div>
    </div>
  );
});

AccessibilitySettings.displayName = 'AccessibilitySettings';

export default AccessibilitySettings;
