import {
  ingredientMatches,
  normalizeIngredientName,
  parseIngredients,
} from '../utils/recipeUtils.js';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const CACHE_TTL_MS = 10 * 60 * 1000;

const memoryCache = new Map();

function readSessionCache(key) {
  try {
    const raw = sessionStorage.getItem(`mise_cache_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > CACHE_TTL_MS) {
      sessionStorage.removeItem(`mise_cache_${key}`);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeSessionCache(key, data) {
  try {
    sessionStorage.setItem(
      `mise_cache_${key}`,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchJson(endpoint, { useCache = true } = {}) {
  if (useCache && memoryCache.has(endpoint)) {
    const entry = memoryCache.get(endpoint);
    if (Date.now() - entry.ts < CACHE_TTL_MS) return entry.data;
  }
  if (useCache) {
    const cached = readSessionCache(endpoint);
    if (cached) {
      memoryCache.set(endpoint, { ts: Date.now(), data: cached });
      return cached;
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const response = await fetch(`${BASE_URL}/${endpoint}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`API request failed (${response.status})`);
    }
    const data = await response.json();
    if (useCache) {
      memoryCache.set(endpoint, { ts: Date.now(), data });
      writeSessionCache(endpoint, data);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw new Error(err.message || 'Unable to reach TheMealDB right now.');
  } finally {
    clearTimeout(timeout);
  }
}

/** 1. Search recipes by name: search.php?s= */
export async function searchMealsByName(query) {
  const q = encodeURIComponent(query.trim());
  const data = await fetchJson(`search.php?s=${q}`);
  return data.meals || [];
}

/** 2. Search recipes by first letter: search.php?f= */
export async function searchMealsByLetter(letter) {
  const l = encodeURIComponent(letter.trim().charAt(0).toLowerCase());
  const data = await fetchJson(`search.php?f=${l}`);
  return data.meals || [];
}

/** 3. Filter by single ingredient: filter.php?i= */
export async function filterMealsByIngredient(ingredient) {
  const formatted = encodeURIComponent(ingredient.trim().toLowerCase().replace(/\s+/g, '_'));
  const data = await fetchJson(`filter.php?i=${formatted}`);
  return data.meals || [];
}

/** 4. Filter by category: filter.php?c= */
export async function filterMealsByCategory(category) {
  const c = encodeURIComponent(category.trim());
  const data = await fetchJson(`filter.php?c=${c}`);
  return data.meals || [];
}

/** 5. Filter by area/cuisine: filter.php?a= */
export async function filterMealsByArea(area) {
  const a = encodeURIComponent(area.trim());
  const data = await fetchJson(`filter.php?a=${a}`);
  return data.meals || [];
}

/** 6. Lookup full recipe details: lookup.php?i= */
export async function lookupMealById(id) {
  const data = await fetchJson(`lookup.php?i=${encodeURIComponent(id)}`);
  return data.meals && data.meals[0] ? data.meals[0] : null;
}

/** 7. Random recipe: random.php (never cached) */
export async function getRandomMeal() {
  const data = await fetchJson('random.php', { useCache: false });
  return data.meals && data.meals[0] ? data.meals[0] : null;
}

/** 8. List categories: categories.php */
export async function getCategories() {
  const data = await fetchJson('categories.php');
  return data.categories || [];
}

/** 9. List areas/cuisines: list.php?a=list */
export async function getAreas() {
  const data = await fetchJson('list.php?a=list');
  const seen = new Set();
  const areas = [];
  for (const item of data.meals || []) {
    const name = item.strArea?.trim();
    if (!name || name === 'Unknown' || seen.has(name)) continue;
    seen.add(name);
    areas.push(name);
  }
  return areas.sort((a, b) => a.localeCompare(b));
}

/** 10. List all ingredients: list.php?i=list */
export async function getIngredientsList() {
  const data = await fetchJson('list.php?i=list');
  const seen = new Set();
  const ingredients = [];
  for (const item of data.meals || []) {
    const name = item.strIngredient?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    ingredients.push(name);
  }
  return ingredients;
}

/** Hydrate a batch of meal IDs in parallel with small concurrency. */
export async function hydrateMeals(ids, limit = 16) {
  const uniqueIds = [...new Set(ids.filter(Boolean))].slice(0, limit);
  const results = [];
  const chunkSize = 6;
  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const slice = uniqueIds.slice(i, i + chunkSize);
    const settled = await Promise.allSettled(slice.map((id) => lookupMealById(id)));
    for (const res of settled) {
      if (res.status === 'fulfilled' && res.value) {
        results.push(res.value);
      }
    }
  }
  return results;
}

