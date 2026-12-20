import { useCallback, useEffect, useState } from 'react';
import { estimateCookTime, formatShortArea } from '../utils/recipeUtils';

const STORAGE_KEY = 'mise_favorites';

function readFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useFavorites(onNotify) {
  const [favorites, setFavorites] = useState(readFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  const isFavorite = useCallback(
    (idMeal) => favorites.some((item) => item.idMeal === String(idMeal)),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (meal) => {
      if (!meal?.idMeal) return;
      const id = String(meal.idMeal);
      const exists = favorites.some((item) => item.idMeal === id);

      if (exists) {
        setFavorites((prev) => prev.filter((item) => item.idMeal !== id));
        onNotify?.(`Removed "${meal.strMeal}" from saved recipes.`);
      } else {
        const time = estimateCookTime(meal);
        const snapshot = {
          idMeal: id,
          strMeal: meal.strMeal,
          strMealThumb: meal.strMealThumb,
          strArea: formatShortArea(meal.strArea),
          strCategory: meal.strCategory || 'Recipe',
          estimatedTime: time.label,
          savedAt: Date.now(),
        };
        setFavorites((prev) => [snapshot, ...prev.filter((item) => item.idMeal !== id)]);
        onNotify?.(`Saved "${meal.strMeal}" to your collection.`);
      }
    },
    [favorites, onNotify]
  );

  const removeFavorite = useCallback(
    (idMeal) => {
      const target = favorites.find((item) => item.idMeal === String(idMeal));
      setFavorites((prev) => prev.filter((item) => item.idMeal !== String(idMeal)));
      if (target) {
        onNotify?.(`Removed "${target.strMeal}" from saved recipes.`);
      }
    },
    [favorites, onNotify]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    onNotify?.('Cleared all saved recipes.');
  }, [onNotify]);

  return { favorites, isFavorite, toggleFavorite, removeFavorite, clearFavorites };
}
