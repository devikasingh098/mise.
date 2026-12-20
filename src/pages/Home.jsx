import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import {
  COLLECTIONS,
  HERO_FEATURE_QUERIES,
  MOODS,
  PLAYGROUND_QUERIES,
  WORLD_CUISINES,
} from '../data/editorial';
import {
  getRandomMeal,
  searchByMultipleIngredients,
  searchMealsByName,
} from '../services/recipeApi';
import { IngredientPlayground } from '../components/IngredientPlayground';
import { RecipeRoulette } from '../components/RecipeRoulette';
import { RecipeCard } from '../components/RecipeCard';
import { CategoryTile } from '../components/CategoryTile';
import { RecipeGridSkeleton } from '../components/LoadingSkeleton';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  ChiliDoodle,
  EggDoodle,
  HandArrow,
  SparkleStar,
  TomatoDoodle,
} from '../components/StickerArt';

async function fetchFirstMatch(query) {
  try {
    const meals = await searchMealsByName(query);
    return meals[0] || null;
  } catch {
    return null;
  }
}

export function Home() {
  const navigate = useNavigate();

  const [heroMeals, setHeroMeals] = useState([]);
  const [playground, setPlayground] = useState([]);
  const [playgroundLoading, setPlaygroundLoading] = useState(true);

  const [moodPhotos, setMoodPhotos] = useState({});
  const [cuisinePhotos, setCuisinePhotos] = useState({});
  const [collectionPhotos, setCollectionPhotos] = useState({});

  // Ingredient Playground state
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [ingredientResults, setIngredientResults] = useState(null);
  const [isSearchingIngredients, setIsSearchingIngredients] = useState(false);
  const [ingredientError, setIngredientError] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      // Hero collage dishes
      const heroFound = await Promise.all(
        HERO_FEATURE_QUERIES.map(async (item) => {
          const meal = (await fetchFirstMatch(item.query)) || (await getRandomMeal().catch(() => null));
          return meal ? { ...item, meal } : null;
        })
      );
      if (active) setHeroMeals(heroFound.filter(Boolean));

      // Recipe Playground dishes (6 varied dishes)
      const pgFound = await Promise.all(PLAYGROUND_QUERIES.map(fetchFirstMatch));
      const seen = new Set();
      const deduped = [];
      for (const meal of pgFound) {
        if (meal && !seen.has(meal.idMeal)) {
          seen.add(meal.idMeal);
          deduped.push(meal);
        }
      }
      while (deduped.length < 6) {
        const extra = await getRandomMeal().catch(() => null);
        if (extra && !seen.has(extra.idMeal)) {
          seen.add(extra.idMeal);
          deduped.push(extra);
        } else {
          break;
        }
      }
      if (active) {
        setPlayground(deduped);
        setPlaygroundLoading(false);
      }

      // Live photography for moods, cuisines, collections
      const queries = new Set([
        ...MOODS.map((m) => m.photoQuery),
        ...WORLD_CUISINES.map((c) => c.photoQuery),
        ...COLLECTIONS.map((col) => col.photoQuery),
      ]);

      const photoMap = {};
      await Promise.all(
        [...queries].map(async (q) => {
          const meal = await fetchFirstMatch(q);
          if (meal?.strMealThumb) photoMap[q] = meal.strMealThumb;
        })
      );

      if (active) {
        const mPhotos = {};
        for (const m of MOODS) mPhotos[m.id] = photoMap[m.photoQuery];
        setMoodPhotos(mPhotos);

        const cPhotos = {};
        for (const c of WORLD_CUISINES) cPhotos[c.id] = photoMap[c.photoQuery];
        setCuisinePhotos(cPhotos);

        const colPhotos = {};
        for (const col of COLLECTIONS) colPhotos[col.slug] = photoMap[col.photoQuery];
        setCollectionPhotos(colPhotos);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const handleFindRecipes = async (list) => {
    if (!list || list.length === 0) return;
    setIsSearchingIngredients(true);
    setIngredientError(null);
    try {
      const results = await searchByMultipleIngredients(list, 18);
      setIngredientResults(results);
    } catch (err) {
      setIngredientError(err.message || 'Could not search ingredients right now.');
      setIngredientResults([]);
    } finally {
      setIsSearchingIngredients(false);
    }
  };

  const exactCount = ingredientResults
    ? ingredientResults.filter((m) => m._ingredientMatch?.isExact).length
    : 0;

  return (
    <div className="page-enter">
      {/* ================================================================
          SECTION A — EXPERIMENTAL HERO (TOMATO RED)
          ================================================================ */}
      <section className="hero">
        <span className="hero__bg-word" aria-hidden="true">mise.</span>

        <div className="container">
          <div className="hero__grid">
            <div>
              <div className="hero__hand-note">
                <SparkleStar size={24} color="#F6C945" />
                <span>not your grandma&rsquo;s recipe blog!</span>
              </div>

              <h1 className="hero__title">
                COOK
                <br />
                SOMETHING
                <br />
                <span className="hero__title-accent">UNEXPECTED.</span>
              </h1>

              <p className="hero__sub">
                Raid your fridge, spin the dinner wheel, explore loud flavors from every corner of
                the globe — and actually have fun making dinner.
              </p>

              <div className="hero__cta-group">
                <a href="#fridge" className="btn btn--butter">
                  <span>Open my fridge</span>
                  <ArrowRight size={16} strokeWidth={2.6} />
                </a>
                <a href="#roulette" className="btn btn--ink">
                  <Sparkles size={15} strokeWidth={2.4} />
                  <span>Spin roulette</span>
                </a>
              </div>

              <div className="hero-arrow" aria-hidden="true">
                <HandArrow color="#F6C945" />
                <span className="hand" style={{ fontSize: '1.45rem', color: 'var(--paper)' }}>
                  real recipes, zero fluff
                </span>
              </div>
            </div>

            <div className="hero__collage">
              <div className="hero-sticker-burst" aria-hidden="true">
                <span>100%</span>
                <span>REAL</span>
                <span>DISHES</span>
              </div>

              <TomatoDoodle
                size={54}
                className="hero-doodle"
                style={{ bottom: '8%', left: '2%', animation: 'floatSlow 5s ease-in-out infinite' }}
              />
              <EggDoodle
                size={54}
                className="hero-doodle"
                style={{ bottom: '46%', left: '0%', animation: 'floatAlt 6s ease-in-out infinite' }}
              />
              <ChiliDoodle
                size={52}
                className="hero-doodle"
                style={{ top: '2%', left: '42%', animation: 'floatSlow 6.5s ease-in-out infinite' }}
              />

              {heroMeals[0] && (
                <Link
                  to={`/recipe/${heroMeals[0].meal.idMeal}`}
                  className="hero-frame hero-frame--main"
                  aria-label={`View recipe: ${heroMeals[0].meal.strMeal}`}
                >
                  <img src={heroMeals[0].meal.strMealThumb} alt={heroMeals[0].meal.strMeal} />
                  <span className="hero-frame__tag">{heroMeals[0].meal.strMeal}</span>
                </Link>
              )}

              {heroMeals[1] && (
                <Link
                  to={`/recipe/${heroMeals[1].meal.idMeal}`}
                  className="hero-frame hero-frame--sub1"
                  aria-label={`View recipe: ${heroMeals[1].meal.strMeal}`}
                >
                  <img src={heroMeals[1].meal.strMealThumb} alt={heroMeals[1].meal.strMeal} />
                  <span className="hero-frame__tag">{heroMeals[1].sticker}</span>
                </Link>
              )}

              {heroMeals[2] && (
                <Link
                  to={`/recipe/${heroMeals[2].meal.idMeal}`}
                  className="hero-frame hero-frame--sub2"
                  aria-label={`View recipe: ${heroMeals[2].meal.strMeal}`}
                >
                  <img src={heroMeals[2].meal.strMealThumb} alt={heroMeals[2].meal.strMeal} />
                </Link>
              )}

              {heroMeals.length === 0 && (
                <div
                  className="skeleton hero-frame hero-frame--main"
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PLAYFUL MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          <span>COOK SOMETHING UNEXPECTED</span>
          <span>✦</span>
          <span>EMPTY YOUR FRIDGE</span>
          <span>✦</span>
          <span>SPIN THE WHEEL</span>
          <span>✦</span>
          <span>NO BORING DINNERS</span>
          <span>✦</span>
          <span>COOK SOMETHING UNEXPECTED</span>
          <span>✦</span>
          <span>EMPTY YOUR FRIDGE</span>
          <span>✦</span>
          <span>SPIN THE WHEEL</span>
          <span>✦</span>
          <span>NO BORING DINNERS</span>
          <span>✦</span>
        </div>
      </div>

      {/* ================================================================
          SECTION B — WHAT'S IN YOUR FRIDGE? (WARM WHITE)
          ================================================================ */}
      <section className="block-section block--paper" id="fridge">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--mint">Interactive Playground</span>
              <h2 className="section-title">LET&rsquo;S SEE WHAT YOU&rsquo;VE GOT.</h2>
              <p className="section-desc">
                Your ingredients. Our ideas. Endless possibilities. Stack up colorful ingredient
                stickers and we&rsquo;ll match real dishes from TheMealDB.
              </p>
            </div>
            <span className="hand" style={{ fontSize: '1.85rem', color: 'var(--tomato)', transform: 'rotate(-4deg)' }}>
              pick 2 or 3 for magic ↓
            </span>
          </div>

          <ScrollReveal className="fridge-box">
            <IngredientPlayground
              selected={selectedIngredients}
              onChange={(next) => {
                setSelectedIngredients(next);
                if (next.length === 0) setIngredientResults(null);
              }}
              onSearch={handleFindRecipes}
              isSearching={isSearchingIngredients}
              buttonLabel="FIND MY RECIPES"
            />
          </ScrollReveal>

          {ingredientError && (
            <div className="error-banner" style={{ marginTop: '1.5rem' }}>
              <span>{ingredientError}</span>
            </div>
          )}

          {isSearchingIngredients && (
            <div className="fridge-results">
              <RecipeGridSkeleton count={3} columns={3} />
            </div>
          )}

          {!isSearchingIngredients && ingredientResults && (
            <div className="fridge-results">
              <div className="results-meta">
                <div>
                  <span className="sticker sticker--butter" style={{ marginRight: '0.6rem' }}>
                    {ingredientResults.length} found
                  </span>
                  <span>
                    {exactCount > 0
                      ? `${exactCount} exact match${exactCount === 1 ? '' : 'es'} + closest partial hits`
                      : 'Ranked by matched ingredients (client-side comparison)'}
                  </span>
                </div>

                {ingredientResults.length > 0 && (
                  <button
                    type="button"
                    className="btn btn--ink btn--sm"
                    onClick={() =>
                      navigate(
                        `/discover?ingredients=${encodeURIComponent(selectedIngredients.join(','))}`
                      )
                    }
                  >
                    <span>See all matches</span>
                    <ArrowRight size={14} strokeWidth={2.5} />
                  </button>
                )}
              </div>

              {ingredientResults.length > 0 ? (
                <div className="recipe-grid">
                  {ingredientResults.slice(0, 6).map((meal) => (
                    <RecipeCard key={meal.idMeal} meal={meal} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3 className="empty-state__title">No exact combo matched that fridge raid!</h3>
                  <p className="empty-state__desc">
                    Try removing one ingredient or swapping in staples like eggs, tomatoes, rice,
                    or chicken.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          SECTION C — RECIPE ROULETTE (LAVENDER)
          ================================================================ */}
      <section className="block-section block--lavender" id="roulette">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--butter">Zero Overthinking</span>
              <h2 className="section-title">CAN&rsquo;T DECIDE? LET&rsquo;S SPIN.</h2>
              <p className="section-desc">
                One tap fetches a genuinely random recipe from across the world. Hate it? Spin
                again. Love it? Save it or jump straight into cooking.
              </p>
            </div>
          </div>

          <ScrollReveal>
            <RecipeRoulette />
          </ScrollReveal>
        </div>
      </section>

      {/* ================================================================
          SECTION D — THE RECIPE PLAYGROUND (MINT GREEN)
          ================================================================ */}
      <section className="block-section block--mint">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--tomato">Fresh Picks</span>
              <h2 className="section-title">THE RECIPE PLAYGROUND</h2>
              <p className="section-desc">
                No boring identical grids here — just a lively collage of dishes we&rsquo;re
                obsessed with right now.
              </p>
            </div>

            <Link to="/discover" className="btn btn--ink">
              <span>Explore all recipes</span>
              <ArrowRight size={15} strokeWidth={2.6} />
            </Link>
          </div>

          {playgroundLoading ? (
            <RecipeGridSkeleton count={4} columns={2} />
          ) : playground.length > 0 ? (
            <ScrollReveal className="playground-grid">
              {playground[0] && (
                <div className="playground-slot--hero">
                  <RecipeCard
                    meal={playground[0]}
                    variant="feature"
                    stickerLabel="STAFF OBSESSION"
                    stickerTone="butter"
                  />
                </div>
              )}

              {playground[1] && (
                <div className="playground-slot--sm1">
                  <RecipeCard
                    meal={playground[1]}
                    variant="compact"
                    stickerLabel="WEEKNIGHT WIN"
                    stickerTone="tomato"
                  />
                </div>
              )}

              {playground[2] && (
                <div className="playground-slot--sm2">
                  <RecipeCard
                    meal={playground[2]}
                    variant="compact"
                    stickerLabel="SO FRESH"
                    stickerTone="lavender"
                  />
                </div>
              )}

              {playground[3] && (
                <div className="playground-slot--strip">
                  <RecipeCard
                    meal={playground[3]}
                    variant="horizontal"
                    stickerLabel="WORTH THE HYPE"
                    stickerTone="butter"
                  />
                </div>
              )}

              {playground[4] && (
                <div className="playground-slot--half">
                  <RecipeCard meal={playground[4]} variant="compact" />
                </div>
              )}

              {playground[5] && (
                <div className="playground-slot--half">
                  <RecipeCard meal={playground[5]} variant="compact" />
                </div>
              )}
            </ScrollReveal>
          ) : null}
        </div>
      </section>

      {/* ================================================================
          SECTION E — PICK YOUR MOOD (BUTTER YELLOW)
          ================================================================ */}
      <section className="block-section block--butter">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--ink">Vibe Check</span>
              <h2 className="section-title">PICK YOUR MOOD</h2>
              <p className="section-desc">
                Forget rigid meal categories. Choose the energy tonight actually calls for.
              </p>
            </div>
          </div>

          <ScrollReveal className="mood-grid">
            {MOODS.map((mood) => (
              <CategoryTile
                key={mood.id}
                to={`/discover?mood=${mood.id}`}
                image={moodPhotos[mood.id]}
                title={mood.title}
                subtitle={mood.note}
                bg={mood.bg}
                fg={mood.fg}
                tilt={mood.tilt}
                variant="mood"
              />
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* ================================================================
          SECTION F — AROUND THE WORLD (WARM WHITE)
          ================================================================ */}
      <section className="block-section block--paper">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--lavender">Passport Optional</span>
              <h2 className="section-title">AROUND THE WORLD</h2>
              <p className="section-desc">
                Eight flavor-packed cuisines, straight from the live global archive.
              </p>
            </div>

            <Link to="/categories#cuisines" className="btn btn--tomato">
              <span>All cuisines</span>
              <ArrowRight size={15} strokeWidth={2.6} />
            </Link>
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

      {/* ================================================================
          SECTION G — THE MISE COLLECTIONS (INK BLACK)
          ================================================================ */}
      <section className="block-section block--ink">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="sticker sticker--butter">Curated Playlists</span>
              <h2 className="section-title">THE MISE COLLECTIONS</h2>
              <p className="section-desc">
                Six bite-sized recipe edits built for speed, budgets, comfort, and cravings.
              </p>
            </div>

            <Link to="/collections" className="btn btn--mint">
              <span>View all collections</span>
              <ArrowRight size={15} strokeWidth={2.6} />
            </Link>
          </div>

          <ScrollReveal className="collections-grid">
            {COLLECTIONS.map((col) => (
              <Link
                key={col.slug}
                to={`/collections/${col.slug}`}
                className="collection-card"
                style={{ background: col.color, color: col.fg }}
              >
                <span className="collection-card__num" aria-hidden="true">
                  {col.number}
                </span>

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

                <h3 className="collection-card__title">{col.title}</h3>
                <p className="collection-card__desc">{col.shortDesc}</p>

                <span className="collection-card__cta">
                  <span>Open edit</span>
                  <ArrowRight size={15} strokeWidth={2.6} />
                </span>
              </Link>
            ))}
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
