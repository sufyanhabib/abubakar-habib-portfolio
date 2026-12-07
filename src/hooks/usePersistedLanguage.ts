import { useState, useEffect } from 'react';
import { Language } from '@/types/tutorial';
import { getStoredValue, setStoredValue } from '@/lib/storage';

export function usePersistedLanguage(defaultLang: Language = 'hinglish') {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      return (getStoredValue('preferred_lang') as Language | null) || defaultLang;
    }
    return defaultLang;
  });

  useEffect(() => {
    setStoredValue('preferred_lang', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'hinglish' ? 'english' : 'hinglish');
  };

  return { language, setLanguage, toggleLanguage };
}
