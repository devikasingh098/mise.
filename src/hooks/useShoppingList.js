import { useCallback, useEffect, useState } from 'react';
import { categorizeIngredient, normalizeIngredientName } from '../utils/recipeUtils';

const STORAGE_KEY = 'mise_shopping_list';

function readList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useShoppingList(onNotify) {
  const [items, setItems] = useState(readList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addItem = useCallback(
    ({ name, measure = '', category, recipeTitle = 'Custom', recipeId = null }) => {
      const trimmed = (name || '').trim();
      if (!trimmed) return;
      const key = normalizeIngredientName(trimmed);
      const resolvedCategory = category || categorizeIngredient(trimmed);

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => normalizeIngredientName(item.name) === key && !item.purchased
        );
        if (existingIndex !== -1) {
          const updated = [...prev];
          const existing = updated[existingIndex];
          const nextMeasure =
            measure && existing.measure && existing.measure !== measure
              ? `${existing.measure} + ${measure}`
              : measure || existing.measure;
          updated[existingIndex] = {
            ...existing,
            measure: nextMeasure,
            recipeTitle:
              existing.recipeTitle === recipeTitle
                ? existing.recipeTitle
                : `${existing.recipeTitle}, ${recipeTitle}`,
          };
          return updated;
        }
        return [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: trimmed,
            measure: measure.trim(),
            category: resolvedCategory,
            recipeTitle,
            recipeId,
            purchased: false,
            addedAt: Date.now(),
          },
          ...prev,
        ];
      });
      onNotify?.(`Added ${trimmed} to shopping list.`);
    },
    [onNotify]
  );

  const addManyItems = useCallback(
    (ingredients, recipeTitle = '', recipeId = null) => {
      if (!Array.isArray(ingredients) || ingredients.length === 0) return;
      setItems((prev) => {
        const next = [...prev];
        for (const ing of ingredients) {
          const trimmed = (ing.name || '').trim();
          if (!trimmed) continue;
          const key = normalizeIngredientName(trimmed);
          const idx = next.findIndex(
            (item) => normalizeIngredientName(item.name) === key && !item.purchased
          );
          if (idx !== -1) {
            const existing = next[idx];
            const nextMeasure =
              ing.measure && existing.measure && !existing.measure.includes(ing.measure)
                ? `${existing.measure} + ${ing.measure}`
                : ing.measure || existing.measure;
            next[idx] = {
              ...existing,
              measure: nextMeasure,
              recipeTitle:
                recipeTitle && !existing.recipeTitle.includes(recipeTitle)
                  ? `${existing.recipeTitle}, ${recipeTitle}`
                  : existing.recipeTitle,
            };
          } else {
            next.unshift({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              name: trimmed,
              measure: (ing.measure || '').trim(),
              category: ing.category || categorizeIngredient(trimmed),
              recipeTitle: recipeTitle || 'Recipe',
              recipeId,
              purchased: false,
              addedAt: Date.now(),
            });
          }
        }
        return next;
      });
      onNotify?.(
        `Added ${ingredients.length} ingredient${ingredients.length === 1 ? '' : 's'} to shopping list.`
      );
    },
    [onNotify]
  );

  const togglePurchased = useCallback((id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      )
    );
  }, []);

  const removeItem = useCallback(
    (id) => {
      setItems((prev) => prev.filter((item) => item.id !== id));
      onNotify?.('Removed item from shopping list.');
    },
    [onNotify]
  );

  const clearCompleted = useCallback(() => {
    setItems((prev) => {
      const remaining = prev.filter((item) => !item.purchased);
      const removedCount = prev.length - remaining.length;
      if (removedCount > 0) {
        onNotify?.(`Cleared ${removedCount} completed item${removedCount === 1 ? '' : 's'}.`);
      }
      return remaining;
    });
  }, [onNotify]);

  const clearAll = useCallback(() => {
    setItems([]);
    onNotify?.('Cleared shopping list.');
  }, [onNotify]);

  return {
    items,
    addItem,
    addManyItems,
    togglePurchased,
    removeItem,
    clearCompleted,
    clearAll,
  };
}
