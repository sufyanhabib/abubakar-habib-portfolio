import { useState, useEffect } from 'react';
import { Language } from '@/types/tutorial';
import { readStorage, writeStorage } from '@/lib/storage';

export function usePersistedLanguage(defaultLang: Language = 'hinglish') {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = readStorage('preferred_lang');
      return saved === 'english' || saved === 'hinglish' ? saved : defaultLang;
    }
    return defaultLang;
  });

  useEffect(() => {
    writeStorage('preferred_lang', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'hinglish' ? 'english' : 'hinglish');
  };

  return { language, setLanguage, toggleLanguage };
}
