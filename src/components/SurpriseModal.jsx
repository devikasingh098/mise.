import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, RotateCw, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRandomMeal } from '../services/recipeApi';
import {
  buildEditorialExcerpt,
  estimateCookTime,
  formatShortArea,
  parseIngredients,
} from '../utils/recipeUtils';

export function SurpriseModal() {
  const { isSurpriseOpen, closeSurprise, isFavorite, toggleFavorite } = useApp();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadRandom = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const randomMeal = await getRandomMeal();
      if (!randomMeal) throw new Error('No recipe returned.');
      setMeal(randomMeal);
    } catch (err) {
      setError(err.message || 'Could not fetch a random recipe.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSurpriseOpen) return;
    document.body.style.overflow = 'hidden';
    loadRandom();
    const onKey = (e) => {
      if (e.key === 'Escape') closeSurprise();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isSurpriseOpen, loadRandom, closeSurprise]);

  if (!isSurpriseOpen) return null;

  const saved = meal ? isFavorite(meal.idMeal) : false;
  const time = meal ? estimateCookTime(meal) : null;
  const keyIngredients = meal
    ? parseIngredients(meal)
        .slice(0, 4)
        .map((i) => i.name)
    : [];

  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSurprise();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Surprise recipe generator"
    >
      <div className="modal" style={{ background: 'var(--lavender)' }}>
        <button
          type="button"
          className="modal__close"
          onClick={closeSurprise}
          aria-label="Close surprise recipe modal"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        <span className="sticker sticker--butter">Recipe Roulette</span>
        <h2
          className="display"
          style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)', margin: '0.65rem 0 0', textTransform: 'uppercase' }}
        >
          Let fate pick dinner.
        </h2>

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" className="btn btn--paper btn--sm" onClick={loadRandom}>
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="surprise-card">
            <div className="skeleton" style={{ aspectRatio: '4 / 3', width: '100%' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="skeleton" style={{ width: '40%', height: 14 }} />
              <div className="skeleton" style={{ width: '90%', height: 34 }} />
              <div className="skeleton" style={{ width: '100%', height: 16 }} />
            </div>
          </div>
        )}

        {!loading && meal && (
          <div className="surprise-card">
            <div className="surprise-card__media">
              <img src={meal.strMealThumb} alt={meal.strMeal} className="surprise-card__img" />
            </div>

            <div>
              <div className="recipe-card__meta" style={{ marginBottom: '0.5rem' }}>
                <span className="recipe-card__pill">{formatShortArea(meal.strArea)}</span>
                <span className="recipe-card__pill">{meal.strCategory}</span>
                {time?.label && <span className="recipe-card__pill">~{time.label}</span>}
              </div>

              <h3 className="display" style={{ fontSize: 'clamp(1.55rem, 2.6vw, 2.15rem)', margin: '0.4rem 0 0.65rem' }}>
                {meal.strMeal}
              </h3>

              <p style={{ fontSize: 14.5, margin: '0 0 0.85rem', fontWeight: 500 }}>
                {buildEditorialExcerpt(meal, 145)}
              </p>

              {keyIngredients.length > 0 && (
                <p style={{ fontSize: 12.5, fontWeight: 700, margin: '0 0 1.25rem' }}>
                  With: {keyIngredients.join(', ')}
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                <Link
                  to={`/recipe/${meal.idMeal}`}
                  className="btn btn--tomato"
                  onClick={closeSurprise}
                >
                  <span>Open recipe</span>
                  <ArrowRight size={15} strokeWidth={2.5} />
                </Link>
                <button type="button" className="btn btn--butter" onClick={loadRandom}>
                  <RotateCw size={15} strokeWidth={2.5} />
                  <span>Spin again</span>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  style={{
                    width: 50,
                    height: 50,
                    background: saved ? 'var(--tomato)' : 'var(--paper)',
                    color: saved ? 'var(--paper)' : 'var(--ink)',
                  }}
                  onClick={() => toggleFavorite(meal)}
                  aria-label={saved ? 'Remove from saved' : 'Save recipe'}
                >
                  <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
