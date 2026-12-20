import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAreas, getCategories, searchMealsByName } from '../services/recipeApi';
import { WORLD_CUISINES } from '../data/editorial';
import { CategoryTile } from '../components/CategoryTile';
import { RecipeGridSkeleton } from '../components/LoadingSkeleton';
import { ScrollReveal } from '../components/ScrollReveal';

export function Categories() {
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [cuisinePhotos, setCuisinePhotos] = useState({});
  const [areaFilter, setAreaFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cats, areaList] = await Promise.all([getCategories(), getAreas()]);
        if (active) {
          setCategories(cats);
          setAreas(areaList);
          setLoading(false);
        }

        const map = {};
        await Promise.all(
          WORLD_CUISINES.map(async (c) => {
            try {
              const res = await searchMealsByName(c.photoQuery);
              if (res[0]?.strMealThumb) map[c.id] = res[0].strMealThumb;
            } catch {
              // ignore miss
            }
          })
        );
        if (active) setCuisinePhotos(map);
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load categories.');
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredAreas = areaFilter.trim()
    ? areas.filter((a) => a.toLowerCase().includes(areaFilter.trim().toLowerCase()))
    : areas;

  return (
    <div className="page-enter">
      <header className="page-hero block--lavender">
        <div className="container">
          <span className="sticker sticker--butter">Full Index</span>
          <h1 className="page-hero__title">Categories &amp; Cuisines</h1>
          <p className="page-hero__desc">
            Jump straight into every meal category or pick a flag from the live global kitchen list.
          </p>
        </div>
      </header>

      <div className="container" style={{ padding: '3.5rem var(--gutter)' }}>
        {error && <div className="error-banner">{error}</div>}

        <div className="section-head">
          <div>
            <span className="sticker sticker--mint">By Course &amp; Base</span>
            <h2 className="section-title">All Categories</h2>
          </div>
        </div>

        {loading ? (
          <RecipeGridSkeleton count={6} columns={3} />
        ) : (
          <div className="category-directory">
            {categories.map((cat) => (
              <Link
                key={cat.idCategory}
                to={`/discover?category=${encodeURIComponent(cat.strCategory)}`}
                className="category-card"
              >
                <div className="category-card__media">
                  <img
                    src={cat.strCategoryThumb}
                    alt={cat.strCategory}
                    className="category-card__img"
                    loading="lazy"
                  />
                </div>
                <h3 className="category-card__title">{cat.strCategory}</h3>
                <p className="category-card__desc">{cat.strCategoryDescription}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <section className="block-section block--butter" id="cuisines">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--ink">Featured Regions</span>
              <h2 className="section-title">Around the World</h2>
            </div>
          </div>

          <ScrollReveal className="cuisine-grid">
            {WORLD_CUISINES.map((c) => (
              <CategoryTile
                key={c.id}
                to={`/discover?cuisine=${c.id}`}
                image={cuisinePhotos[c.id]}
                title={c.name}
                subtitle={c.note}
                bg={c.color}
                fg={c.fg}
                variant="cuisine"
              />
            ))}
          </ScrollReveal>
        </div>
      </section>

      <section className="block-section block--paper">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--tomato">Complete Directory</span>
              <h2 className="section-title">Every Cuisine ({areas.length})</h2>
            </div>
            <input
              type="text"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              placeholder="Filter cuisines…"
              className="filter-select"
              style={{ minWidth: 230, height: 42 }}
              aria-label="Filter cuisines directory"
            />
          </div>

          <div className="areas-directory">
            {filteredAreas.map((area) => (
              <Link
                key={area}
                to={`/discover?area=${encodeURIComponent(area)}`}
                className="area-pill"
              >
                {area}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
