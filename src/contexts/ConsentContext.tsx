import { createContext, useState, useContext, useEffect } from 'react';
const ConsentContext = createContext();

export const ConsentProvider = ({ children }) => {
  const [consent, setConsent] = useState(() => {
    // Check localStorage for existing consent
    if (typeof window !== 'undefined') {
      const savedConsent = localStorage.getItem('cookieConsent');
      return savedConsent ? JSON.parse(savedConsent) : null;
    }
    return null;
  });

  const [isConsentBannerOpen, setIsConsentBannerOpen] = useState(!consent);

  const acceptCookies = () => {
    const newConsent = {
      necessary: true,
      preferences: true,
      statistics: true,
      marketing: true,
      timestamp: new Date().toISOString()
    };
    setConsent(newConsent);
    localStorage.setItem('cookieConsent', JSON.stringify(newConsent));
    setIsConsentBannerOpen(false);
  };

  const rejectCookies = () => {
    const newConsent = {
      necessary: true, // Necessary cookies cannot be rejected
      preferences: false,
      statistics: false,
      marketing: false,
      timestamp: new Date().toISOString()
    };
    setConsent(newConsent);
    localStorage.setItem('cookieConsent', JSON.stringify(newConsent));
    setIsConsentBannerOpen(false);
  };

  const updateConsent = (updates) => {
    const newConsent = {
      ...consent,
      ...updates,
      timestamp: new Date().toISOString()
    };
    setConsent(newConsent);
    localStorage.setItem('cookieConsent', JSON.stringify(newConsent));
  };

  useEffect(() => {
    // Check if we're in the browser
    if (typeof window !== 'undefined') {
      const savedConsent = localStorage.getItem('cookieConsent');
      if (savedConsent) {
        setConsent(JSON.parse(savedConsent));
        setIsConsentBannerOpen(false);
      } else {
        setIsConsentBannerOpen(true);
      }
    }
  }, []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        isConsentBannerOpen,
        acceptCookies,
        rejectCookies,
        updateConsent,
        setIsConsentBannerOpen,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
};

export const useConsent = () => {
  const context = useContext(ConsentContext);
  if (context === undefined) {
    throw new Error('useConsent must be used within a ConsentProvider');
  }
  return context;
};

export default ConsentContext;
