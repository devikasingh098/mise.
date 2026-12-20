import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useFavorites } from '../hooks/useFavorites';
import { useShoppingList } from '../hooks/useShoppingList';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSurpriseOpen, setIsSurpriseOpen] = useState(false);

  const notify = useCallback((message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const favoritesState = useFavorites(notify);
  const shoppingListState = useShoppingList(notify);

  const value = useMemo(
    () => ({
      ...favoritesState,
      shoppingList: shoppingListState,
      toasts,
      notify,
      dismissToast,
      isSearchOpen,
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      isSurpriseOpen,
      openSurprise: () => setIsSurpriseOpen(true),
      closeSurprise: () => setIsSurpriseOpen(false),
    }),
    [
      favoritesState,
      shoppingListState,
      toasts,
      notify,
      dismissToast,
      isSearchOpen,
      isSurpriseOpen,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
