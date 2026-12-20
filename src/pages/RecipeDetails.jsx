import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  Minus,
  Play,
  Plus,
  Printer,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  filterMealsByCategory,
  hydrateMeals,
  lookupMealById,
} from '../services/recipeApi';
import {
  buildEditorialExcerpt,
  classifyDietary,
  estimateCookTime,
  formatShortArea,
  parseIngredients,
  parseInstructions,
  scaleMeasure,
} from '../utils/recipeUtils';
import { RecipeGrid } from '../components/RecipeGrid';
import { HeroSkeleton } from '../components/LoadingSkeleton';

const BASE_SERVINGS = 4;

export function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, shoppingList, notify } = useApp();

  const [meal, setMeal] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [servings, setServings] = useState(BASE_SERVINGS);
  const [checkedIds, setCheckedIds] = useState(() => new Set());

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setServings(BASE_SERVINGS);
    setCheckedIds(new Set());
    window.scrollTo({ top: 0, behavior: 'smooth' });

    async function load() {
      try {
        const fetched = await lookupMealById(id);
        if (!active) return;
        if (!fetched) {
          setError('Recipe not found.');
          setMeal(null);
          setLoading(false);
          return;
        }
        setMeal(fetched);
        setLoading(false);

        if (fetched.strCategory) {
          try {
            const list = await filterMealsByCategory(fetched.strCategory);
            const candidateIds = list
              .map((m) => m.idMeal)
              .filter((mId) => mId !== fetched.idMeal)
              .slice(0, 6);
            const fullRelated = await hydrateMeals(candidateIds, 3);
            if (active) setRelated(fullRelated);
          } catch {
            // Non-fatal
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load recipe details.');
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const ingredients = useMemo(() => parseIngredients(meal), [meal]);
  const steps = useMemo(() => parseInstructions(meal?.strInstructions), [meal]);
  const time = useMemo(() => estimateCookTime(meal), [meal]);
  const diet = useMemo(() => classifyDietary(meal), [meal]);

  const toggleChecked = (ingId) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(ingId)) next.delete(ingId);
      else next.add(ingId);
      return next;
    });
  };

  const handleAddAllToList = () => {
    if (!meal) return;
    const toAdd = ingredients
      .filter((ing) => !checkedIds.has(ing.id))
      .map((ing) => ({
        name: ing.name,
        measure: scaleMeasure(ing.measure, servings, BASE_SERVINGS),
        category: ing.category,
      }));
    if (toAdd.length === 0) {
      notify('All ingredients are already checked off!');
      return;
    }
    shoppingList.addManyItems(toAdd, meal.strMeal, meal.idMeal);
  };

  const handleShare = async () => {
    if (!meal) return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${meal.strMeal} — mise.`,
          text: `Check out ${meal.strMeal} on mise.`,
          url,
        });
        return;
      } catch {
        // fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      notify('Link copied! Send it to someone hungry.');
    } catch {
      notify('Copy the URL from your address bar to share.');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0 5rem' }}>
        <HeroSkeleton />
      </div>
    );
  }

  if (error || !meal) {
    return (
      <div className="container" style={{ padding: '5rem 0' }}>
        <div className="empty-state">
          <span className="sticker sticker--tomato">Oops</span>
          <h1 className="empty-state__title">{error || 'Recipe not found.'}</h1>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
            <button type="button" className="btn btn--paper" onClick={() => navigate(-1)}>
              Go back
            </button>
            <Link to="/discover" className="btn btn--tomato">
              Browse Discover
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const saved = isFavorite(meal.idMeal);
  const tags = meal.strTags
    ? meal.strTags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];
  const uncheckedCount = ingredients.length - checkedIds.size;

  return (
    <article className="page-enter">
      <div className="container">
        <div className="recipe-detail__back">
          <button type="button" className="btn btn--paper btn--sm" onClick={() => navigate(-1)}>
            <ArrowLeft size={14} strokeWidth={2.5} />
            <span>Back</span>
          </button>
        </div>

        {/* Poster Hero */}
        <header className="recipe-detail__hero">
          <div className="recipe-detail__media">
            <img src={meal.strMealThumb} alt={meal.strMeal} className="recipe-detail__img" />
          </div>

          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <span className="sticker sticker--tomato">{formatShortArea(meal.strArea)}</span>
              <span className="sticker sticker--paper">{meal.strCategory}</span>
              {diet.isVegan ? (
                <span className="sticker sticker--mint">Vegan</span>
              ) : diet.isVegetarian ? (
                <span className="sticker sticker--mint">Vegetarian</span>
              ) : null}
            </div>

            <h1 className="recipe-detail__title">{meal.strMeal}</h1>

            <p className="recipe-detail__summary">
              {buildEditorialExcerpt(meal, 175)} Built with {ingredients.length} ingredients across{' '}
              {steps.length} clear step{steps.length === 1 ? '' : 's'}.
            </p>

            <div className="recipe-stats">
              <div className="recipe-stat">
                <div className="recipe-stat__label">Prep</div>
                <div className="recipe-stat__value">{time.prep ? `~${time.prep}m` : '—'}</div>
                <div className="recipe-stat__sub">est.</div>
              </div>
              <div className="recipe-stat">
                <div className="recipe-stat__label">Cook</div>
                <div className="recipe-stat__value">{time.cook ? `~${time.cook}m` : '—'}</div>
                <div className="recipe-stat__sub">est.</div>
              </div>
              <div className="recipe-stat">
                <div className="recipe-stat__label">Total</div>
                <div className="recipe-stat__value">{time.label ? `~${time.label}` : '—'}</div>
                <div className="recipe-stat__sub">from steps</div>
              </div>
              <div className="recipe-stat">
                <div className="recipe-stat__label">Serves</div>
                <div className="recipe-stat__value">{servings}</div>
                <div className="recipe-stat__sub">scalable</div>
              </div>
            </div>

            <div className="recipe-actions">
              <button
                type="button"
                className={`btn ${saved ? 'btn--tomato' : 'btn--ink'}`}
                onClick={() => toggleFavorite(meal)}
              >
                <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Saved!' : 'Save recipe'}</span>
              </button>

              <button type="button" className="btn btn--paper" onClick={handleAddAllToList}>
                <ShoppingBag size={15} strokeWidth={2.3} />
                <span>
                  {checkedIds.size > 0
                    ? `Add unchecked (${uncheckedCount})`
                    : 'Add to shopping list'}
                </span>
              </button>

              <button type="button" className="btn btn--paper" onClick={handleShare}>
                <Share2 size={15} strokeWidth={2.3} />
                <span>Share</span>
              </button>

              <button type="button" className="btn btn--paper" onClick={() => window.print()}>
                <Printer size={15} strokeWidth={2.3} />
                <span>Print</span>
              </button>
            </div>

            {tags.length > 0 && (
              <div className="tag-row">
                {tags.map((tag) => (
                  <span key={tag} className="sticker sticker--lavender">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Body */}
        <section className="recipe-detail__body">
          <aside className="ingredients-card">
            <h2 className="display" style={{ fontSize: '2rem', margin: '0 0 1rem', textTransform: 'uppercase' }}>
              Ingredients
            </h2>

            <div className="servings-bar">
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5 }}>Servings</div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                  {servings === BASE_SERVINGS
                    ? 'Base recipe yield'
                    : `Scaled from ${BASE_SERVINGS} servings`}
                </div>
              </div>
              <div className="servings-stepper">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  disabled={servings <= 1}
                  aria-label="Decrease servings"
                >
                  <Minus size={14} strokeWidth={2.6} />
                </button>
                <span aria-live="polite">{servings}</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(16, s + 1))}
                  disabled={servings >= 16}
                  aria-label="Increase servings"
                >
                  <Plus size={14} strokeWidth={2.6} />
                </button>
              </div>
            </div>

            <ul className="ingredient-checklist" aria-label="Ingredient checklist">
              {ingredients.map((ing) => {
                const isChecked = checkedIds.has(ing.id);
                const scaled = scaleMeasure(ing.measure, servings, BASE_SERVINGS);
                return (
                  <li key={ing.id} className={`ingredient-item ${isChecked ? 'is-checked' : ''}`}>
                    <label className="ingredient-item__label">
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={isChecked}
                        onChange={() => toggleChecked(ing.id)}
                      />
                      <span className="ingredient-item__check" aria-hidden="true">
                        {isChecked && <Check size={13} strokeWidth={3} />}
                      </span>
                      <span className="ingredient-item__text">
                        {scaled && <span className="ingredient-item__measure">{scaled}</span>}
                        <span>{ing.name}</span>
                      </span>
                    </label>
                    <button
                      type="button"
                      className="ingredient-item__add"
                      title={`Add ${ing.name} to shopping list`}
                      aria-label={`Add ${ing.name} to shopping list`}
                      onClick={() =>
                        shoppingList.addItem({
                          name: ing.name,
                          measure: scaled,
                          category: ing.category,
                          recipeTitle: meal.strMeal,
                          recipeId: meal.idMeal,
                        })
                      }
                    >
                      <Plus size={14} strokeWidth={2.6} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="steps-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.35rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 className="display" style={{ fontSize: '2rem', margin: 0, textTransform: 'uppercase' }}>
                Let&rsquo;s cook it
              </h2>
              <span className="hand" style={{ fontSize: '1.5rem', color: 'var(--tomato)' }}>
                {steps.length} easy steps!
              </span>
            </div>

            <ol className="steps-list">
              {steps.map((step, idx) => (
                <li key={idx} className="step-row">
                  <span className="step-row__num">{idx + 1}</span>
                  <p className="step-row__text">{step}</p>
                </li>
              ))}
            </ol>

            {(meal.strYoutube || meal.strSource) && (
              <div className="recipe-source-links">
                {meal.strYoutube && (
                  <a
                    href={meal.strYoutube}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--tomato btn--sm"
                  >
                    <Play size={13} fill="currentColor" />
                    <span>Watch video</span>
                  </a>
                )}
                {meal.strSource && (
                  <a
                    href={meal.strSource}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--paper btn--sm"
                  >
                    <ExternalLink size={13} />
                    <span>Original source</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

        {related.length > 0 && (
          <section className="related-section" style={{ paddingBottom: '4.5rem' }}>
            <div className="section-head">
              <div>
                <span className="sticker sticker--butter">Keep Cooking</span>
                <h2 className="section-title" style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3rem)' }}>
                  More {meal.strCategory}
                </h2>
              </div>
              <Link
                to={`/discover?category=${encodeURIComponent(meal.strCategory)}`}
                className="btn btn--ink btn--sm"
              >
                View all {meal.strCategory}
              </Link>
            </div>
            <RecipeGrid meals={related} columns={3} />
          </section>
        )}
      </div>
    </article>
  );
}
