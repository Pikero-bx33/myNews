import { createContext, type ReactNode, useContext, useMemo, useRef } from 'react';

type FeedRefreshContextValue = {
  getPreferencesVersion: () => number;
  markPreferencesSaved: () => void;
};

const FeedRefreshContext = createContext<FeedRefreshContextValue | null>(null);

export function FeedRefreshProvider({ children }: { children: ReactNode }) {
  const preferencesVersion = useRef(0);
  const value = useMemo(() => ({
    getPreferencesVersion: () => preferencesVersion.current,
    markPreferencesSaved: () => { preferencesVersion.current += 1; },
  }), []);

  return (
    <FeedRefreshContext.Provider value={value}>
      {children}
    </FeedRefreshContext.Provider>
  );
}

export function useFeedRefresh() {
  const context = useContext(FeedRefreshContext);

  if (!context) {
    throw new Error('useFeedRefresh must be used inside FeedRefreshProvider.');
  }

  return context;
}
