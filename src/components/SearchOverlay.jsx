import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { searchMealsByName } from '../services/recipeApi';
import { formatShortArea } from '../utils/recipeUtils';

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSearchOpen) return;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const meals = await searchMealsByName(trimmed);
        if (!cancelled) setResults(meals.slice(0, 6));
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  if (!isSearchOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    closeSearch();
    if (trimmed) {
      navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/discover');
    }
  };

  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSearch();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search mise. recipes"
    >
      <div className="modal" style={{ marginTop: '2rem', maxWidth: 720 }}>
        <button
          type="button"
          className="modal__close"
          onClick={closeSearch}
          aria-label="Close search"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        <span className="sticker sticker--tomato">Quick Search</span>
        <form onSubmit={handleSubmit} className="search-field" style={{ marginTop: '1rem' }}>
          <Search size={19} strokeWidth={2.4} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a dish, craving, or wild idea…"
            aria-label="Search recipes"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={16} strokeWidth={2.5} />
            </button>
          )}
        </form>

        <div className="search-overlay__results">
          {loading && <p style={{ fontWeight: 600 }}>Searching kitchen archive…</p>}

          {!loading && query.trim().length >= 2 && results.length === 0 && (
            <p style={{ fontWeight: 500 }}>
              Nothing named &ldquo;{query}&rdquo;. Try{' '}
              <button
                type="button"
                style={{ color: 'var(--tomato)', textDecoration: 'underline', fontWeight: 700 }}
                onClick={() => {
                  closeSearch();
                  navigate(`/discover?ingredients=${encodeURIComponent(query.trim())}`);
                }}
              >
                matching by ingredient
              </button>
              !
            </p>
          )}

          {results.map((meal) => (
            <Link
              key={meal.idMeal}
              to={`/recipe/${meal.idMeal}`}
              className="search-result-row"
              onClick={closeSearch}
            >
              <img src={meal.strMealThumb} alt={meal.strMeal} />
              <div>
                <div className="display" style={{ fontSize: '1.15rem' }}>
                  {meal.strMeal}
                </div>
                <div className="eyebrow" style={{ color: 'var(--muted)', marginTop: 2 }}>
                  {formatShortArea(meal.strArea)} · {meal.strCategory}
                </div>
              </div>
              <ArrowRight size={16} strokeWidth={2.5} />
            </Link>
          ))}
        </div>

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '2px dashed rgba(23,23,23,0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="eyebrow">Try:</span>
            {['Ramen', 'Shakshuka', 'Pasta', 'Curry'].map((term) => (
              <button
                key={term}
                type="button"
                className="sticker sticker--paper"
                onClick={() => setQuery(term)}
              >
                {term}
              </button>
            ))}
          </div>

          <button type="button" className="btn btn--ink btn--sm" onClick={handleSubmit}>
            <span>{query.trim() ? 'See all results' : 'Open Discover'}</span>
            <ArrowRight size={14} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
