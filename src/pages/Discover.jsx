import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCw, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOODS, WORLD_CUISINES } from '../data/editorial';
import {
  fetchMealsByAreas,
  filterMealsByArea,
  filterMealsByCategory,
  getAreas,
  getCategories,
  hydrateMeals,
  searchByMultipleIngredients,
  searchMealsByLetter,
  searchMealsByName,
} from '../services/recipeApi';
import { classifyDietary, estimateCookTime } from '../utils/recipeUtils';
import { IngredientPlayground } from '../components/IngredientPlayground';
import { RecipeGrid } from '../components/RecipeGrid';
import { RecipeGridSkeleton } from '../components/LoadingSkeleton';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openSurprise } = useApp();

  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);

  const urlQuery = searchParams.get('q') || '';
  const urlIngredients = searchParams.get('ingredients') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlArea = searchParams.get('area') || '';
  const urlCuisine = searchParams.get('cuisine') || '';
  const urlMood = searchParams.get('mood') || '';
  const urlLetter = searchParams.get('letter') || '';
  const urlTab = searchParams.get('tab') || '';

  const [nameInput, setNameInput] = useState(urlQuery);
  const [ingredients, setIngredients] = useState(
    urlIngredients
      ? urlIngredients.split(',').map((s) => s.trim()).filter(Boolean)
      : []
  );
  const [showIngredientMode, setShowIngredientMode] = useState(
    Boolean(urlIngredients) || urlTab === 'ingredients'
  );
  const [dietFilter, setDietFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default'); // default | az | time

  const [rawMeals, setRawMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeContextLabel, setActiveContextLabel] = useState('Across the Archive');

  useEffect(() => {
    setNameInput(urlQuery);
    if (urlIngredients) {
      setIngredients(urlIngredients.split(',').map((s) => s.trim()).filter(Boolean));
      setShowIngredientMode(true);
    } else if (urlTab === 'ingredients') {
      setShowIngredientMode(true);
    }
  }, [urlQuery, urlIngredients, urlTab]);

  useEffect(() => {
    Promise.all([getCategories(), getAreas()])
      .then(([cats, areaList]) => {
        setCategories(cats);
        setAreas(areaList);
      })
      .catch(() => {});
  }, []);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let meals = [];
      let label = 'Across the Archive';

      const ingList = urlIngredients
        ? urlIngredients.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      if (ingList.length > 0) {
        label = `Matching: ${ingList.join(', ')}`;
        meals = await searchByMultipleIngredients(ingList, 28);
      } else if (urlQuery.trim()) {
        label = `Search: "${urlQuery.trim()}"`;
        meals = await searchMealsByName(urlQuery.trim());
      } else if (urlLetter) {
        label = `Letter ${urlLetter.toUpperCase()}`;
        meals = await searchMealsByLetter(urlLetter);
      } else if (urlMood) {
        const mood = MOODS.find((m) => m.id === urlMood);
        if (mood) {
          label = mood.title;
          if (mood.queryType === 'category') {
            const batches = await Promise.allSettled(
              mood.queries.map((c) => filterMealsByCategory(c))
            );
            const ids = [];
            const seen = new Set();
            for (const b of batches) {
              if (b.status === 'fulfilled') {
                for (const m of b.value.slice(0, 8)) {
                  if (!seen.has(m.idMeal)) {
                    seen.add(m.idMeal);
                    ids.push(m.idMeal);
                  }
                }
              }
            }
            meals = await hydrateMeals(ids, 18);
          } else {
            const batches = await Promise.allSettled(
              mood.queries.map((q) => searchMealsByName(q))
            );
            const seen = new Set();
            for (const b of batches) {
              if (b.status === 'fulfilled') {
                for (const m of b.value) {
                  if (!seen.has(m.idMeal)) {
                    seen.add(m.idMeal);
                    meals.push(m);
                  }
                }
              }
            }
            if (mood.maxTime) {
              const quick = meals.filter(
                (m) => (estimateCookTime(m).total || 999) <= mood.maxTime + 10
              );
              if (quick.length >= 3) meals = quick;
            }
          }
        }
      } else if (urlCuisine) {
        const cuisine = WORLD_CUISINES.find((c) => c.id === urlCuisine);
        if (cuisine) {
          label = `${cuisine.name} Kitchen`;
          meals = await fetchMealsByAreas(cuisine.areas, 18);
        }
      } else if (urlCategory && urlArea) {
        label = `${urlArea} · ${urlCategory}`;
        const [catList, areaList] = await Promise.all([
          filterMealsByCategory(urlCategory),
          filterMealsByArea(urlArea),
        ]);
        const areaIds = new Set(areaList.map((m) => m.idMeal));
        meals = await hydrateMeals(
          catList.filter((m) => areaIds.has(m.idMeal)).map((m) => m.idMeal),
          18
        );
      } else if (urlCategory) {
        label = `Category: ${urlCategory}`;
        const list = await filterMealsByCategory(urlCategory);
        meals = await hydrateMeals(list.map((m) => m.idMeal), 18);
      } else if (urlArea) {
        label = `${urlArea} Cuisine`;
        const list = await filterMealsByArea(urlArea);
        meals = await hydrateMeals(list.map((m) => m.idMeal), 18);
      } else {
        const seeds = ['c', 'p', 's'];
        const settled = await Promise.allSettled(seeds.map((l) => searchMealsByLetter(l)));
        const seen = new Set();
        for (const res of settled) {
          if (res.status === 'fulfilled') {
            for (const m of res.value.slice(0, 7)) {
              if (!seen.has(m.idMeal)) {
                seen.add(m.idMeal);
                meals.push(m);
              }
            }
          }
        }
      }

      setRawMeals(meals);
      setActiveContextLabel(label);
    } catch (err) {
      setError(err.message || 'Failed to load recipes.');
      setRawMeals([]);
    } finally {
      setLoading(false);
    }
  }, [urlQuery, urlIngredients, urlCategory, urlArea, urlCuisine, urlMood, urlLetter]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const filteredMeals = useMemo(() => {
    const base = rawMeals.filter((meal) => {
      if (urlCategory && (urlIngredients || urlQuery) && meal.strCategory !== urlCategory) {
        return false;
      }
      if (urlArea && (urlIngredients || urlQuery) && meal.strArea !== urlArea) {
        return false;
      }
      if (dietFilter !== 'all') {
        const diet = classifyDietary(meal);
        if (dietFilter === 'veg' && !diet.isVegetarian) return false;
        if (dietFilter === 'vegan' && !diet.isVegan) return false;
        if (dietFilter === 'nonveg' && diet.isVegetarian) return false;
      }
      if (timeFilter !== 'all') {
        const { total } = estimateCookTime(meal);
        if (total !== null) {
          if (timeFilter === 'under30' && total > 30) return false;
          if (timeFilter === '30to60' && (total <= 30 || total > 60)) return false;
          if (timeFilter === 'over60' && total <= 60) return false;
        }
      }
      return true;
    });

    if (sortBy === 'az') {
      return [...base].sort((a, b) => a.strMeal.localeCompare(b.strMeal));
    }
    if (sortBy === 'time') {
      return [...base].sort(
        (a, b) => (estimateCookTime(a).total || 999) - (estimateCookTime(b).total || 999)
      );
    }
    return base;
  }, [rawMeals, urlCategory, urlArea, urlIngredients, urlQuery, dietFilter, timeFilter, sortBy]);

  const exactCount = filteredMeals.filter((m) => m._ingredientMatch?.isExact).length;

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setNameInput('');
    setIngredients([]);
    setDietFilter('all');
    setTimeFilter('all');
    setSortBy('default');
    setSearchParams({});
  };

  const hasActiveFilter =
    Boolean(urlQuery || urlIngredients || urlCategory || urlArea || urlCuisine || urlMood || urlLetter) ||
    dietFilter !== 'all' ||
    timeFilter !== 'all' ||
    sortBy !== 'default';

  return (
    <div className="page-enter">
      <header className="page-hero block--mint">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <span className="sticker sticker--butter">Recipe Lab</span>
            <h1 className="page-hero__title">Discover recipes</h1>
            <p className="page-hero__desc">
              Search by dish name, stack ingredients from your fridge, filter by cuisine, mood,
              diet, or estimated cook time.
            </p>
          </div>
          <button type="button" className="btn btn--tomato" onClick={openSurprise}>
            <RotateCw size={15} strokeWidth={2.5} />
            <span>Spin random</span>
          </button>
        </div>
      </header>

      <div className="container" style={{ paddingBottom: '4.5rem' }}>
        <section className="discover-panel" aria-label="Search and filter recipes">
          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn--sm ${!showIngredientMode ? 'btn--ink' : 'btn--paper'}`}
              onClick={() => setShowIngredientMode(false)}
            >
              Search by name
            </button>
            <button
              type="button"
              className={`btn btn--sm ${showIngredientMode ? 'btn--tomato' : 'btn--paper'}`}
              onClick={() => setShowIngredientMode(true)}
            >
              Search by ingredients
            </button>
          </div>

          {!showIngredientMode ? (
            <form
              className="discover-search-row"
              onSubmit={(e) => {
                e.preventDefault();
                updateParams({
                  q: nameInput.trim(),
                  ingredients: '',
                  letter: '',
                  mood: '',
                  cuisine: '',
                  tab: '',
                });
              }}
            >
              <div className="search-field">
                <Search size={18} strokeWidth={2.4} />
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Try Pasta, Biryani, Shakshuka, Curry…"
                  aria-label="Search recipes by name"
                />
                {nameInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput('');
                      if (urlQuery) updateParams({ q: '' });
                    }}
                    aria-label="Clear search query"
                  >
                    <X size={16} strokeWidth={2.5} />
                  </button>
                )}
              </div>
              <button type="submit" className="btn btn--tomato">
                Search
              </button>
            </form>
          ) : (
            <IngredientPlayground
              selected={ingredients}
              onChange={setIngredients}
              onSearch={(list) =>
                updateParams({
                  ingredients: list.join(','),
                  q: '',
                  letter: '',
                  mood: '',
                  cuisine: '',
                  tab: 'ingredients',
                })
              }
              isSearching={loading}
              buttonLabel="FIND MY RECIPES"
            />
          )}

          <div className="filter-bar">
            <div className="filter-group">
              <label htmlFor="f-cat">Category</label>
              <select
                id="f-cat"
                className="filter-select"
                value={urlCategory}
                onChange={(e) =>
                  updateParams({ category: e.target.value, mood: '', cuisine: '', letter: '', q: '' })
                }
              >
                <option value="">All</option>
                {categories.map((cat) => (
                  <option key={cat.idCategory} value={cat.strCategory}>
                    {cat.strCategory}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-area">Cuisine</label>
              <select
                id="f-area"
                className="filter-select"
                value={urlArea}
                onChange={(e) =>
                  updateParams({ area: e.target.value, cuisine: '', mood: '', letter: '', q: '' })
                }
              >
                <option value="">All</option>
                {areas.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-time">Time</label>
              <select
                id="f-time"
                className="filter-select"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="all">Any</option>
                <option value="under30">Under 30m</option>
                <option value="30to60">30–60m</option>
                <option value="over60">60m+</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-sort">Sort</label>
              <select
                id="f-sort"
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Relevance</option>
                <option value="az">Name A–Z</option>
                <option value="time">Fastest first</option>
              </select>
            </div>

            <div className="diet-toggle" role="group" aria-label="Dietary filter">
              {[
                { id: 'all', label: 'All' },
                { id: 'veg', label: 'Veg' },
                { id: 'vegan', label: 'Vegan' },
                { id: 'nonveg', label: 'Non-Veg' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={dietFilter === opt.id ? 'is-active' : ''}
                  onClick={() => setDietFilter(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {hasActiveFilter && (
              <button type="button" className="btn btn--butter btn--sm" onClick={clearAllFilters}>
                <X size={13} strokeWidth={2.5} />
                Clear filters
              </button>
            )}
          </div>

          <div className="alpha-strip" aria-label="Browse by first letter">
            <span className="eyebrow" style={{ marginRight: '0.4rem' }}>A–Z:</span>
            {ALPHABET.map((letter) => (
              <button
                key={letter}
                type="button"
                className={`alpha-btn ${urlLetter.toUpperCase() === letter ? 'is-active' : ''}`}
                onClick={() =>
                  updateParams({
                    letter: letter.toLowerCase(),
                    q: '',
                    ingredients: '',
                    category: '',
                    area: '',
                    cuisine: '',
                    mood: '',
                    tab: '',
                  })
                }
              >
                {letter}
              </button>
            ))}
          </div>
        </section>

        <div className="results-meta">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="sticker sticker--butter">{activeContextLabel}</span>
            {!loading && (
              <span>
                {filteredMeals.length} recipe{filteredMeals.length === 1 ? '' : 's'}
                {urlIngredients && exactCount > 0 ? ` (${exactCount} exact)` : ''}
              </span>
            )}
          </div>
          {urlCuisine === 'mediterranean' && (
            <span className="sticker sticker--lavender">Greek · Spanish · Turkish · Lebanese · Moroccan</span>
          )}
        </div>

        {urlIngredients && !loading && (
          <div className="api-note">
            <strong>Heads up on multi-ingredient matching:</strong> TheMealDB&rsquo;s free API
            filters one ingredient per request, so mise. compares full recipe ingredient lists
            client-side, ranks exact matches first, and flags what&rsquo;s missing.
          </div>
        )}

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" className="btn btn--paper btn--sm" onClick={fetchResults}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <RecipeGridSkeleton count={9} columns={3} />
        ) : filteredMeals.length > 0 ? (
          <RecipeGrid meals={filteredMeals} columns={3} />
        ) : (
          <div className="empty-state">
            <span className="sticker sticker--tomato">Empty Pan</span>
            <h2 className="empty-state__title">Nothing matched that exact combo!</h2>
            <p className="empty-state__desc">
              Try loosening a filter, dropping an ingredient, or spinning the wheel for something
              unexpected.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--ink" onClick={clearAllFilters}>
                Reset filters
              </button>
              <button type="button" className="btn btn--butter" onClick={openSurprise}>
                <RotateCw size={14} strokeWidth={2.5} />
                Spin random
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
