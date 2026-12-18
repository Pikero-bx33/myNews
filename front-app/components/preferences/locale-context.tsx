import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { isLocale, type Locale, uiText } from '@/data/ui';

const storageKey = 'mynews.interface-language';
const LocaleContext = createContext<{
  locale: Locale;
  copy: (typeof uiText)[Locale];
  isReady: boolean;
  setLocale: (locale: Locale) => void;
  getLocaleVersion: () => number;
} | null>(null);

async function readLocale() {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : window.localStorage.getItem(storageKey);
  return SecureStore.getItemAsync(storageKey);
}

async function writeLocale(locale: Locale) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.localStorage.setItem(storageKey, locale);
  } else {
    await SecureStore.setItemAsync(storageKey, locale);
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setCurrentLocale] = useState<Locale>('fr');
  const [isReady, setIsReady] = useState(false);
  const pendingWrite = useRef(Promise.resolve());
  const localeVersion = useRef(0);

  useEffect(() => {
    let active = true;
    void readLocale().then((stored) => {
      if (active && isLocale(stored)) setCurrentLocale(stored);
    }).catch(() => undefined).finally(() => {
      if (active) setIsReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    localeVersion.current += 1;
    setCurrentLocale(next);
    pendingWrite.current = pendingWrite.current.then(() => writeLocale(next)).catch(() => undefined);
  }, []);
  const getLocaleVersion = useCallback(() => localeVersion.current, []);

  return (
    <LocaleContext.Provider value={{ locale, copy: uiText[locale], isReady, setLocale, getLocaleVersion }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used inside LocaleProvider.');
  return context;
}
