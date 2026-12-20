import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Favorites() {
  const { favorites, removeFavorite, clearFavorites } = useApp();
  const [query, setQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const cuisines = useMemo(() => {
    const set = new Set(favorites.map((f) => f.strArea).filter(Boolean));
    return [...set].sort();
  }, [favorites]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return favorites.filter((meal) => {
      if (cuisineFilter && meal.strArea !== cuisineFilter) return false;
      if (!q) return true;
      return (
        meal.strMeal.toLowerCase().includes(q) ||
        (meal.strArea || '').toLowerCase().includes(q) ||
        (meal.strCategory || '').toLowerCase().includes(q)
      );
    });
  }, [favorites, query, cuisineFilter]);

  return (
    <div className="page-enter">
      <header className="page-hero block--tomato">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <span className="sticker sticker--butter">Your Stash</span>
            <h1 className="page-hero__title">Saved recipes</h1>
            <p className="page-hero__desc">
              Every dish you bookmarked for later, persisted right in your browser.
            </p>
          </div>

          {favorites.length > 0 && (
            <div>
              {confirmClear ? (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn--sm btn--ink"
                    onClick={() => {
                      clearFavorites();
                      setConfirmClear(false);
                    }}
                  >
                    Confirm clear ({favorites.length})
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--paper"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn--sm btn--paper"
                  onClick={() => setConfirmClear(true)}
                >
                  <Trash2 size={14} strokeWidth={2.4} />
                  <span>Clear all</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="container" style={{ padding: '2.5rem var(--gutter) 5rem' }}>
        {favorites.length === 0 ? (
          <div className="empty-state">
            <Bookmark size={34} strokeWidth={2} style={{ color: 'var(--tomato)', margin: '0 auto' }} />
            <h2 className="empty-state__title">Your recipe box is empty!</h2>
            <p className="empty-state__desc">
              Tap the bookmark button on any dish to stash it here for easy weeknight cooking.
            </p>
            <Link to="/discover" className="btn btn--tomato">
              Discover recipes
            </Link>
          </div>
        ) : (
          <>
            <div className="discover-panel" style={{ marginTop: 0 }}>
              <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
                <div className="search-field" style={{ flex: '1 1 300px', maxWidth: 460 }}>
                  <Search size={18} strokeWidth={2.3} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search saved recipes…"
                    aria-label="Search saved recipes"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                      <X size={15} strokeWidth={2.5} />
                    </button>
                  )}
                </div>

                {cuisines.length > 1 && (
                  <div className="filter-group">
                    <label htmlFor="saved-cuisine">Cuisine</label>
                    <select
                      id="saved-cuisine"
                      className="filter-select"
                      value={cuisineFilter}
                      onChange={(e) => setCuisineFilter(e.target.value)}
                    >
                      <option value="">All</option>
                      {cuisines.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="results-meta">
              <span className="sticker sticker--butter">
                {filtered.length} of {favorites.length} saved
              </span>
            </div>

            {filtered.length > 0 ? (
              <div className="recipe-grid">
                {filtered.map((meal) => (
                  <article key={meal.idMeal} className="recipe-card">
                    <button
                      type="button"
                      className="recipe-card__fav is-saved"
                      onClick={() => removeFavorite(meal.idMeal)}
                      aria-label={`Remove ${meal.strMeal} from saved`}
                      title="Remove from saved"
                    >
                      <X size={16} strokeWidth={2.8} />
                    </button>

                    <Link to={`/recipe/${meal.idMeal}`} className="recipe-card__link">
                      <div className="recipe-card__media">
                        <img
                          src={meal.strMealThumb}
                          alt={meal.strMeal}
                          className="recipe-card__img"
                          loading="lazy"
                        />
                      </div>
                      <div className="recipe-card__body">
                        <div className="recipe-card__meta">
                          <span className="recipe-card__pill">{meal.strArea || 'Global'}</span>
                          <span className="recipe-card__pill">{meal.strCategory}</span>
                          {meal.estimatedTime && (
                            <span className="recipe-card__pill">~{meal.estimatedTime}</span>
                          )}
                        </div>
                        <h3 className="recipe-card__title">{meal.strMeal}</h3>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2 className="empty-state__title">No saved recipes match that search.</h2>
                <button
                  type="button"
                  className="btn btn--butter"
                  onClick={() => {
                    setQuery('');
                    setCuisineFilter('');
                  }}
                >
                  Clear search
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