/**
 * Multi-ingredient search helper.
 * Because TheMealDB free API only filters by ONE ingredient at a time,
 * we query `filter.php?i=` for each ingredient (plus sensible plural/singular fallbacks),
 * score overlaps client-side, hydrate top candidates via `lookup.php?i=`,
 * and verify exact vs partial ingredient matches against full recipe ingredient lists.
 */
export async function searchByMultipleIngredients(selectedIngredients, maxHydrate = 24) {
  const cleaned = [...new Set(selectedIngredients.map((i) => i.trim()).filter(Boolean))];
  if (cleaned.length === 0) return [];

  // Query each ingredient (with gentle fallback to singular/plural if empty)
  const listResults = await Promise.all(
    cleaned.map(async (ing) => {
      let meals = await filterMealsByIngredient(ing);
      if (meals.length === 0 && ing.toLowerCase().endsWith('s')) {
        meals = await filterMealsByIngredient(ing.slice(0, -1));
      } else if (meals.length === 0) {
        meals = await filterMealsByIngredient(`${ing}s`);
      }
      // If still empty, try searching by name to grab candidates containing the ingredient
      if (meals.length === 0) {
        meals = await searchMealsByName(ing);
      }
      return { ingredient: ing, meals };
    })
  );

  // Tally how many ingredient queries returned each mealId
  const candidateMap = new Map();
  for (const { ingredient, meals } of listResults) {
    for (const meal of meals) {
      if (!meal?.idMeal) continue;
      const existing = candidateMap.get(meal.idMeal);
      if (existing) {
        existing.queryHits.add(normalizeIngredientName(ingredient));
      } else {
        candidateMap.set(meal.idMeal, {
          idMeal: meal.idMeal,
          preview: meal,
          queryHits: new Set([normalizeIngredientName(ingredient)]),
        });
      }
    }
  }

  // Sort candidates by query overlap first so we hydrate the most promising dishes
  const rankedCandidates = [...candidateMap.values()].sort(
    (a, b) => b.queryHits.size - a.queryHits.size
  );

  const idsToHydrate = rankedCandidates.slice(0, maxHydrate).map((c) => c.idMeal);
  const fullMeals = await hydrateMeals(idsToHydrate, maxHydrate);

  // Accurately score every hydrated meal against all selected ingredients
  const scored = fullMeals.map((meal) => {
    const recipeIngredients = parseIngredients(meal).map((i) => i.name);
    const matched = [];
    const missing = [];

    for (const target of cleaned) {
      const found = recipeIngredients.some((rIng) => ingredientMatches(rIng, target));
      if (found) matched.push(target);
      else missing.push(target);
    }

    return {
      ...meal,
      _ingredientMatch: {
        matched,
        missing,
        matchCount: matched.length,
        totalSelected: cleaned.length,
        isExact: missing.length === 0 && matched.length > 0,
      },
    };
  });

  // Sort: exact matches first, then highest match count, then fewest total ingredients
  scored.sort((a, b) => {
    if (a._ingredientMatch.isExact !== b._ingredientMatch.isExact) {
      return a._ingredientMatch.isExact ? -1 : 1;
    }
    if (b._ingredientMatch.matchCount !== a._ingredientMatch.matchCount) {
      return b._ingredientMatch.matchCount - a._ingredientMatch.matchCount;
    }
    return parseIngredients(a).length - parseIngredients(b).length;
  });

  return scored.filter((m) => m._ingredientMatch.matchCount > 0);
}

/**
 * Fetch meals across one or more areas (used for composite regions like Mediterranean).
 */
export async function fetchMealsByAreas(areas, hydrateLimit = 18) {
  const uniqueAreas = [...new Set(areas.filter(Boolean))];
  const settled = await Promise.allSettled(
    uniqueAreas.map((area) => filterMealsByArea(area))
  );
  const combined = [];
  const seen = new Set();
  for (const res of settled) {
    if (res.status === 'fulfilled') {
      for (const m of res.value) {
        if (m?.idMeal && !seen.has(m.idMeal)) {
          seen.add(m.idMeal);
          combined.push(m);
        }
      }
    }
  }
  return hydrateMeals(
    combined.map((m) => m.idMeal),
    hydrateLimit
  );
}
