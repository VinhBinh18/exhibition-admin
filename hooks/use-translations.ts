'use client';

import { useLanguage } from '@/lib/contexts/language-context';
import enMessages from '@/messages/en.json';
import viMessages from '@/messages/vi.json';

const messages = {
  en: enMessages,
  vi: viMessages,
};

export function useTranslations(namespace: keyof typeof enMessages) {
  const { language } = useLanguage();
  const translations = messages[language][namespace];

  return function t(key: string) {
    return translations[key as keyof typeof translations] || key;
  };
} 