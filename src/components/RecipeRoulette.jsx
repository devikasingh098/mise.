import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Clock, RotateCw, Sparkles } from 'lucide-react';
import { getRandomMeal } from '../services/recipeApi';
import { useApp } from '../context/AppContext';
import {
  buildEditorialExcerpt,
  estimateCookTime,
  formatShortArea,
} from '../utils/recipeUtils';

const WHEEL_SEGMENTS = [
  { label: 'Spicy!', angle: 30, fg: '#F8F5ED' },
  { label: 'Cozy', angle: 90, fg: '#171717' },
  { label: 'Fresh', angle: 150, fg: '#171717' },
  { label: 'Surprise', angle: 210, fg: '#171717' },
  { label: 'Saucy', angle: 270, fg: '#F8F5ED' },
  { label: 'Bold', angle: 330, fg: '#171717' },
];

export function RecipeRoulette() {
  const { isFavorite, toggleFavorite } = useApp();
  const [meal, setMeal] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState(null);
  const spinTimerRef = useRef(null);

  const spinWheel = useCallback(async () => {
    if (spinning) return;
    setSpinning(true);
    setError(null);

    const extraTurns = 4 + Math.floor(Math.random() * 2);
    const randomAngle = Math.floor(Math.random() * 360);
    setRotation((prev) => prev + extraTurns * 360 + randomAngle);

    try {
      const [fetched] = await Promise.all([
        getRandomMeal(),
        new Promise((resolve) => {
          spinTimerRef.current = setTimeout(resolve, 1450);
        }),
      ]);
      if (!fetched) throw new Error('No recipe returned.');
      setMeal(fetched);
    } catch (err) {
      setError(err.message || 'Could not spin a recipe right now.');
    } finally {
      setSpinning(false);
    }
  }, [spinning]);

  useEffect(() => {
    let active = true;
    getRandomMeal()
      .then((initial) => {
        if (active && initial) setMeal(initial);
      })
      .catch(() => {
        // User can retry via spin button
      });
    return () => {
      active = false;
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, []);

  const saved = meal ? isFavorite(meal.idMeal) : false;
  const time = meal ? estimateCookTime(meal) : null;

  return (
    <div className="roulette-layout">
      <div>
        <div className="roulette-wheel-wrap">
          <div className="roulette-pointer" aria-hidden="true" />
          <div
            className="roulette-wheel"
            style={{ transform: `rotate(${rotation}deg)` }}
            aria-hidden="true"
          >
            {WHEEL_SEGMENTS.map((seg) => (
              <span
                key={seg.label}
                className="roulette-wheel__label"
                style={{
                  transform: `translateY(-50%) rotate(${seg.angle - 90}deg)`,
                  color: seg.fg,
                }}
              >
                {seg.label}
              </span>
            ))}
          </div>

          <button
            type="button"
            className="roulette-hub"
            onClick={spinWheel}
            disabled={spinning}
            aria-label="Spin the recipe roulette"
          >
            <RotateCw
              size={22}
              strokeWidth={2.5}
              style={spinning ? { animation: 'spinSlow 0.7s linear infinite' } : undefined}
            />
            <span>{spinning ? 'WAIT…' : 'SPIN!'}</span>
          </button>
        </div>

        <p
          className="hand"
          style={{
            fontSize: '1.5rem',
            textAlign: 'center',
            margin: '1.25rem 0 0',
          }}
        >
          ↑ Tap the wheel for a real random dish
        </p>
      </div>

      <div>
        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" className="btn btn--paper btn--sm" onClick={spinWheel}>
              Retry
            </button>
          </div>
        )}

        <div className="roulette-card" aria-live="polite">
          {spinning ? (
            <div>
              <div className="skeleton" style={{ aspectRatio: '16 / 10', width: '100%' }} />
              <div className="skeleton skeleton-line skeleton-line--short" />
              <div className="skeleton skeleton-line skeleton-line--title" />
              <div className="skeleton skeleton-line" />
            </div>
          ) : meal ? (
            <>
              <div className="roulette-card__media">
                <img
                  src={meal.strMealThumb}
                  alt={meal.strMeal}
                  className="roulette-card__img"
                />
                <span
                  className="sticker sticker--butter"
                  style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', transform: 'rotate(-3deg)' }}
                >
                  <Sparkles size={12} strokeWidth={2.6} />
                  Picked for you
                </span>
              </div>

              <div className="recipe-card__meta" style={{ marginBottom: '0.4rem' }}>
                <span className="recipe-card__pill">{formatShortArea(meal.strArea)}</span>
                <span className="recipe-card__pill">{meal.strCategory}</span>
                {time?.label && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={12} strokeWidth={2.2} />~{time.label}
                  </span>
                )}
              </div>

              <h3
                className="display"
                style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.25rem)', margin: '0.35rem 0 0.5rem' }}
              >
                {meal.strMeal}
              </h3>

              <p style={{ color: 'var(--muted)', margin: '0 0 1.35rem', fontSize: 14.5 }}>
                {buildEditorialExcerpt(meal, 140)}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                <Link to={`/recipe/${meal.idMeal}`} className="btn btn--tomato">
                  <span>Cook this</span>
                  <ArrowRight size={15} strokeWidth={2.6} />
                </Link>

                <button type="button" className="btn btn--butter" onClick={spinWheel}>
                  <RotateCw size={15} strokeWidth={2.5} />
                  <span>Spin again</span>
                </button>

                <button
                  type="button"
                  className={`icon-btn ${saved ? 'is-saved' : ''}`}
                  style={{
                    width: 50,
                    height: 50,
                    background: saved ? 'var(--tomato)' : 'var(--paper)',
                    color: saved ? 'var(--paper)' : 'var(--ink)',
                  }}
                  onClick={() => toggleFavorite(meal)}
                  aria-label={saved ? 'Remove from saved' : 'Save recipe'}
                >
                  <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <p className="display" style={{ fontSize: '1.5rem', margin: '0 0 1rem' }}>
                Ready to gamble on dinner?
              </p>
              <button type="button" className="btn btn--tomato" onClick={spinWheel}>
                <RotateCw size={15} />
                <span>Spin the wheel</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
