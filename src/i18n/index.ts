import en from './en.json';
import hi from './hi.json';
import kn from './kn.json';
import type { Language } from '../types/domain';

export const dictionaries = { en, hi, kn } as const;

export type Dictionary = typeof en;

export function getDictionary(lang: Language): Dictionary {
  return dictionaries[lang] ?? en;
}

export const LANGUAGE_LABELS: Record<Language, { native: string; short: string }> = {
  en: { native: 'English', short: 'EN' },
  hi: { native: 'हिन्दी', short: 'हिं' },
  kn: { native: 'ಕನ್ನಡ', short: 'ಕ' },
};
