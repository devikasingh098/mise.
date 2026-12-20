import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '../data/editorial';
import {
  filterMealsByCategory,
  hydrateMeals,
  searchMealsByName,
} from '../services/recipeApi';
import { RecipeGrid } from '../components/RecipeGrid';
import { RecipeGridSkeleton } from '../components/LoadingSkeleton';

export function Collections() {
  const { slug } = useParams();
  const activeCollection = slug ? COLLECTIONS.find((c) => c.slug === slug) : null;

  const [collectionPhotos, setCollectionPhotos] = useState({});
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      if (activeCollection) {
        try {
          let results = [];
          if (activeCollection.strategy === 'category') {
            const settled = await Promise.allSettled(
              activeCollection.categories.map((cat) => filterMealsByCategory(cat))
            );
            const ids = [];
            const seen = new Set();
            for (const s of settled) {
              if (s.status === 'fulfilled') {
                for (const m of s.value.slice(0, 10)) {
                  if (!seen.has(m.idMeal)) {
                    seen.add(m.idMeal);
                    ids.push(m.idMeal);
                  }
                }
              }
            }
            results = await hydrateMeals(ids, 18);
          } else {
            const settled = await Promise.allSettled(
              activeCollection.queries.map((q) => searchMealsByName(q))
            );
            const seen = new Set();
            for (const s of settled) {
              if (s.status === 'fulfilled') {
                for (const m of s.value.slice(0, 4)) {
                  if (!seen.has(m.idMeal)) {
                    seen.add(m.idMeal);
                    results.push(m);
                  }
                }
              }
            }
          }
          if (active) {
            setMeals(results);
            setLoading(false);
          }
        } catch (err) {
          if (active) {
            setError(err.message || 'Unable to load this collection.');
            setLoading(false);
          }
        }
      } else {
        try {
          const map = {};
          await Promise.all(
            COLLECTIONS.map(async (c) => {
              const res = await searchMealsByName(c.photoQuery).catch(() => []);
              if (res[0]?.strMealThumb) map[c.slug] = res[0].strMealThumb;
            })
          );
          if (active) {
            setCollectionPhotos(map);
            setLoading(false);
          }
        } catch (err) {
          if (active) {
            setError(err.message || 'Unable to load collections.');
            setLoading(false);
          }
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [activeCollection]);

  if (slug && !activeCollection) {
    return (
      <div className="container" style={{ padding: '5rem 0' }}>
        <div className="empty-state">
          <span className="sticker sticker--tomato">Not Found</span>
          <h1 className="empty-state__title">We couldn&rsquo;t find that collection.</h1>
          <Link to="/collections" className="btn btn--ink">
            View all collections
          </Link>
        </div>
      </div>
    );
  }

  if (activeCollection) {
    return (
      <div className="page-enter">
        <header
          className="page-hero"
          style={{ background: activeCollection.color, color: activeCollection.fg }}
        >
          <div className="container">
            <Link to="/collections" className="btn btn--paper btn--sm" style={{ marginBottom: '1.25rem' }}>
              <ArrowLeft size={14} strokeWidth={2.5} />
              <span>All collections</span>
            </Link>
            <div>
              <span className="sticker sticker--ink">Collection {activeCollection.number}</span>
            </div>
            <h1 className="page-hero__title">{activeCollection.title}</h1>
            <p className="page-hero__desc">{activeCollection.longDesc}</p>
          </div>
        </header>

        <div className="container" style={{ padding: '3rem var(--gutter) 5rem' }}>
          {error && <div className="error-banner">{error}</div>}
          {loading ? (
            <RecipeGridSkeleton count={6} columns={3} />
          ) : meals.length > 0 ? (
            <RecipeGrid meals={meals} columns={3} />
          ) : (
            <div className="empty-state">
              <h2 className="empty-state__title">No recipes loaded for this edit.</h2>
              <Link to="/discover" className="btn btn--tomato">Browse Discover</Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <header className="page-hero block--ink">
        <div className="container">
          <span className="sticker sticker--butter">Curated Playlists</span>
          <h1 className="page-hero__title">The mise Collections</h1>
          <p className="page-hero__desc">
            Six bold recipe edits crafted for speed, tight budgets, comfort cravings, and big
            weekends.
          </p>
        </div>
      </header>

      <section className="block-section block--ink" style={{ borderTop: 'none', paddingTop: '2.5rem' }}>
        <div className="container">
          {error && <div className="error-banner">{error}</div>}
          <div className="collections-grid">
            {COLLECTIONS.map((col) => (
              <Link
                key={col.slug}
                to={`/collections/${col.slug}`}
                className="collection-card"
                style={{ background: col.color, color: col.fg }}
              >
                <span className="collection-card__num" aria-hidden="true">{col.number}</span>
                <div className="collection-card__media">
                  {collectionPhotos[col.slug] ? (
                    <img
                      src={collectionPhotos[col.slug]}
                      alt={col.title}
                      className="collection-card__img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="skeleton" style={{ width: '100%', height: '100%' }} />
                  )}
                </div>
                <h2 className="collection-card__title">{col.title}</h2>
                <p className="collection-card__desc">{col.longDesc}</p>
                <span className="collection-card__cta">
                  <span>Open edit</span>
                  <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
