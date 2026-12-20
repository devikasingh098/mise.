import { Link } from 'react-router-dom';
import { Bookmark, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildEditorialExcerpt,
  estimateCookTime,
  formatShortArea,
} from '../utils/recipeUtils';

export function RecipeCard({
  meal,
  variant = 'standard',
  showDescription = true,
  stickerLabel = null,
  stickerTone = 'butter',
  hideMatchBadge = false,
}) {
  const { isFavorite, toggleFavorite } = useApp();
  if (!meal?.idMeal) return null;

  const saved = isFavorite(meal.idMeal);
  const time = meal.estimatedTime
    ? { label: meal.estimatedTime }
    : estimateCookTime(meal);
  const area = formatShortArea(meal.strArea);
  const excerpt =
    showDescription && meal.strInstructions
      ? buildEditorialExcerpt(meal, variant === 'horizontal' ? 155 : 108)
      : showDescription && meal.strCategory
        ? `${area !== 'Global' ? `${area} ` : ''}${meal.strCategory.toLowerCase()} recipe.`
        : '';

  const matchInfo = meal._ingredientMatch;

  return (
    <article className={`recipe-card recipe-card--${variant}`}>
      <button
        type="button"
        className={`recipe-card__fav ${saved ? 'is-saved' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(meal);
        }}
        aria-label={saved ? `Remove ${meal.strMeal} from saved` : `Save ${meal.strMeal}`}
        title={saved ? 'Remove from saved' : 'Save recipe'}
      >
        <Bookmark
          size={16}
          strokeWidth={2.4}
          fill={saved ? 'currentColor' : 'none'}
        />
      </button>

      <Link to={`/recipe/${meal.idMeal}`} className="recipe-card__link">
        <div className="recipe-card__media">
          <img
            src={meal.strMealThumb}
            alt={meal.strMeal}
            className="recipe-card__img"
            loading="lazy"
          />

          {stickerLabel && (
            <span className={`sticker sticker--${stickerTone} recipe-card__corner-sticker`}>
              {stickerLabel}
            </span>
          )}

          {!hideMatchBadge && matchInfo && (
            <span
              className={`recipe-card__match-badge ${
                matchInfo.isExact ? 'recipe-card__match-badge--exact' : ''
              }`}
            >
              {matchInfo.isExact
                ? `ALL ${matchInfo.matchCount}/${matchInfo.totalSelected} MATCH!`
                : `${matchInfo.matchCount}/${matchInfo.totalSelected} MATCHED`}
            </span>
          )}
        </div>

        <div className="recipe-card__body">
          <div className="recipe-card__meta">
            <span className="recipe-card__pill">
              {area !== 'Global' ? area : meal.strCategory || 'Recipe'}
            </span>
            {time.label && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Clock size={12} strokeWidth={2.4} />~{time.label}
              </span>
            )}
          </div>

          <h3 className="recipe-card__title">{meal.strMeal}</h3>

          {excerpt && <p className="recipe-card__desc">{excerpt}</p>}

          {matchInfo && matchInfo.matched.length > 0 && (
            <p className="recipe-card__matched">
              Has: {matchInfo.matched.join(', ')}
            </p>
          )}
          {matchInfo && !matchInfo.isExact && matchInfo.missing.length > 0 && (
            <p className="recipe-card__missing">
              Missing: {matchInfo.missing.join(', ')}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
