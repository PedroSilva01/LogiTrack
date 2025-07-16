import { useEffect, useState } from 'react';
import { Button } from '../ui/button';
import { X } from 'lucide-react';

function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      setVisible(true);
    }
  }, []);

  const handleAcceptAll = () => {
    const allConsent = {
      necessary: true,
      analytics: true,
      marketing: true,
      date: new Date().toISOString(),
    };
    localStorage.setItem('cookieConsent', JSON.stringify(allConsent));
    setVisible(false);
    // Initialize analytics and marketing scripts here
  };

  const handleSavePreferences = () => {
    const consent = {
      ...preferences,
      date: new Date().toISOString(),
    };
    localStorage.setItem('cookieConsent', JSON.stringify(consent));
    setVisible(false);
    // Initialize selected scripts based on preferences
  };

  if (!visible) return null;

  return (
    <div 
      role="dialog" 
      aria-labelledby="cookie-consent-heading"
      className="fixed bottom-0 left-0 right-0 bg-card border-t p-4 shadow-lg z-50"
    >
      <div className="container mx-auto max-w-4xl">
        <div className="flex justify-between items-start mb-4">
          <h2 id="cookie-consent-heading" className="text-lg font-semibold">
            Configurações de Cookies
          </h2>
          <button 
            onClick={() => setVisible(false)}
            aria-label="Fechar"
            className="text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>
        
        {!showSettings ? (
          <>
            <p className="mb-4">
              Nós utilizamos cookies para melhorar sua experiência. Ao continuar navegando, você concorda com a nossa 
              <a href="/politica-de-privacidade" className="text-primary underline ml-1">
                Política de Privacidade
              </a>.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleAcceptAll}>
                Aceitar todos
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowSettings(true)}
              >
                Personalizar preferências
              </Button>
            </div>
          </>
        ) : (
          <div>
            <p className="mb-4">
              Selecione suas preferências de cookies:
            </p>
            
            <div className="space-y-3 mb-4">
              <label className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  checked={preferences.necessary} 
                  disabled
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span>Cookies necessários (obrigatório)</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  checked={preferences.analytics} 
                  onChange={(e) => setPreferences({...preferences, analytics: e.target.checked})}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span>Cookies de análise</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  checked={preferences.marketing} 
                  onChange={(e) => setPreferences({...preferences, marketing: e.target.checked})}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span>Cookies de marketing</span>
              </label>
            </div>
            
            <div className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={() => setShowSettings(false)}
              >
                Voltar
              </Button>
              <Button onClick={handleSavePreferences}>
                Salvar preferências
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ConsentBanner;
