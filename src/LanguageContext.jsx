import { createContext, useState, useContext, useEffect } from 'react';
import { translations } from './translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('preferred-lang') || 'pt');

  useEffect(() => {
    localStorage.setItem('preferred-lang', lang);
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  }, [lang]);

  const t = translations[lang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="language-switcher">
      <button 
        className={lang === 'pt' ? 'active' : ''} 
        onClick={() => setLang('pt')}
      >
        <span className="flag">🇧🇷</span> PT
      </button>
      <button 
        className={lang === 'en' ? 'active' : ''} 
        onClick={() => setLang('en')}
      >
        <span className="flag">🇺🇸</span> EN
      </button>
      <button 
        className={lang === 'es' ? 'active' : ''} 
        onClick={() => setLang('es')}
      >
        <span className="flag">🇪🇸</span> ES
      </button>
    </div>
  );
}
