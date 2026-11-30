import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { translate, LANGUAGES } from '../i18n/translations';
import { setActiveLocale } from '../utils/helpers';
import { useAuth } from './AuthContext';

const LanguageContext = createContext(null);

const readStored = () => {
  try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; }
};

export const LanguageProvider = ({ children }) => {
  const { user } = useAuth();
  const [lang, setLangState] = useState(readStored);

  // Server preference wins once the user is loaded
  useEffect(() => {
    if (user?.language && LANGUAGES.some((l) => l.code === user.language)) setLangState(user.language);
  }, [user?.language]);

  const dir = LANGUAGES.find((l) => l.code === lang)?.dir || 'ltr';

  // Keep the helpers' locale in sync during render so children format correctly
  setActiveLocale(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try { localStorage.setItem('lang', lang); } catch { /* storage unavailable */ }
  }, [lang, dir]);

  const setLang = useCallback((code) => {
    if (LANGUAGES.some((l) => l.code === code)) setLangState(code);
  }, []);

  const value = useMemo(() => ({
    lang,
    dir,
    setLang,
    t: (key, vars) => translate(lang, key, vars),
    // Translate a category name when we know it, otherwise show it as typed (custom categories)
    tc: (name) => {
      const k = `cat.${name}`;
      const out = translate(lang, k);
      return out === k ? name : out;
    },
  }), [lang, dir, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
};
